import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, Move } from 'chess.js';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { ArrowLeftRight, Eraser, Info, SlidersHorizontal } from 'lucide-react';
import { ChessBoard } from './components/ChessBoard';
import { PieceSvg } from './components/ChessPieces';
import { EvalBar } from './components/EvalBar';
import { HomeDashboard } from './components/HomeDashboard';
import { LeftSidebar, MobileBottomNav } from './components/LeftSidebar';
import { MobileBottomDock, MobileTopRibbon } from './components/MobileWorkspaceControls';
import { IncomingChallengeToast, OnlineLobby } from './components/OnlineLobby';
import { RightPanel } from './components/RightPanel';
import { BOT_PROFILES } from './constants/catalog';
import { translations } from './i18n/translations';
import {
  BoardArrow,
  BoardPiece,
  BoardThemeId,
  ChallengeRow,
  ColorPreference,
  EditorTool,
  GameReviewSummary,
  HighlightedSquare,
  Language,
  LiveEvalResult,
  OnlineGameRow,
  OnlinePresenceUser,
  PieceColor,
  PieceRole,
  SerializedMove,
  ThemeMode,
  UserProfile,
  WorkspaceTab,
} from './types/chess';
import {
  buildFenFromEditor,
  CastlingRights,
  EMPTY_BOARD_FEN,
  isPlayableStandardFen,
  KINGS_ONLY_FEN,
  parseFenToEditor,
  pickStarterBotMove,
  STANDARD_START_FEN,
} from './utils/fenEditor';
import { soundEngine } from './utils/sound';
import { runStockfishGameReview, StockfishEngine } from './utils/stockfishClient';
import {
  acceptChallengeAndCreateGame,
  createInviteRoom,
  fetchOnlineGameById,
  fetchUserProfile,
  joinInviteRoomByCode,
  persistOnlineMove,
  resignOnlineGame,
  sendChallenge,
  signOutAccount,
  supabase,
  updateChallengeStatus,
} from './utils/supabaseClient';
import type { WorkerRequest, WorkerResponse } from './workers/analysis.worker';

const STOCKFISH_BOT_CONFIG: Record<
  string,
  { skillLevel: number; contempt: number; depth?: number; movetimeMs?: number }
> = {
  'stockfish-gm': { skillLevel: 20, contempt: 24, movetimeMs: 850 },
  'stockfish-master': { skillLevel: 14, contempt: 15, depth: 10 },
  'stockfish-club': { skillLevel: 6, contempt: 10, depth: 6 },
};

const EMPTY_EVAL: LiveEvalResult = {
  evalWhiteCp: 0,
  mateIn: null,
  bestMoveSan: null,
  bestMoveFrom: null,
  bestMoveTo: null,
  topLines: [],
};

const MATERIAL_WEIGHT: Record<PieceRole, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

const INITIAL_COUNT: Record<PieceRole, number> = {
  q: 1,
  r: 2,
  b: 2,
  n: 2,
  p: 8,
  k: 1,
};

function computeMaterialAndCaptures(pieces: Record<string, BoardPiece>) {
  const counts: Record<PieceColor, Record<PieceRole, number>> = {
    w: { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 },
    b: { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 },
  };
  let whiteScore = 0;
  let blackScore = 0;

  for (const p of Object.values(pieces)) {
    counts[p.color][p.type] += 1;
    if (p.color === 'w') whiteScore += MATERIAL_WEIGHT[p.type];
    else blackScore += MATERIAL_WEIGHT[p.type];
  }

  const capturedByWhite: PieceRole[] = [];
  const capturedByBlack: PieceRole[] = [];

  (['q', 'r', 'b', 'n', 'p'] as PieceRole[]).forEach((role) => {
    const missingBlack = Math.max(0, INITIAL_COUNT[role] - counts.b[role]);
    for (let i = 0; i < missingBlack; i++) capturedByWhite.push(role);

    const missingWhite = Math.max(0, INITIAL_COUNT[role] - counts.w[role]);
    for (let i = 0; i < missingWhite; i++) capturedByBlack.push(role);
  });

  return {
    diffWhite: whiteScore - blackScore,
    capturedByWhite,
    capturedByBlack,
  };
}

export const App: React.FC = () => {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('chessplus_theme');
    return saved === 'light' || saved === 'dark' ? saved : 'dark';
  });

  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('chessplus_lang');
    return saved === 'en' || saved === 'ru' ? saved : 'ru';
  });

  const [boardTheme, setBoardTheme] = useState<BoardThemeId>(() => {
    const saved = localStorage.getItem('chessplus_board_theme') as BoardThemeId;
    return ['slate', 'tournament', 'walnut', 'stone'].includes(saved) ? saved : 'slate';
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    return localStorage.getItem('chessplus_sound') !== 'off';
  });

  // Detect ?room=CODE invite URL parameter on initial load
  const [pendingInviteCode, setPendingInviteCode] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('room');
    return code ? code.trim().toUpperCase() : null;
  });

  const [activeTab, setActiveTab] = useState<WorkspaceTab>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('room') ? 'online' : 'home';
  });

  const [selectedBotId, setSelectedBotId] = useState<string>('tactical-club');
  const [selectedModeId, setSelectedModeId] = useState<string>('standard');

  const [showEvalBar, setShowEvalBar] = useState<boolean>(true);
  const [showBestMoveArrow, setShowBestMoveArrow] = useState<boolean>(true);

  // ================= AUTH & ONLINE MULTIPLAYER STATE =================
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [onlineUsers, setOnlineUsers] = useState<OnlinePresenceUser[]>([]);
  const [incomingChallenge, setIncomingChallenge] = useState<ChallengeRow | null>(null);
  const [outgoingChallenge, setOutgoingChallenge] = useState<ChallengeRow | null>(null);
  const [waitingRoom, setWaitingRoom] = useState<OnlineGameRow | null>(null);
  const [activeOnlineGame, setActiveOnlineGame] = useState<OnlineGameRow | null>(null);
  const [lobbyColorPref, setLobbyColorPref] = useState<ColorPreference>('random');
  const [customLobbyFen, setCustomLobbyFen] = useState<string>(STANDARD_START_FEN);

  const lobbyChannelRef = useRef<RealtimeChannel | null>(null);
  const gameChannelRef = useRef<RealtimeChannel | null>(null);
  const appliedOnlinePlyRef = useRef<number>(0);

  // ================= CHESS BOARD & ENGINE STATE =================
  const gameRef = useRef<Chess>(new Chess(STANDARD_START_FEN));
  const [startFen, setStartFen] = useState<string>(STANDARD_START_FEN);
  const [isCustomStartPosition, setIsCustomStartPosition] = useState<boolean>(false);
  const [fensByPly, setFensByPly] = useState<string[]>([STANDARD_START_FEN]);
  const [verboseMoves, setVerboseMoves] = useState<Move[]>([]);
  const [activePly, setActivePly] = useState<number>(0);
  const [resignedSide, setResignedSide] = useState<PieceColor | null>(null);
  const [postGameModalDismissed, setPostGameModalDismissed] = useState<boolean>(false);

  const [playerColor, setPlayerColor] = useState<PieceColor>('w');
  const [orientation, setOrientation] = useState<PieceColor>('w');
  const [isBotThinking, setIsBotThinking] = useState<boolean>(false);

  // Stockfish WASM & Berserk Worker instances
  const sfBotRef = useRef<StockfishEngine | null>(null);
  const sfReviewRef = useRef<StockfishEngine | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const workerReqIdRef = useRef<number>(1);
  const botWorkerRef = useRef<Worker | null>(null);
  const botReqIdRef = useRef<number>(0);
  const botMoveHandlerRef = useRef<((msg: WorkerResponse) => void) | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisProgress, setAnalysisProgress] = useState<{ completed: number; total: number }>({
    completed: 0,
    total: 0,
  });
  const [cachedGameReview, setCachedGameReview] = useState<GameReviewSummary | null>(null);
  const [singleFenCache, setSingleFenCache] = useState<Record<string, LiveEvalResult>>({});

  const [userArrows, setUserArrows] = useState<BoardArrow[]>([]);
  const [highlights, setHighlights] = useState<HighlightedSquare[]>([]);

  const [editorPieces, setEditorPieces] = useState<Record<string, BoardPiece>>(() => {
    return parseFenToEditor(STANDARD_START_FEN)?.pieces || {};
  });
  const [editorTurn, setEditorTurn] = useState<PieceColor>('w');
  const [editorCastling, setEditorCastling] = useState<CastlingRights>({
    wK: true,
    wQ: true,
    bK: true,
    bQ: true,
  });
  const [editorTool, setEditorTool] = useState<EditorTool>({
    kind: 'piece',
    piece: { color: 'w', type: 'q' },
  });

  const t = translations[language];
  const selectedBot = useMemo(
    () => BOT_PROFILES.find((b) => b.id === selectedBotId) || BOT_PROFILES[0],
    [selectedBotId]
  );

  const isOnlineMatch = Boolean(activeOnlineGame);

  // Initialize Workers
  useEffect(() => {
    const worker = new Worker(
      new URL('./workers/analysis.worker.ts', import.meta.url),
      { type: 'module' }
    );
    workerRef.current = worker;

    worker.onmessage = (e: MessageEvent<WorkerResponse>) => {
      const msg = e.data;
      if (msg.requestId !== workerReqIdRef.current) return;

      if (msg.type === 'PROGRESS') {
        setAnalysisProgress({ completed: msg.completed, total: msg.total });
      } else if (msg.type === 'GAME_DONE') {
        setCachedGameReview(msg.summary);
        setIsAnalyzing(false);
      } else if (msg.type === 'SINGLE_DONE') {
        setSingleFenCache((prev) => ({ ...prev, [msg.fen]: msg.result }));
        setIsAnalyzing(false);
      }
    };

    const botWorker = new Worker(
      new URL('./workers/analysis.worker.ts', import.meta.url),
      { type: 'module' }
    );
    botWorkerRef.current = botWorker;
    botWorker.onmessage = (e: MessageEvent<WorkerResponse>) => {
      botMoveHandlerRef.current?.(e.data);
    };

    sfBotRef.current = new StockfishEngine();
    sfReviewRef.current = new StockfishEngine();

    return () => {
      worker.terminate();
      workerRef.current = null;
      botWorker.terminate();
      botWorkerRef.current = null;
      sfBotRef.current?.terminate();
      sfBotRef.current = null;
      sfReviewRef.current?.terminate();
      sfReviewRef.current = null;
    };
  }, []);

  // Restore Supabase Auth session on mount
  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      if (data.session?.user) {
        const prof = await fetchUserProfile(data.session.user.id);
        if (mounted) setProfile(prof);
      }
      if (mounted) setAuthLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('chessplus_theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem('chessplus_lang', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('chessplus_board_theme', boardTheme);
  }, [boardTheme]);

  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
    localStorage.setItem('chessplus_sound', soundEnabled ? 'on' : 'off');
  }, [soundEnabled]);

  useEffect(() => {
    if (activeTab === 'home' || activeTab === 'editor' || activeTab === 'online') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActivePly((p) => Math.max(0, p - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActivePly((p) => Math.min(verboseMoves.length, p + 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, verboseMoves.length]);

  const playSoundForMove = useCallback((game: Chess, flags: string, captured?: string) => {
    if (game.isGameOver()) {
      soundEngine.play('gameOver');
    } else if (game.inCheck()) {
      soundEngine.play('check');
    } else if (flags.includes('k') || flags.includes('q')) {
      soundEngine.play('castle');
    } else if (captured || flags.includes('e')) {
      soundEngine.play('capture');
    } else {
      soundEngine.play('move');
    }
  }, []);

  // Enter an active online game onto the chessboard
  const enterOnlineMatch = useCallback(
    (onlineGame: OnlineGameRow, currentProfile: UserProfile) => {
      const myCol: PieceColor = onlineGame.white_id === currentProfile.id ? 'w' : 'b';
      const rebuilt = new Chess(onlineGame.start_fen);
      const fens = [onlineGame.start_fen];
      const movesArray = Array.isArray(onlineGame.moves_json) ? onlineGame.moves_json : [];

      for (const m of movesArray) {
        try {
          const res = rebuilt.move({
            from: m.from,
            to: m.to,
            promotion: m.promotion || 'q',
          });
          if (res) fens.push(rebuilt.fen());
        } catch {
          break;
        }
      }

      const hist = rebuilt.history({ verbose: true });
      gameRef.current = rebuilt;
      appliedOnlinePlyRef.current = hist.length;
      setStartFen(onlineGame.start_fen);
      setIsCustomStartPosition(onlineGame.start_fen !== STANDARD_START_FEN);
      setVerboseMoves(hist);
      setFensByPly(fens);
      setActivePly(hist.length);
      setPlayerColor(myCol);
      setOrientation(myCol);
      setUserArrows([]);
      setHighlights([]);
      setPostGameModalDismissed(false);

      if (onlineGame.status === 'finished' && onlineGame.win_reason === 'resign') {
        setResignedSide(onlineGame.winner_color === 'w' ? 'b' : 'w');
      } else {
        setResignedSide(null);
      }

      setWaitingRoom(null);
      setOutgoingChallenge(null);
      setIncomingChallenge(null);
      setActiveOnlineGame(onlineGame);
      setActiveTab('play');
      soundEngine.play('gameStart');
    },
    []
  );

  // Auto-join ?room=CODE once profile is signed in
  useEffect(() => {
    if (!profile || !pendingInviteCode) return;
    const code = pendingInviteCode;
    setPendingInviteCode(null);

    // Clean ?room= from URL bar
    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.delete('room');
    window.history.replaceState({}, '', cleanUrl.toString());

    joinInviteRoomByCode(code, profile)
      .then((joinedGame) => {
        if (joinedGame.status === 'active') {
          enterOnlineMatch(joinedGame, profile);
        } else {
          setWaitingRoom(joinedGame);
          setActiveTab('online');
        }
      })
      .catch(() => {
        setActiveTab('online');
      });
  }, [profile, pendingInviteCode, enterOnlineMatch]);

  // Global Online Lobby Presence + Instant Challenge Broadcasts & DB listener
  useEffect(() => {
    if (!profile) {
      setOnlineUsers([]);
      return;
    }

    const channel = supabase.channel('lobby:chess-plus', {
      config: { presence: { key: profile.id } },
    });
    lobbyChannelRef.current = channel;

    const syncPresenceList = () => {
      const state = channel.presenceState<OnlinePresenceUser>();
      const list: OnlinePresenceUser[] = [];
      for (const entries of Object.values(state)) {
        if (entries && entries.length > 0) {
          list.push(entries[0]);
        }
      }
      list.sort((a, b) => b.elo - a.elo);
      setOnlineUsers(list);
    };

    channel
      .on('presence', { event: 'sync' }, syncPresenceList)
      .on('broadcast', { event: 'challenge_notify' }, ({ payload }) => {
        const ch = payload as ChallengeRow;
        if (ch && ch.to_user_id === profile.id && ch.status === 'pending') {
          setIncomingChallenge(ch);
          soundEngine.play('check');
        }
      })
      .on('broadcast', { event: 'challenge_cancelled' }, ({ payload }) => {
        const id = payload?.challengeId;
        setIncomingChallenge((prev) => (prev?.id === id ? null : prev));
      })
      .on('broadcast', { event: 'challenge_declined' }, ({ payload }) => {
        const id = payload?.challengeId;
        setOutgoingChallenge((prev) => (prev?.id === id ? null : prev));
      })
      .on('broadcast', { event: 'challenge_accepted' }, ({ payload }) => {
        const game = payload?.game as OnlineGameRow | undefined;
        if (
          game &&
          (game.white_id === profile.id || game.black_id === profile.id)
        ) {
          enterOnlineMatch(game, profile);
        }
      })
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'challenges',
          filter: `to_user_id=eq.${profile.id}`,
        },
        (payload) => {
          const row = payload.new as ChallengeRow;
          if (row?.status === 'pending') {
            setIncomingChallenge(row);
          } else if (row?.id) {
            setIncomingChallenge((prev) => (prev?.id === row.id ? null : prev));
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'challenges',
          filter: `from_user_id=eq.${profile.id}`,
        },
        async (payload) => {
          const row = payload.new as ChallengeRow;
          if (row?.status === 'accepted' && row.game_id) {
            const game = await fetchOnlineGameById(row.game_id);
            if (game) enterOnlineMatch(game, profile);
          } else if (row?.status === 'declined' || row?.status === 'cancelled') {
            setOutgoingChallenge((prev) => (prev?.id === row.id ? null : prev));
          }
        }
      )
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            userId: profile.id,
            username: profile.username,
            elo: profile.elo,
            isGuest: profile.is_guest,
            status: 'available',
            joinedAt: Date.now(),
          } satisfies OnlinePresenceUser);
        }
      });

    return () => {
      supabase.removeChannel(channel);
      lobbyChannelRef.current = null;
    };
  }, [profile?.id, profile?.username, profile?.elo, profile?.is_guest, enterOnlineMatch]);

  // Update presence status ('available' vs 'playing') when activeOnlineGame changes
  useEffect(() => {
    if (!profile || !lobbyChannelRef.current) return;
    const isPlayingNow = activeOnlineGame?.status === 'active';
    lobbyChannelRef.current
      .track({
        userId: profile.id,
        username: profile.username,
        elo: profile.elo,
        isGuest: profile.is_guest,
        status: isPlayingNow ? 'playing' : 'available',
        joinedAt: Date.now(),
      } satisfies OnlinePresenceUser)
      .catch(() => {});
  }, [activeOnlineGame?.status, profile]);

  // Watch waiting invite room so Creator jumps onto the board as soon as Friend joins!
  useEffect(() => {
    if (!waitingRoom || !profile) return;
    const roomChan = supabase
      .channel(`waiting-room:${waitingRoom.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'online_games',
          filter: `id=eq.${waitingRoom.id}`,
        },
        (payload) => {
          const updated = payload.new as OnlineGameRow;
          if (updated && updated.status === 'active') {
            enterOnlineMatch(updated, profile);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(roomChan);
    };
  }, [waitingRoom?.id, profile, enterOnlineMatch]);

  // Active Online Game Real-Time Move & Resign Synchronization (<50ms Broadcast + Postgres fallback!)
  useEffect(() => {
    if (!activeOnlineGame || !profile) return;
    const gameId = activeOnlineGame.id;

    const applyIncomingMovesState = (
      movesList: SerializedMove[],
      nextStatus: OnlineGameRow['status'],
      winReason: string | null,
      winnerColor: OnlineGameRow['winner_color'],
      resultText: string | null
    ) => {
      if (movesList.length > appliedOnlinePlyRef.current) {
        const g = gameRef.current;
        for (let i = appliedOnlinePlyRef.current; i < movesList.length; i++) {
          const m = movesList[i];
          try {
            const executed = g.move({
              from: m.from,
              to: m.to,
              promotion: m.promotion || 'q',
            });
            if (executed && i === movesList.length - 1) {
              playSoundForMove(g, executed.flags, executed.captured);
            }
          } catch {
            break;
          }
        }

        const hist = g.history({ verbose: true });
        appliedOnlinePlyRef.current = hist.length;
        const temp = new Chess(activeOnlineGame.start_fen);
        const fens = [activeOnlineGame.start_fen];
        for (const hm of hist) {
          temp.move({ from: hm.from, to: hm.to, promotion: hm.promotion });
          fens.push(temp.fen());
        }
        setVerboseMoves(hist);
        setFensByPly(fens);
        setActivePly(hist.length);
        if (g.isGameOver()) {
          setPostGameModalDismissed(false);
        }
      }

      if (nextStatus === 'finished') {
        if (winReason === 'resign' && winnerColor && winnerColor !== 'draw') {
          setResignedSide((prev) => {
            if (!prev) soundEngine.play('gameOver');
            return winnerColor === 'w' ? 'b' : 'w';
          });
          setPostGameModalDismissed(false);
        }
        setActiveOnlineGame((prev) =>
          prev
            ? {
                ...prev,
                status: 'finished',
                win_reason: winReason,
                winner_color: winnerColor,
                result_text: resultText,
              }
            : null
        );
      }
    };

    const gChan = supabase.channel(`game:${gameId}`);
    gameChannelRef.current = gChan;

    gChan
      .on('broadcast', { event: 'game_sync' }, ({ payload }) => {
        if (!payload) return;
        applyIncomingMovesState(
          payload.moves || [],
          payload.status || 'active',
          payload.winReason || null,
          payload.winnerColor || null,
          payload.resultText || null
        );
      })
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'online_games',
          filter: `id=eq.${gameId}`,
        },
        (payload) => {
          const row = payload.new as OnlineGameRow;
          if (!row) return;
          applyIncomingMovesState(
            Array.isArray(row.moves_json) ? row.moves_json : [],
            row.status,
            row.win_reason,
            row.winner_color,
            row.result_text
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(gChan);
      gameChannelRef.current = null;
    };
  }, [activeOnlineGame?.id, activeOnlineGame?.start_fen, profile?.id, playSoundForMove]);

  const moveHistory = useMemo(() => verboseMoves.map((m) => m.san), [verboseMoves]);
  const gameSignature = useMemo(
    () => `${startFen}|${moveHistory.join(',')}`,
    [startFen, moveHistory]
  );

  // Post-Game Stockfish Review Trigger
  useEffect(() => {
    if (activeTab !== 'analysis') return;
    const sfReview = sfReviewRef.current;
    const fallbackWorker = workerRef.current;

    if (verboseMoves.length > 0) {
      if (cachedGameReview && cachedGameReview.signature === gameSignature) {
        setIsAnalyzing(false);
        return;
      }

      const reqId = ++workerReqIdRef.current;
      setIsAnalyzing(true);
      setAnalysisProgress({ completed: 0, total: verboseMoves.length });

      const rawMoves = verboseMoves.map((m) => ({
        from: m.from,
        to: m.to,
        promotion: m.promotion,
      }));

      if (sfReview) {
        runStockfishGameReview(
          sfReview,
          gameSignature,
          startFen,
          rawMoves,
          (completed, total) => {
            if (workerReqIdRef.current === reqId) {
              setAnalysisProgress({ completed, total });
            }
          },
          () => workerReqIdRef.current !== reqId
        )
          .then((summary) => {
            if (workerReqIdRef.current === reqId && summary) {
              setCachedGameReview(summary);
              setIsAnalyzing(false);
            }
          })
          .catch(() => {
            if (workerReqIdRef.current === reqId && fallbackWorker) {
              fallbackWorker.postMessage({
                type: 'ANALYZE_GAME',
                requestId: reqId,
                signature: gameSignature,
                startFen,
                moves: rawMoves,
              } satisfies WorkerRequest);
            }
          });
      } else if (fallbackWorker) {
        fallbackWorker.postMessage({
          type: 'ANALYZE_GAME',
          requestId: reqId,
          signature: gameSignature,
          startFen,
          moves: rawMoves,
        } satisfies WorkerRequest);
      }
    } else {
      if (singleFenCache[startFen]) {
        setIsAnalyzing(false);
        return;
      }
      const reqId = ++workerReqIdRef.current;
      setIsAnalyzing(true);
      setAnalysisProgress({ completed: 0, total: 1 });

      if (sfReview) {
        sfReview
          .evaluatePosition(startFen, 11, 3)
          .then((res) => {
            if (workerReqIdRef.current === reqId) {
              setSingleFenCache((prev) => ({
                ...prev,
                [startFen]: {
                  evalWhiteCp: res.evalWhiteCp,
                  mateIn: res.mateIn,
                  bestMoveSan: res.bestMoveSan,
                  bestMoveFrom: res.bestMoveFrom,
                  bestMoveTo: res.bestMoveTo,
                  topLines: res.topLines,
                },
              }));
              setIsAnalyzing(false);
            }
          })
          .catch(() => {
            if (workerReqIdRef.current === reqId && fallbackWorker) {
              fallbackWorker.postMessage({
                type: 'EVAL_SINGLE',
                requestId: reqId,
                fen: startFen,
              } satisfies WorkerRequest);
            }
          });
      }
    }
  }, [activeTab, gameSignature, startFen, verboseMoves, cachedGameReview, singleFenCache]);

  const isAtLatestPly = activePly === verboseMoves.length;
  const viewedFen = fensByPly[activePly] || fensByPly[fensByPly.length - 1] || STANDARD_START_FEN;

  const viewedLastMove = useMemo(() => {
    if (activePly <= 0 || !verboseMoves[activePly - 1]) return null;
    const m = verboseMoves[activePly - 1];
    return { from: m.from, to: m.to, key: activePly };
  }, [activePly, verboseMoves]);

  const playPieces = useMemo(() => {
    return parseFenToEditor(viewedFen)?.pieces || {};
  }, [viewedFen]);

  const syncFromGameRef = useCallback(() => {
    const game = gameRef.current;
    const hist = game.history({ verbose: true });
    const temp = new Chess(startFen);
    const fens = [startFen];
    for (const m of hist) {
      temp.move({ from: m.from, to: m.to, promotion: m.promotion });
      fens.push(temp.fen());
    }
    setVerboseMoves(hist);
    setFensByPly(fens);
    setActivePly(hist.length);
  }, [startFen]);

  const activeGameReview =
    cachedGameReview && cachedGameReview.signature === gameSignature
      ? cachedGameReview
      : null;

  const instantCachedEval: LiveEvalResult = useMemo(() => {
    if (activeTab !== 'analysis') return EMPTY_EVAL;
    if (activeGameReview && activeGameReview.plyEvals[activePly]) {
      return activeGameReview.plyEvals[activePly];
    }
    if (verboseMoves.length === 0 && singleFenCache[viewedFen]) {
      return singleFenCache[viewedFen];
    }
    return EMPTY_EVAL;
  }, [activeTab, activeGameReview, activePly, verboseMoves.length, singleFenCache, viewedFen]);

  const moveBadge = useMemo(() => {
    if (activeTab !== 'analysis' || isAnalyzing || !activeGameReview || activePly < 1) {
      return null;
    }
    const rec = activeGameReview.moves[activePly - 1];
    if (!rec) return null;
    return { square: rec.to, classification: rec.classification };
  }, [activeTab, isAnalyzing, activeGameReview, activePly]);

  const displayedArrows = useMemo(() => {
    if (
      activeTab === 'analysis' &&
      !isAnalyzing &&
      showBestMoveArrow &&
      instantCachedEval.bestMoveFrom &&
      instantCachedEval.bestMoveTo
    ) {
      const engineArrow: BoardArrow = {
        from: instantCachedEval.bestMoveFrom,
        to: instantCachedEval.bestMoveTo,
        color: 'engine',
      };
      return [engineArrow, ...userArrows];
    }
    return userArrows;
  }, [activeTab, isAnalyzing, showBestMoveArrow, instantCachedEval, userArrows]);

  const { legalTargetsByFrom, kingInCheckSquare, statusText, isGameFinished } = useMemo(() => {
    let viewedGame: Chess;
    try {
      viewedGame = new Chess(viewedFen);
    } catch {
      viewedGame = gameRef.current;
    }

    const finished =
      gameRef.current.isGameOver() ||
      resignedSide !== null ||
      activeOnlineGame?.status === 'finished';

    const map: Record<string, { to: string; isCapture: boolean; isPromotion: boolean }[]> = {};
    const mustMatchPlayerColor = isOnlineMatch || selectedBot.styleTag !== 'human';
    const allowMakingMove =
      activeTab === 'play' &&
      !finished &&
      isAtLatestPly &&
      (!mustMatchPlayerColor || viewedGame.turn() === playerColor);

    if (allowMakingMove) {
      const moves = viewedGame.moves({ verbose: true });
      for (const m of moves) {
        if (!map[m.from]) map[m.from] = [];
        if (!map[m.from].some((existing) => existing.to === m.to)) {
          map[m.from].push({
            to: m.to,
            isCapture: Boolean(m.captured) || m.flags.includes('e'),
            isPromotion: Boolean(m.promotion),
          });
        }
      }
    }

    let checkSq: string | null = null;
    if (viewedGame.inCheck()) {
      const turnColor = viewedGame.turn();
      for (const [sq, p] of Object.entries(playPieces)) {
        if (p.color === turnColor && p.type === 'k') {
          checkSq = sq;
          break;
        }
      }
    }

    let status: string =
      viewedGame.turn() === 'w' ? t.status.whiteToMove : t.status.blackToMove;
    if (isOnlineMatch && !finished) {
      status =
        viewedGame.turn() === playerColor
          ? t.online.yourTurn
          : t.online.opponentTurn;
    }

    if (resignedSide === 'w') {
      status = t.status.resignedBlackWins;
    } else if (resignedSide === 'b') {
      status = t.status.resignedWhiteWins;
    } else if (viewedGame.isCheckmate()) {
      status =
        viewedGame.turn() === 'w'
          ? t.status.checkmateBlackWins
          : t.status.checkmateWhiteWins;
    } else if (viewedGame.isStalemate()) {
      status = t.status.stalemate;
    } else if (viewedGame.isDraw()) {
      status = t.status.draw;
    } else if (viewedGame.inCheck()) {
      status = `${status} • ${t.status.check}`;
    }

    return {
      legalTargetsByFrom: map,
      kingInCheckSquare: checkSq,
      statusText: status,
      isGameFinished: finished,
    };
  }, [
    viewedFen,
    playPieces,
    selectedBot,
    playerColor,
    activeTab,
    isAtLatestPly,
    resignedSide,
    isOnlineMatch,
    activeOnlineGame?.status,
    t,
  ]);

  const handlePlayMove = useCallback(
    (from: string, to: string, promotion?: PieceRole): boolean => {
      if (!isAtLatestPly || isGameFinished) return false;
      const game = gameRef.current;

      if (isOnlineMatch && game.turn() !== playerColor) {
        return false;
      }

      try {
        const move = game.move({
          from,
          to,
          promotion: promotion || 'q',
        });
        if (!move) return false;

        syncFromGameRef();
        const over = game.isGameOver();
        if (over) {
          setPostGameModalDismissed(false);
        }
        playSoundForMove(game, move.flags, move.captured);

        // Broadcast & persist if in an Online Match!
        if (activeOnlineGame) {
          const hist = game.history({ verbose: true });
          appliedOnlinePlyRef.current = hist.length;
          const serialized: SerializedMove[] = hist.map((hm) => ({
            from: hm.from,
            to: hm.to,
            promotion: hm.promotion,
            san: hm.san,
          }));

          let finishInfo:
            | {
                resultText: string;
                winReason: string;
                winnerColor: 'w' | 'b' | 'draw';
              }
            | undefined;

          if (over) {
            if (game.isCheckmate()) {
              const winner: 'w' | 'b' = game.turn() === 'w' ? 'b' : 'w';
              finishInfo = {
                resultText: winner === 'w' ? '1-0' : '0-1',
                winReason: 'checkmate',
                winnerColor: winner,
              };
            } else {
              finishInfo = {
                resultText: '1/2-1/2',
                winReason: game.isStalemate() ? 'stalemate' : 'draw',
                winnerColor: 'draw',
              };
            }
            setActiveOnlineGame((prev) =>
              prev ? { ...prev, status: 'finished' } : null
            );
          }

          gameChannelRef.current
            ?.send({
              type: 'broadcast',
              event: 'game_sync',
              payload: {
                moves: serialized,
                status: finishInfo ? 'finished' : 'active',
                winReason: finishInfo?.winReason || null,
                winnerColor: finishInfo?.winnerColor || null,
                resultText: finishInfo?.resultText || null,
              },
            })
            .catch(() => {});

          persistOnlineMove(
            activeOnlineGame.id,
            game.fen(),
            serialized,
            game.turn(),
            finishInfo
          ).catch(() => {});
        }

        return true;
      } catch {
        soundEngine.play('illegal');
        return false;
      }
    },
    [
      isAtLatestPly,
      isGameFinished,
      isOnlineMatch,
      playerColor,
      activeOnlineGame,
      syncFromGameRef,
      playSoundForMove,
    ]
  );

  // Bot automatic response ONLY when NOT in an online human match!
  useEffect(() => {
    if (isOnlineMatch || activeTab !== 'play' || !isAtLatestPly || isGameFinished) {
      setIsBotThinking(false);
      return;
    }
    if (selectedBot.styleTag === 'human') {
      setIsBotThinking(false);
      return;
    }

    const game = gameRef.current;
    if (game.isGameOver() || game.turn() === playerColor) {
      setIsBotThinking(false);
      return;
    }

    setIsBotThinking(true);

    const sfConfig = STOCKFISH_BOT_CONFIG[selectedBot.id];
    if (sfConfig && sfBotRef.current) {
      const reqId = ++botReqIdRef.current;
      const fenAtRequest = game.fen();
      sfBotRef.current
        .getBotMove(fenAtRequest, sfConfig)
        .then((bestMove) => {
          if (botReqIdRef.current !== reqId) return;
          const g = gameRef.current;
          if (g.fen() !== fenAtRequest || !bestMove) {
            setIsBotThinking(false);
            return;
          }
          try {
            const executed = g.move(bestMove);
            if (executed) {
              syncFromGameRef();
              if (g.isGameOver()) setPostGameModalDismissed(false);
              playSoundForMove(g, executed.flags, executed.captured);
            }
          } catch {
            // ignore stale move
          }
          setIsBotThinking(false);
        })
        .catch(() => {
          if (botReqIdRef.current === reqId) setIsBotThinking(false);
        });

      return () => {
        botReqIdRef.current++;
      };
    }

    if (selectedBot.id === 'berserk-ai' && botWorkerRef.current) {
      const reqId = ++botReqIdRef.current;
      const fenAtRequest = game.fen();
      botMoveHandlerRef.current = (msg) => {
        if (msg.type !== 'BOT_MOVE_DONE' || msg.requestId !== reqId) return;
        if (botReqIdRef.current !== reqId) return;
        const g = gameRef.current;
        if (g.fen() !== fenAtRequest || !msg.move) {
          setIsBotThinking(false);
          return;
        }
        try {
          const executed = g.move(msg.move);
          if (executed) {
            syncFromGameRef();
            if (g.isGameOver()) setPostGameModalDismissed(false);
            playSoundForMove(g, executed.flags, executed.captured);
          }
        } catch {
          // ignore
        }
        setIsBotThinking(false);
      };
      botWorkerRef.current.postMessage({
        type: 'BOT_MOVE',
        requestId: reqId,
        fen: fenAtRequest,
        botId: selectedBot.id,
        timeMs: 1500,
      } satisfies WorkerRequest);
      return () => {
        botReqIdRef.current++;
      };
    }

    const timer = window.setTimeout(() => {
      const chosen = pickStarterBotMove(game.fen(), selectedBot.id);
      if (chosen) {
        const executed = game.move(chosen);
        if (executed) {
          syncFromGameRef();
          if (game.isGameOver()) setPostGameModalDismissed(false);
          playSoundForMove(game, executed.flags, executed.captured);
        }
      }
      setIsBotThinking(false);
    }, 280);

    return () => window.clearTimeout(timer);
  }, [
    isOnlineMatch,
    viewedFen,
    activeTab,
    isAtLatestPly,
    isGameFinished,
    selectedBot,
    playerColor,
    syncFromGameRef,
    playSoundForMove,
  ]);

  const startFreshLocalGame = useCallback(
    (initialFen: string, asColor: PieceColor, isCustom: boolean) => {
      setActiveOnlineGame(null);
      const next = new Chess(initialFen);
      gameRef.current = next;
      setStartFen(initialFen);
      setIsCustomStartPosition(isCustom);
      setVerboseMoves([]);
      setFensByPly([initialFen]);
      setActivePly(0);
      setResignedSide(null);
      setPostGameModalDismissed(false);
      setUserArrows([]);
      setHighlights([]);
      setPlayerColor(asColor);
      setOrientation(asColor);
      soundEngine.play('gameStart');
    },
    []
  );

  const handleResignOrFinishGame = () => {
    if (isGameFinished) return;

    if (activeOnlineGame) {
      const loser = playerColor;
      const winner: 'w' | 'b' = loser === 'w' ? 'b' : 'w';
      const resultText = winner === 'w' ? '1-0' : '0-1';

      setResignedSide(loser);
      setPostGameModalDismissed(false);
      setActiveOnlineGame((prev) =>
        prev
          ? {
              ...prev,
              status: 'finished',
              win_reason: 'resign',
              winner_color: winner,
              result_text: resultText,
            }
          : null
      );
      soundEngine.play('gameOver');

      const serialized: SerializedMove[] = verboseMoves.map((hm) => ({
        from: hm.from,
        to: hm.to,
        promotion: hm.promotion,
        san: hm.san,
      }));

      gameChannelRef.current
        ?.send({
          type: 'broadcast',
          event: 'game_sync',
          payload: {
            moves: serialized,
            status: 'finished',
            winReason: 'resign',
            winnerColor: winner,
            resultText,
          },
        })
        .catch(() => {});

      resignOnlineGame(activeOnlineGame.id, loser).catch(() => {});
      return;
    }

    if (verboseMoves.length === 0) return;
    const loser: PieceColor =
      selectedBot.styleTag === 'human' ? gameRef.current.turn() : playerColor;
    setResignedSide(loser);
    setPostGameModalDismissed(false);
    soundEngine.play('gameOver');
  };

  const handleLaunchPostGameReview = () => {
    setPostGameModalDismissed(true);
    setShowEvalBar(true);
    setActiveTab('analysis');
  };

  const handleUndoMove = () => {
    if (isOnlineMatch) return;
    const game = gameRef.current;
    if (game.history().length === 0 || isGameFinished) return;

    if (
      activeTab === 'play' &&
      selectedBot.styleTag !== 'human' &&
      game.turn() === playerColor &&
      game.history().length >= 2
    ) {
      game.undo();
      game.undo();
    } else {
      game.undo();
    }

    syncFromGameRef();
    soundEngine.play('move');
  };

  // ================= ONLINE LOBBY ACTIONS =================
  const handleChallengeUser = async (target: OnlinePresenceUser) => {
    if (!profile) return;
    const ch = await sendChallenge(
      profile,
      { userId: target.userId, username: target.username },
      lobbyColorPref,
      customLobbyFen
    );
    setOutgoingChallenge(ch);
    lobbyChannelRef.current
      ?.send({
        type: 'broadcast',
        event: 'challenge_notify',
        payload: ch,
      })
      .catch(() => {});
  };

  const handleCancelOutgoingChallenge = async () => {
    if (!outgoingChallenge) return;
    const id = outgoingChallenge.id;
    setOutgoingChallenge(null);
    await updateChallengeStatus(id, 'cancelled');
    lobbyChannelRef.current
      ?.send({
        type: 'broadcast',
        event: 'challenge_cancelled',
        payload: { challengeId: id },
      })
      .catch(() => {});
  };

  const handleAcceptIncomingChallenge = async (ch: ChallengeRow) => {
    if (!profile) return;
    setIncomingChallenge(null);
    const createdGame = await acceptChallengeAndCreateGame(ch, profile);
    lobbyChannelRef.current
      ?.send({
        type: 'broadcast',
        event: 'challenge_accepted',
        payload: { game: createdGame },
      })
      .catch(() => {});
    enterOnlineMatch(createdGame, profile);
  };

  const handleDeclineIncomingChallenge = async (ch: ChallengeRow) => {
    setIncomingChallenge(null);
    await updateChallengeStatus(ch.id, 'declined');
    lobbyChannelRef.current
      ?.send({
        type: 'broadcast',
        event: 'challenge_declined',
        payload: { challengeId: ch.id },
      })
      .catch(() => {});
  };

  const handleCreateInviteRoom = async () => {
    if (!profile) return;
    const room = await createInviteRoom(profile, lobbyColorPref, customLobbyFen);
    setWaitingRoom(room);
  };

  const handleCancelWaitingRoom = async () => {
    if (!waitingRoom) return;
    const id = waitingRoom.id;
    setWaitingRoom(null);
    await supabase
      .from('online_games')
      .update({ status: 'finished', win_reason: 'cancelled' })
      .eq('id', id);
  };

  const handleJoinRoomByCode = async (code: string) => {
    if (!profile) return;
    const joined = await joinInviteRoomByCode(code, profile);
    if (joined.status === 'active') {
      enterOnlineMatch(joined, profile);
    } else {
      setWaitingRoom(joined);
    }
  };

  // ================= EDITOR ACTIONS =================
  const editorFen = useMemo(
    () =>
      buildFenFromEditor({
        pieces: editorPieces,
        turn: editorTurn,
        castling: editorCastling,
      }),
    [editorPieces, editorTurn, editorCastling]
  );

  const isEditorFenPlayable = useMemo(() => isPlayableStandardFen(editorFen), [editorFen]);

  const handleEditorSquareAction = useCallback(
    (
      square: string,
      action: { type: 'applyTool' } | { type: 'movePiece'; from: string }
    ) => {
      if (action.type === 'movePiece') {
        setEditorPieces((prev) => {
          const moving = prev[action.from];
          if (!moving) return prev;
          const next = { ...prev };
          delete next[action.from];
          next[square] = moving;
          return next;
        });
        soundEngine.play('move');
        return;
      }

      if (editorTool.kind === 'piece') {
        setEditorPieces((prev) => {
          const existing = prev[square];
          const next = { ...prev };
          if (
            existing &&
            existing.color === editorTool.piece.color &&
            existing.type === editorTool.piece.type
          ) {
            delete next[square];
          } else {
            next[square] = editorTool.piece;
          }
          return next;
        });
        soundEngine.play('move');
      }
    },
    [editorTool]
  );

  const handleEditorRemovePiece = useCallback((square: string) => {
    setEditorPieces((prev) => {
      if (!prev[square]) return prev;
      const next = { ...prev };
      delete next[square];
      return next;
    });
  }, []);

  const applyEditorFenString = useCallback((fen: string): boolean => {
    const parsed = parseFenToEditor(fen);
    if (!parsed) return false;
    setEditorPieces(parsed.pieces);
    setEditorTurn(parsed.turn);
    setEditorCastling(parsed.castling);
    return true;
  }, []);

  const handleApplyPreset = (preset: 'standard' | 'kings' | 'empty') => {
    if (preset === 'standard') applyEditorFenString(STANDARD_START_FEN);
    else if (preset === 'kings') applyEditorFenString(KINGS_ONLY_FEN);
    else applyEditorFenString(EMPTY_BOARD_FEN);
    soundEngine.play('move');
  };

  const handleOpenCurrentInEditor = () => {
    applyEditorFenString(viewedFen);
    setActiveTab('editor');
  };

  const handleStartFromEditorPosition = () => {
    if (!isEditorFenPlayable) return;
    startFreshLocalGame(editorFen, playerColor, editorFen !== STANDARD_START_FEN);
    setActiveTab('play');
  };

  const handlePlayOnlineFromEditorPosition = () => {
    if (!isEditorFenPlayable) return;
    setCustomLobbyFen(editorFen);
    setActiveTab('online');
  };

  const handleAnalyzeFromEditorPosition = () => {
    if (!isEditorFenPlayable) return;
    startFreshLocalGame(editorFen, playerColor, editorFen !== STANDARD_START_FEN);
    setShowEvalBar(true);
    setActiveTab('analysis');
  };

  const handleQuickPlayWithBot = (botId: string) => {
    setSelectedBotId(botId);
    startFreshLocalGame(STANDARD_START_FEN, playerColor, false);
    setActiveTab('play');
  };

  const handleQuickLoadFen = (fen: string, target: 'play' | 'analysis'): boolean => {
    if (!isPlayableStandardFen(fen)) return false;
    startFreshLocalGame(fen, playerColor, fen !== STANDARD_START_FEN);
    if (target === 'analysis') setShowEvalBar(true);
    setActiveTab(target);
    return true;
  };

  const isEditorMode = activeTab === 'editor';
  const isCatalogTab = activeTab === 'bots' || activeTab === 'modes';
  const shouldShowEvalBar = activeTab === 'analysis' && !isAnalyzing && showEvalBar;
  const displayedPieces = isEditorMode ? editorPieces : playPieces;
  const material = useMemo(
    () => computeMaterialAndCaptures(displayedPieces),
    [displayedPieces]
  );

  const topColor: PieceColor = orientation === 'w' ? 'b' : 'w';
  const bottomColor: PieceColor = orientation;

  const onlineOpponentName = useMemo(() => {
    if (!activeOnlineGame || !profile) return null;
    return activeOnlineGame.white_id === profile.id
      ? activeOnlineGame.black_name || 'Online Player'
      : activeOnlineGame.white_name || 'Online Player';
  }, [activeOnlineGame, profile]);

  const getStripProfile = (sideColor: PieceColor) => {
    if (activeOnlineGame) {
      const name =
        sideColor === 'w'
          ? activeOnlineGame.white_name || t.controls.white
          : activeOnlineGame.black_name || t.controls.black;
      const isMe = sideColor === playerColor;
      return {
        badge: name.slice(0, 2).toUpperCase(),
        badgeClass: isMe
          ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 ring-indigo-500/30'
          : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 ring-emerald-500/30',
        title: name,
        meta: isMe ? t.playPanel.you : 'LIVE',
        thinking: false,
      };
    }

    const isBotSide =
      selectedBot.styleTag !== 'human' && sideColor !== playerColor;
    if (isBotSide) {
      return {
        badge: selectedBot.avatarText,
        badgeClass: selectedBot.accentClass,
        title: selectedBot.name[language],
        meta: String(selectedBot.elo),
        thinking: activeTab === 'play' && isBotThinking,
      };
    }
    return {
      badge: sideColor === 'w' ? 'W' : 'B',
      badgeClass:
        'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 ring-zinc-300 dark:ring-zinc-700',
      title:
        selectedBot.styleTag === 'human'
          ? `${t.playPanel.freeBoardPlayer} (${
              sideColor === 'w' ? t.controls.white : t.controls.black
            })`
          : profile?.username || t.playPanel.you,
      meta: sideColor === 'w' ? t.controls.white : t.controls.black,
      thinking: false,
    };
  };

  const topProfile = getStripProfile(topColor);
  const bottomProfile = getStripProfile(bottomColor);

  const topCaptured =
    topColor === 'w' ? material.capturedByWhite : material.capturedByBlack;
  const bottomCaptured =
    bottomColor === 'w' ? material.capturedByWhite : material.capturedByBlack;
  const topAdv = topColor === 'w' ? material.diffWhite : -material.diffWhite;
  const bottomAdv = bottomColor === 'w' ? material.diffWhite : -material.diffWhite;

  const postGameModal =
    activeTab === 'play' &&
    isGameFinished &&
    !postGameModalDismissed &&
    (verboseMoves.length > 0 || isOnlineMatch)
      ? {
          title: t.postGame.finishedTitle,
          subtitle: statusText,
          reviewLabel: t.postGame.runReviewBtn,
          rematchLabel: isOnlineMatch ? t.postGame.backToLobbyBtn : t.postGame.rematchBtn,
          onRunReview: handleLaunchPostGameReview,
          onRematch: () => {
            if (isOnlineMatch) {
              setPostGameModalDismissed(true);
              setActiveTab('online');
            } else {
              startFreshLocalGame(STANDARD_START_FEN, playerColor, false);
            }
          },
          onDismiss: () => setPostGameModalDismissed(true),
        }
      : null;

  const boardContainerWidthClass = isEditorMode
    ? 'max-w-[min(94vw,calc(100dvh-335px))] lg:max-w-[min(calc(100dvh-148px),640px)]'
    : activeTab === 'analysis'
    ? 'max-w-[min(95vw,calc(100dvh-320px))] lg:max-w-[min(calc(100dvh-148px),640px)]'
    : 'max-w-[min(95vw,calc(100dvh-285px))] lg:max-w-[min(calc(100dvh-148px),640px)]';

  return (
    <div className="h-[100dvh] w-full flex flex-col lg:flex-row bg-zinc-100/70 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 overflow-hidden">
      {/* Global Incoming Challenge Toast */}
      <IncomingChallengeToast
        challenge={incomingChallenge}
        t={t}
        onAccept={handleAcceptIncomingChallenge}
        onDecline={handleDeclineIncomingChallenge}
      />

      {/* Top Header (Mobile) / Left Sidebar (Desktop) */}
      <LeftSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        language={language}
        onToggleLanguage={() => setLanguage((prev) => (prev === 'ru' ? 'en' : 'ru'))}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((v) => !v)}
        boardTheme={boardTheme}
        onSelectBoardTheme={setBoardTheme}
        t={t}
        onlineCount={onlineUsers.length}
        hasIncomingChallenge={Boolean(incomingChallenge)}
        username={profile?.username || null}
      />

      {/* VIEW 1: INITIAL HOME HUB */}
      {activeTab === 'home' ? (
        <HomeDashboard
          language={language}
          boardTheme={boardTheme}
          t={t}
          selectedBotId={selectedBotId}
          onNavigate={setActiveTab}
          onQuickPlayWithBot={handleQuickPlayWithBot}
          onQuickLoadFen={handleQuickLoadFen}
        />
      ) : activeTab === 'online' ? (
        /* VIEW 2: LIVE ONLINE LOBBY & ACCOUNT HUB */
        <OnlineLobby
          t={t}
          profile={profile}
          authLoading={authLoading}
          onAuthSuccess={(prof) => setProfile(prof)}
          onSignOut={async () => {
            await signOutAccount();
            setProfile(null);
            setActiveOnlineGame(null);
            setWaitingRoom(null);
          }}
          onlineUsers={onlineUsers}
          outgoingChallenge={outgoingChallenge}
          waitingRoom={waitingRoom}
          activeOnlineGame={activeOnlineGame}
          pendingInviteCode={pendingInviteCode}
          lobbyColorPref={lobbyColorPref}
          onChangeLobbyColorPref={setLobbyColorPref}
          customLobbyFen={customLobbyFen}
          onResetCustomLobbyFen={() => setCustomLobbyFen(STANDARD_START_FEN)}
          onNavigate={setActiveTab}
          onChallengeUser={handleChallengeUser}
          onCancelOutgoingChallenge={handleCancelOutgoingChallenge}
          onCreateInviteRoom={handleCreateInviteRoom}
          onCancelWaitingRoom={handleCancelWaitingRoom}
          onJoinRoomByCode={handleJoinRoomByCode}
          onReturnToActiveMatch={() => setActiveTab('play')}
        />
      ) : (
        /* VIEW 3: BOARD WORKSPACE + RIGHT PANEL */
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden min-w-0">
          <main
            className={`${
              isCatalogTab ? 'hidden lg:flex' : 'flex'
            } flex-1 min-h-0 flex-col items-center justify-center px-2.5 py-2 sm:p-5 lg:p-6 min-w-0 overflow-hidden`}
          >
            <div className={`w-full ${boardContainerWidthClass} flex flex-col gap-1.5 sm:gap-2`}>
              {/* Desktop Status Strip */}
              <div className="hidden lg:flex items-center justify-between px-1 gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                      isEditorMode
                        ? 'bg-amber-500/10 border-amber-500/25 text-amber-700 dark:text-amber-400'
                        : activeTab === 'analysis'
                        ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-400'
                        : isOnlineMatch
                        ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-400'
                        : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isEditorMode
                          ? 'bg-amber-500'
                          : activeTab === 'analysis' || isOnlineMatch
                          ? 'bg-emerald-500'
                          : isGameFinished
                          ? 'bg-amber-500'
                          : 'bg-indigo-500'
                      }`}
                    />
                    {isEditorMode
                      ? t.status.editorActive
                      : activeTab === 'analysis'
                      ? t.status.analysisActive
                      : isOnlineMatch
                      ? t.online.onlineMatchBadge
                      : t.status.standardMode}
                  </span>

                  {!isEditorMode && isCustomStartPosition && (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                      {t.status.sandboxPosition}
                    </span>
                  )}

                  {!isEditorMode && activeTab === 'play' && !isAtLatestPly && (
                    <button
                      type="button"
                      onClick={() => setActivePly(verboseMoves.length)}
                      className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/25 transition"
                    >
                      {t.status.returnToLatest} →
                    </button>
                  )}
                </div>

                {!isEditorMode && (
                  <div
                    className={`text-xs font-semibold tracking-tight shrink-0 ${
                      kingInCheckSquare
                        ? 'text-rose-600 dark:text-rose-400'
                        : isGameFinished
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-zinc-600 dark:text-zinc-300'
                    }`}
                  >
                    {activeTab === 'play' && !isOnlineMatch && isBotThinking
                      ? t.status.botThinking
                      : statusText}
                  </div>
                )}
              </div>

              {/* Mobile Horizontal Move Ribbon */}
              <MobileTopRibbon
                activeTab={activeTab}
                language={language}
                t={t}
                isOnlineMatch={isOnlineMatch}
                moveHistory={moveHistory}
                activePly={activePly}
                onStepToPly={setActivePly}
                selectedBot={selectedBot}
                playerColor={playerColor}
                onChangePlayerColor={(col) =>
                  startFreshLocalGame(
                    isCustomStartPosition ? startFen : STANDARD_START_FEN,
                    col,
                    isCustomStartPosition
                  )
                }
                onSelectTab={setActiveTab}
                isAnalyzing={isAnalyzing}
                analysisProgress={analysisProgress}
                liveEval={instantCachedEval}
                gameReview={activeGameReview}
              />

              {/* Top Player Strip */}
              <div
                className={`${
                  isEditorMode ? 'hidden lg:flex' : 'flex'
                } items-center justify-between px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-white dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-800/90 shadow-sm`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg ring-1 flex items-center justify-center font-mono font-bold text-[10px] sm:text-[11px] shrink-0 ${topProfile.badgeClass}`}
                  >
                    {topProfile.badge}
                  </div>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-xs sm:text-sm font-semibold truncate">
                      {topProfile.title}
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-mono px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
                      {topProfile.meta}
                    </span>
                    {topProfile.thinking && (
                      <span className="inline-block w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <div className="flex items-center -space-x-1.5">
                    {topCaptured.slice(0, 8).map((role, idx) => (
                      <div key={idx} className="w-3.5 h-3.5 sm:w-4 sm:h-4">
                        <PieceSvg
                          piece={{ color: topColor === 'w' ? 'b' : 'w', type: role }}
                        />
                      </div>
                    ))}
                  </div>
                  {topAdv > 0 && (
                    <span className="text-[10px] sm:text-[11px] font-mono font-semibold text-zinc-500 dark:text-zinc-400 ml-0.5">
                      +{topAdv}
                    </span>
                  )}
                </div>
              </div>

              {/* Board Row */}
              <div className="flex items-stretch gap-1.5 sm:gap-2 w-full">
                {shouldShowEvalBar && (
                  <EvalBar
                    evalWhiteCp={instantCachedEval.evalWhiteCp}
                    mateIn={instantCachedEval.mateIn}
                    orientation={orientation}
                  />
                )}

                <div className="flex-1 min-w-0">
                  <ChessBoard
                    pieces={displayedPieces}
                    orientation={orientation}
                    boardTheme={boardTheme}
                    isEditorMode={isEditorMode}
                    editorTool={editorTool}
                    legalTargetsByFrom={legalTargetsByFrom}
                    lastMove={viewedLastMove}
                    moveBadge={moveBadge}
                    postGameModal={postGameModal}
                    kingInCheckSquare={kingInCheckSquare}
                    disabled={activeTab === 'play' && !isOnlineMatch && isBotThinking}
                    promotionTitle={t.playPanel.promotionTitle}
                    arrows={displayedArrows}
                    highlights={highlights}
                    onArrowsChange={(next) =>
                      setUserArrows(next.filter((a) => a.color !== 'engine'))
                    }
                    onHighlightsChange={setHighlights}
                    onPlayMove={handlePlayMove}
                    onEditorSquareAction={handleEditorSquareAction}
                    onEditorRemovePiece={handleEditorRemovePiece}
                  />
                </div>
              </div>

              {/* Bottom Player Strip */}
              <div className="flex items-center justify-between px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-white dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-800/90 shadow-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg ring-1 flex items-center justify-center font-mono font-bold text-[10px] sm:text-[11px] shrink-0 ${bottomProfile.badgeClass}`}
                  >
                    {bottomProfile.badge}
                  </div>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-xs sm:text-sm font-semibold truncate">
                      {isEditorMode ? t.status.editorActive : bottomProfile.title}
                    </span>
                    {!isEditorMode && (
                      <span className="text-[10px] sm:text-[11px] font-mono px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
                        {bottomProfile.meta}
                      </span>
                    )}
                  </div>

                  {!isEditorMode && (
                    <>
                      <div className="flex items-center -space-x-1.5 ml-0.5">
                        {bottomCaptured.slice(0, 8).map((role, idx) => (
                          <div key={idx} className="w-3.5 h-3.5 sm:w-4 sm:h-4">
                            <PieceSvg
                              piece={{
                                color: bottomColor === 'w' ? 'b' : 'w',
                                type: role,
                              }}
                            />
                          </div>
                        ))}
                      </div>
                      {bottomAdv > 0 && (
                        <span className="text-[10px] sm:text-[11px] font-mono font-semibold text-zinc-500 dark:text-zinc-400">
                          +{bottomAdv}
                        </span>
                      )}
                    </>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {!isEditorMode && (
                    <span
                      className={`lg:hidden text-[11px] font-semibold mr-1 ${
                        kingInCheckSquare
                          ? 'text-rose-600 dark:text-rose-400'
                          : isGameFinished
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {activeTab === 'play' && !isOnlineMatch && isBotThinking
                        ? '...'
                        : kingInCheckSquare
                        ? t.status.check
                        : isOnlineMatch && !isGameFinished
                        ? statusText
                        : ''}
                    </span>
                  )}

                  {(userArrows.length > 0 || highlights.length > 0) && (
                    <button
                      type="button"
                      onClick={() => {
                        setUserArrows([]);
                        setHighlights([]);
                      }}
                      title={t.controls.clearArrows}
                      className="p-1.5 rounded-lg text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
                    >
                      <Eraser className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {!isEditorMode && !isOnlineMatch && (
                    <button
                      type="button"
                      onClick={handleOpenCurrentInEditor}
                      title={t.controls.editCurrentPos}
                      className="lg:hidden p-1.5 rounded-lg text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setOrientation((o) => (o === 'w' ? 'b' : 'w'))}
                    title={t.controls.flipBoard}
                    className="p-1.5 rounded-lg text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Mobile Bottom Dock */}
              <MobileBottomDock
                activeTab={activeTab}
                t={t}
                isOnlineMatch={isOnlineMatch}
                onLeaveOnlineMatch={() => {
                  if (isGameFinished) setActiveOnlineGame(null);
                  setActiveTab('online');
                }}
                moveHistory={moveHistory}
                activePly={activePly}
                isGameFinished={isGameFinished}
                onStepToPly={setActivePly}
                onNewGame={() => startFreshLocalGame(STANDARD_START_FEN, playerColor, false)}
                onUndoMove={handleUndoMove}
                onResignOrFinishGame={handleResignOrFinishGame}
                onLaunchPostGameReview={handleLaunchPostGameReview}
                onSelectTab={setActiveTab}
                isAnalyzing={isAnalyzing}
                gameReview={activeGameReview}
                showBestMoveArrow={showBestMoveArrow}
                onToggleBestMoveArrow={() => setShowBestMoveArrow((v) => !v)}
                editorTool={editorTool}
                onChangeEditorTool={setEditorTool}
                editorTurn={editorTurn}
                onChangeEditorTurn={setEditorTurn}
                editorCastling={editorCastling}
                onChangeEditorCastling={setEditorCastling}
                editorFen={editorFen}
                isEditorFenPlayable={isEditorFenPlayable}
                onApplyPreset={handleApplyPreset}
                onApplyCustomFen={applyEditorFenString}
                onStartFromEditorPosition={handleStartFromEditorPosition}
                onPlayOnlineFromEditorPosition={handlePlayOnlineFromEditorPosition}
                onAnalyzeFromEditorPosition={handleAnalyzeFromEditorPosition}
              />

              {/* Desktop Footer Micro-tip */}
              <div className="hidden lg:flex items-center justify-center gap-1.5 text-[11px] text-zinc-400 dark:text-zinc-500 px-2 text-center">
                <Info className="w-3 h-3 shrink-0" />
                <span>{isEditorMode ? t.hints.editorTip : t.hints.arrowTip}</span>
              </div>
            </div>
          </main>

          {/* Desktop Right Panel */}
          <RightPanel
            activeTab={activeTab}
            onSelectTab={(tab) => {
              if (tab === 'bots' && isOnlineMatch && isGameFinished) {
                setActiveOnlineGame(null);
              }
              setActiveTab(tab);
            }}
            language={language}
            t={t}
            isOnlineMatch={isOnlineMatch}
            onlineOpponentName={onlineOpponentName}
            onLeaveOnlineMatch={() => {
              if (isGameFinished) setActiveOnlineGame(null);
              setActiveTab('online');
            }}
            selectedBot={selectedBot}
            onSelectBot={(id) => {
              setActiveOnlineGame(null);
              setSelectedBotId(id);
            }}
            playerColor={playerColor}
            onChangePlayerColor={(col) =>
              startFreshLocalGame(
                isCustomStartPosition ? startFen : STANDARD_START_FEN,
                col,
                isCustomStartPosition
              )
            }
            moveHistory={moveHistory}
            activePly={activePly}
            isGameFinished={isGameFinished}
            onStepToPly={setActivePly}
            onNewGame={() => startFreshLocalGame(STANDARD_START_FEN, playerColor, false)}
            onResignOrFinishGame={handleResignOrFinishGame}
            onLaunchPostGameReview={handleLaunchPostGameReview}
            onUndoMove={handleUndoMove}
            onFlipBoard={() => setOrientation((o) => (o === 'w' ? 'b' : 'w'))}
            onOpenCurrentInEditor={handleOpenCurrentInEditor}
            currentFen={viewedFen}
            isAnalyzing={isAnalyzing}
            analysisProgress={analysisProgress}
            liveEval={instantCachedEval}
            gameReview={activeGameReview}
            showEvalBar={showEvalBar}
            onToggleEvalBar={() => setShowEvalBar((v) => !v)}
            showBestMoveArrow={showBestMoveArrow}
            onToggleBestMoveArrow={() => setShowBestMoveArrow((v) => !v)}
            editorTool={editorTool}
            onChangeEditorTool={setEditorTool}
            editorTurn={editorTurn}
            onChangeEditorTurn={setEditorTurn}
            editorCastling={editorCastling}
            onChangeEditorCastling={setEditorCastling}
            editorFen={editorFen}
            isEditorFenPlayable={isEditorFenPlayable}
            onApplyPreset={handleApplyPreset}
            onApplyCustomFen={applyEditorFenString}
            onStartFromEditorPosition={handleStartFromEditorPosition}
            onPlayOnlineFromEditorPosition={handlePlayOnlineFromEditorPosition}
            onAnalyzeFromEditorPosition={handleAnalyzeFromEditorPosition}
            selectedModeId={selectedModeId}
            onSelectMode={setSelectedModeId}
          />
        </div>
      )}

      {/* Mobile Fixed Bottom Navigation */}
      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        t={t}
        onlineCount={onlineUsers.length}
        hasIncomingChallenge={Boolean(incomingChallenge)}
      />
    </div>
  );
};
