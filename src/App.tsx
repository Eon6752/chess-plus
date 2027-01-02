import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { ArrowLeftRight, Coins, Compass, Download, Eraser, Flame, HelpCircle, Info, RefreshCw, SlidersHorizontal, WifiOff, X } from 'lucide-react';
import { BoardVfxEvent } from './components/BoardVfxOverlay';
import { ChessBoard } from './components/ChessBoard';
import { SpellBar, SpellCutInOverlay } from './components/SpellHud';
import { PieceSvg, PieceThemeContext } from './components/ChessPieces';
import { EvalBar } from './components/EvalBar';
import { HomeDashboard } from './components/HomeDashboard';
import { LearnPanel, LearnSessionState } from './components/LearnPanel';
import { LeftSidebar, MobileBottomNav } from './components/LeftSidebar';
import { MobileBottomDock, MobileTopRibbon } from './components/MobileWorkspaceControls';
import { ModeRulesModal } from './components/ModeRulesModal';
import { IncomingChallengeToast, OnlineLobby } from './components/OnlineLobby';
import {
  OpeningExplorerPanel,
  TrainerMode,
  TrainerSessionState,
} from './components/OpeningExplorerPanel';
import { PersonalizationHub } from './components/PersonalizationHub';
import { RightPanel } from './components/RightPanel';
import {
  AVATAR_CATALOG,
  avatarToItemId,
  DEFAULT_AVATAR_ID,
  isPremiumAvatar,
} from './constants/avatars';
import { BOT_PROFILES, GAME_MODES } from './constants/catalog';
import {
  CHESS_PUZZLES,
  ChessLesson,
  ChessPuzzle,
} from './constants/learnCatalog';
import { OpeningBranch, OpeningFamily } from './constants/openings';
import {
  BOARD_THEMES,
  boardThemeToItemId,
  isPremiumBoardTheme,
} from './constants/boardThemes';
import {
  DEFAULT_PIECE_THEME_ID,
  isValidPieceThemeId,
  PieceThemeId,
} from './constants/pieceThemes';
import { translations } from './i18n/translations';
import {
  AvatarId,
  BoardArrow,
  BoardPiece,
  BoardThemeId,
  ChallengeRow,
  ColorPreference,
  EditorTool,
  GameModeId,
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
import { CoachFeedback, evaluateMoveWithCoach } from './utils/coachEngine';
import {
  ExplorerPositionData,
  ExplorerSource,
  fetchLichessCloudEval,
  fetchOpeningExplorer,
} from './utils/openingExplorer';
import { loadVerifiedPuzzles } from './utils/puzzleLoader';
import { usePwaStatus } from './utils/pwaManager';
import { runStockfishGameReview, StockfishEngine } from './utils/stockfishClient';
import {
  acceptChallengeAndCreateGame,
  awardBotWinChessiks,
  createInviteRoom,
  fetchOnlineGameById,
  fetchUnlockedItems,
  fetchUserProfile,
  joinInviteRoomByCode,
  persistOnlineMove,
  purchasePersonalizationItem,
  resignOnlineGame,
  sendChallenge,
  signOutAccount,
  supabase,
  updateChallengeStatus,
  updateUserAvatar,
} from './utils/supabaseClient';
import {
  buildPseudoFenFromPieces,
  createInitialSpellState,
  executeSpellBoardMove,
  findKingSquare,
  generateSpellLegalMoves,
  getEdgeForSquare,
  isSpellKingAttacked,
  pickSpellBotMove,
  SPELL_CATALOG,
  SpellChessState,
  SpellCutInEvent,
  SpellId,
} from './utils/spellEngine';
import {
  checkKingOfTheHillWinner,
  checkMissingKingWinner,
  computeCrazyhousePockets,
  computeFogVisibleSquares,
  countChecksDelivered,
  DroppableRole,
  executeCrazyhouseDrop,
  executeFogMove,
  generateChess960Fen,
  generateFogLegalMoves,
  getLegalCrazyhouseDropSquares,
  parsePseudoFen,
  pickCrazyhouseBotMove,
  pickFogBotMove,
  pickVariantBotMove,
  POCKET_PIECE_ORDER,
} from './utils/variantEngine';
import type { WorkerRequest, WorkerResponse } from './workers/analysis.worker';

const STOCKFISH_BOT_CONFIG: Record<
  string,
  { skillLevel: number; contempt: number; depth?: number; movetimeMs?: number }
> = {
  'stockfish-gm': { skillLevel: 20, contempt: 24, movetimeMs: 850 },
  'stockfish-master': { skillLevel: 14, contempt: 15, depth: 10 },
  'queen-boss': { skillLevel: 7, contempt: 22, depth: 7 },
  'stockfish-club': { skillLevel: 6, contempt: 10, depth: 6 },
};

function extractBossSideQueenStartSquares(
  baseFen: string,
  botId: string,
  humanColor: PieceColor
): string[] {
  if (botId !== 'queen-boss') return [];
  const botColor: PieceColor = humanColor === 'w' ? 'b' : 'w';
  const pieces = parsePseudoFen(baseFen).pieces;
  const squares: string[] = [];
  for (const [sq, p] of Object.entries(pieces)) {
    if (p.color === botColor && p.type === 'r') {
      squares.push(sq);
    }
  }
  return squares;
}

function serializePiecesToFenPlacement(pieces: Record<string, BoardPiece>): string {
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const rankStrings: string[] = [];
  for (let rank = 8; rank >= 1; rank--) {
    let empty = 0;
    let row = '';
    for (const file of files) {
      const p = pieces[`${file}${rank}`];
      if (!p) {
        empty++;
      } else {
        if (empty > 0) {
          row += String(empty);
          empty = 0;
        }
        row += p.color === 'w' ? p.type.toUpperCase() : p.type.toLowerCase();
      }
    }
    if (empty > 0) row += String(empty);
    rankStrings.push(row);
  }
  return rankStrings.join('/');
}

function revertBossSideQueensAtPly20(
  fen: string,
  moves: SerializedMove[],
  startSquares: string[],
  botColor: PieceColor
): { fen: string; revertedCount: number } {
  if (moves.length !== 20 || startSquares.length === 0) {
    return { fen, revertedCount: 0 };
  }

  const tracked: (string | null)[] = [...startSquares];
  for (const m of moves) {
    for (let i = 0; i < tracked.length; i++) {
      if (tracked[i] === m.to) {
        tracked[i] = null;
      }
    }
    for (let i = 0; i < tracked.length; i++) {
      if (tracked[i] === m.from) {
        tracked[i] = m.to;
      }
    }
  }

  const parsed = parsePseudoFen(fen);
  const nextPieces = { ...parsed.pieces };
  let revertedCount = 0;

  for (const sq of tracked) {
    if (!sq) continue;
    const piece = nextPieces[sq];
    if (piece && piece.color === botColor && piece.type === 'q') {
      nextPieces[sq] = { color: botColor, type: 'r' };
      revertedCount++;
    }
  }

  if (revertedCount === 0) {
    return { fen, revertedCount: 0 };
  }

  const parts = fen.split(' ');
  parts[0] = serializePiecesToFenPlacement(nextPieces);
  return { fen: parts.join(' '), revertedCount };
}

function applyBotHandicapToFen(
  baseFen: string,
  botId: string,
  humanColor: PieceColor
): string {
  if (botId !== 'queen-boss') return baseFen;
  const parts = baseFen.split(' ');
  const ranks = parts[0].split('/');
  let castling = parts[2] || '-';

  if (humanColor === 'w') {
    // Bot plays Black -> replace Black's rooks on rank 8 with Queens
    ranks[0] = ranks[0].replace(/r/g, 'q');
    castling = castling.replace(/[kq]/g, '') || '-';
  } else {
    // Bot plays White -> replace White's rooks on rank 1 with Queens
    ranks[7] = ranks[7].replace(/R/g, 'Q');
    castling = castling.replace(/[KQ]/g, '') || '-';
  }

  parts[0] = ranks.join('/');
  parts[2] = castling;
  return parts.join(' ');
}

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

function replayMovesForMode(
  initialFen: string,
  moves: SerializedMove[],
  mode: GameModeId
): { fens: string[]; validMoves: SerializedMove[] } {
  const fens = [initialFen];
  const validMoves: SerializedMove[] = [];

  if (mode === 'fog-of-war') {
    let curFen = initialFen;
    for (const m of moves) {
      const res = executeFogMove(curFen, m.from, m.to, m.promotion);
      if (!res) break;
      curFen = res.nextFen;
      fens.push(curFen);
      validMoves.push({
        from: res.move.from,
        to: res.move.to,
        promotion: res.move.promotion,
        san: res.move.san,
        captured: res.move.captured,
      });
    }
    return { fens, validMoves };
  }

  let curFen = initialFen;
  for (const m of moves) {
    if (mode === 'crazyhouse' && m.dropPiece) {
      const res = executeCrazyhouseDrop(curFen, m.dropPiece, m.to);
      if (!res) break;
      curFen = res.nextFen;
      fens.push(curFen);
      validMoves.push({
        from: 'pocket',
        to: m.to,
        dropPiece: m.dropPiece,
        san: res.san,
      });
      continue;
    }
    try {
      const g = new Chess(curFen);
      const res = g.move({
        from: m.from,
        to: m.to,
        promotion: m.promotion || 'q',
      });
      if (!res) break;
      curFen = g.fen();
      fens.push(curFen);
      validMoves.push({
        from: res.from,
        to: res.to,
        promotion: res.promotion,
        san: res.san,
        captured: res.captured,
        flags: res.flags,
      });
    } catch {
      break;
    }
  }
  return { fens, validMoves };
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
    return saved && saved in BOARD_THEMES ? saved : 'slate';
  });

  const [pieceTheme, setPieceTheme] = useState<PieceThemeId>(() => {
    const saved = localStorage.getItem('chessplus_piece_theme');
    return isValidPieceThemeId(saved) ? saved : DEFAULT_PIECE_THEME_ID;
  });

  const [avatarId, setAvatarId] = useState<AvatarId>(() => {
    const saved = localStorage.getItem('chessplus_avatar_id') as AvatarId;
    return AVATAR_CATALOG.some((a) => a.id === saved) ? saved : DEFAULT_AVATAR_ID;
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    return localStorage.getItem('chessplus_sound') !== 'off';
  });

  const [editVfxEnabled, setEditVfxEnabled] = useState<boolean>(() => {
    return localStorage.getItem('chessplus_edit_vfx') !== 'off';
  });

  const [vfxEvent, setVfxEvent] = useState<BoardVfxEvent | null>(null);
  const lastVfxSignatureRef = useRef<string>('');
  const [spellState, setSpellState] = useState<SpellChessState>(() => createInitialSpellState());
  const spellStateRef = useRef<SpellChessState>(spellState);
  spellStateRef.current = spellState;
  const [activeSpellId, setActiveSpellId] = useState<SpellId | null>(null);
  const [teleportFirstSquare, setTeleportFirstSquare] = useState<string | null>(null);
  const [spellCutIn, setSpellCutIn] = useState<SpellCutInEvent | null>(null);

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
  const [selectedModeId, setSelectedModeId] = useState<GameModeId>('standard');
  const [rulesModalModeId, setRulesModalModeId] = useState<GameModeId | null>(null);
  const [chessiksToast, setChessiksToast] = useState<{
    amount: number;
    botName: string;
    newBalance?: number;
    isGuestPrompt?: boolean;
    unlockedAvatarName?: string;
  } | null>(null);
  const awardedMatchKeyRef = useRef<string | null>(null);
  const bossSideQueenStartSquaresRef = useRef<string[]>([]);

  const [showEvalBar, setShowEvalBar] = useState<boolean>(true);
  const [showBestMoveArrow, setShowBestMoveArrow] = useState<boolean>(true);
  const [analysisMode, setAnalysisMode] = useState<'live' | 'review'>('live');
  const [isLiveEvaluating, setIsLiveEvaluating] = useState<boolean>(false);
  const [constructorMode, setConstructorMode] = useState<'bot' | 'coach' | 'friend'>('bot');
  const [coachElo, setCoachElo] = useState<number>(1500);
  const [autoFlipLocal2P, setAutoFlipLocal2P] = useState<boolean>(true);
  const [local2PShowEval, setLocal2PShowEval] = useState<boolean>(false);
  const [queuedPremove, setQueuedPremove] = useState<{ from: string; to: string } | null>(null);
  const [selectedDropPiece, setSelectedDropPiece] = useState<DroppableRole | null>(null);
  const [openingSubMode, setOpeningSubMode] = useState<'explorer' | 'trainer'>('explorer');
  const [explorerSource, setExplorerSource] = useState<ExplorerSource>('masters');
  const [explorerData, setExplorerData] = useState<ExplorerPositionData | null>(null);
  const [explorerLoading, setExplorerLoading] = useState<boolean>(false);
  const [explorerShowEngine, setExplorerShowEngine] = useState<boolean>(false);
  const [trainerSession, setTrainerSession] = useState<TrainerSessionState | null>(null);
  const [masteredBranchIds, setMasteredBranchIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('chessplus_mastered_openings');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [learnSubMode, setLearnSubMode] = useState<'puzzles' | 'lessons'>('puzzles');
  const [verifiedPuzzles, setVerifiedPuzzles] = useState<ChessPuzzle[]>([]);
  const pwa = usePwaStatus();
  const [installBannerDismissed, setInstallBannerDismissed] = useState<boolean>(false);
  const [learnSession, setLearnSession] = useState<LearnSessionState | null>(null);
  const [coachEnabled, setCoachEnabled] = useState<boolean>(false);
  const [coachFeedback, setCoachFeedback] = useState<CoachFeedback | null>(null);
  const [coachThinking, setCoachThinking] = useState<boolean>(false);
  const [showCoachArrow, setShowCoachArrow] = useState<boolean>(false);
  const coachReqIdRef = useRef<number>(0);
  const [solvedLearnIds, setSolvedLearnIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('chessplus_solved_learn');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // ================= AUTH & ONLINE MULTIPLAYER STATE =================
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [unlockedItems, setUnlockedItems] = useState<string[]>([]);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [onlineUsers, setOnlineUsers] = useState<OnlinePresenceUser[]>([]);
  const [incomingChallenge, setIncomingChallenge] = useState<ChallengeRow | null>(null);
  const [outgoingChallenge, setOutgoingChallenge] = useState<ChallengeRow | null>(null);
  const [waitingRoom, setWaitingRoom] = useState<OnlineGameRow | null>(null);
  const [activeOnlineGame, setActiveOnlineGame] = useState<OnlineGameRow | null>(null);
  const [lobbyColorPref, setLobbyColorPref] = useState<ColorPreference>('random');
  const [lobbyModeId, setLobbyModeId] = useState<GameModeId>('standard');
  const [customLobbyFen, setCustomLobbyFen] = useState<string>(STANDARD_START_FEN);

  const lobbyChannelRef = useRef<RealtimeChannel | null>(null);
  const gameChannelRef = useRef<RealtimeChannel | null>(null);
  const appliedOnlinePlyRef = useRef<number>(0);

  // ================= UNIFIED GAME STATE (Standard + Custom Variants) =================
  const [startFen, setStartFen] = useState<string>(STANDARD_START_FEN);
  const [isCustomStartPosition, setIsCustomStartPosition] = useState<boolean>(false);
  const [fensByPly, setFensByPly] = useState<string[]>([STANDARD_START_FEN]);
  const [serializedMoves, setSerializedMoves] = useState<SerializedMove[]>([]);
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
  const effectiveModeId: GameModeId = activeOnlineGame
    ? activeOnlineGame.mode_id || 'standard'
    : selectedModeId;

  const activeModeDef = useMemo(
    () => GAME_MODES.find((m) => m.id === effectiveModeId) || GAME_MODES[0],
    [effectiveModeId]
  );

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

  // Restore Supabase Auth session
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
        setUnlockedItems([]);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Load unlocked personalization items & sync avatar for signed-in user
  useEffect(() => {
    if (!profile?.id) {
      setUnlockedItems([]);
      if (!authLoading && isPremiumBoardTheme(boardTheme)) {
        setBoardTheme('slate');
      }
      if (!authLoading && isPremiumAvatar(avatarId)) {
        setAvatarId(DEFAULT_AVATAR_ID);
      }
      return;
    }
    if (profile.avatar_id && AVATAR_CATALOG.some((a) => a.id === profile.avatar_id)) {
      setAvatarId(profile.avatar_id);
      localStorage.setItem('chessplus_avatar_id', profile.avatar_id);
    }
    let cancelled = false;
    fetchUnlockedItems(profile.id).then((items) => {
      if (cancelled) return;
      setUnlockedItems(items);
      if (
        isPremiumBoardTheme(boardTheme) &&
        !items.includes(boardThemeToItemId(boardTheme))
      ) {
        setBoardTheme('slate');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [profile?.id, profile?.avatar_id, authLoading]);

  const handleSelectAvatar = useCallback(
    (id: AvatarId) => {
      setAvatarId(id);
      localStorage.setItem('chessplus_avatar_id', id);
      if (profile?.id) {
        setProfile((prev) => (prev ? { ...prev, avatar_id: id } : prev));
        updateUserAvatar(profile.id, id);
      }
    },
    [profile?.id]
  );

  const handlePurchaseBoardTheme = useCallback(async (id: BoardThemeId) => {
    const itemId = boardThemeToItemId(id);
    const res = await purchasePersonalizationItem(itemId);
    setProfile((prev) =>
      prev ? { ...prev, chessiks: res.newBalance } : prev
    );
    setUnlockedItems((prev) =>
      prev.includes(res.itemId) ? prev : [...prev, res.itemId]
    );
    setBoardTheme(id);
  }, []);

  const handlePurchaseAvatar = useCallback(
    async (id: AvatarId) => {
      const itemId = avatarToItemId(id);
      const res = await purchasePersonalizationItem(itemId);
      setProfile((prev) =>
        prev ? { ...prev, chessiks: res.newBalance, avatar_id: id } : prev
      );
      setUnlockedItems((prev) =>
        prev.includes(res.itemId) ? prev : [...prev, res.itemId]
      );
      setAvatarId(id);
      localStorage.setItem('chessplus_avatar_id', id);
      if (profile?.id) {
        updateUserAvatar(profile.id, id);
      }
    },
    [profile?.id]
  );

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
        setActivePly((p) => Math.min(serializedMoves.length, p + 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, serializedMoves.length]);

  const playSoundForEvent = useCallback(
    (opts: { isOver: boolean; isCheck: boolean; isCastle: boolean; isCapture: boolean }) => {
      if (opts.isOver) soundEngine.play('gameOver');
      else if (opts.isCheck) soundEngine.play('check');
      else if (opts.isCastle) soundEngine.play('castle');
      else if (opts.isCapture) soundEngine.play('capture');
      else soundEngine.play('move');
    },
    []
  );

  // Enter an active online game onto the chessboard (respecting its custom mode_id!)
  const enterOnlineMatch = useCallback(
    (onlineGame: OnlineGameRow, currentProfile: UserProfile) => {
      const myCol: PieceColor = onlineGame.white_id === currentProfile.id ? 'w' : 'b';
      const mode: GameModeId = onlineGame.mode_id || 'standard';
      const rawMoves = Array.isArray(onlineGame.moves_json) ? onlineGame.moves_json : [];
      const { fens, validMoves } = replayMovesForMode(onlineGame.start_fen, rawMoves, mode);

      appliedOnlinePlyRef.current = validMoves.length;
      setStartFen(onlineGame.start_fen);
      setIsCustomStartPosition(
        mode !== 'chess960' && onlineGame.start_fen !== STANDARD_START_FEN
      );
      setSerializedMoves(validMoves);
      setFensByPly(fens);
      setActivePly(validMoves.length);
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
            avatarId: profile.avatar_id,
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
  }, [profile?.id, profile?.username, profile?.elo, profile?.avatar_id, profile?.is_guest, enterOnlineMatch]);

  useEffect(() => {
    if (!profile || !lobbyChannelRef.current) return;
    const isPlayingNow = activeOnlineGame?.status === 'active';
    lobbyChannelRef.current
      .track({
        userId: profile.id,
        username: profile.username,
        elo: profile.elo,
        avatarId: profile.avatar_id,
        isGuest: profile.is_guest,
        status: isPlayingNow ? 'playing' : 'available',
        joinedAt: Date.now(),
      } satisfies OnlinePresenceUser)
      .catch(() => {});
  }, [activeOnlineGame?.status, profile]);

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

  // Active Online Game Real-Time Move & Resign Sync (Supports Fog of War & all custom modes!)
  useEffect(() => {
    if (!activeOnlineGame || !profile) return;
    const gameId = activeOnlineGame.id;
    const mode: GameModeId = activeOnlineGame.mode_id || 'standard';

    const applyIncomingMovesState = (
      movesList: SerializedMove[],
      nextStatus: OnlineGameRow['status'],
      winReason: string | null,
      winnerColor: OnlineGameRow['winner_color'],
      resultText: string | null
    ) => {
      if (movesList.length > appliedOnlinePlyRef.current) {
        const { fens, validMoves } = replayMovesForMode(
          activeOnlineGame.start_fen,
          movesList,
          mode
        );
        appliedOnlinePlyRef.current = validMoves.length;
        setSerializedMoves(validMoves);
        setFensByPly(fens);
        setActivePly(validMoves.length);

        const lastM = validMoves[validMoves.length - 1];
        const latestFen = fens[fens.length - 1];
        const isFinishedNow = nextStatus === 'finished';

        playSoundForEvent({
          isOver: isFinishedNow,
          isCheck: mode !== 'fog-of-war' && Boolean(lastM?.san.includes('+')),
          isCastle: Boolean(lastM?.san.startsWith('O-O')),
          isCapture: Boolean(lastM?.captured),
        });

        if (
          isFinishedNow ||
          (mode === 'fog-of-war' &&
            checkMissingKingWinner(parsePseudoFen(latestFen).pieces) !== null)
        ) {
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
  }, [
    activeOnlineGame?.id,
    activeOnlineGame?.start_fen,
    activeOnlineGame?.mode_id,
    profile?.id,
    playSoundForEvent,
  ]);

  const rawSanList = useMemo(() => serializedMoves.map((m) => m.san), [serializedMoves]);
  const gameSignature = useMemo(
    () => `${effectiveModeId}|${startFen}|${rawSanList.join(',')}`,
    [effectiveModeId, startFen, rawSanList]
  );

  const isAtLatestPly = activePly === serializedMoves.length;
  const latestFen = fensByPly[fensByPly.length - 1] || STANDARD_START_FEN;
  const viewedFen = fensByPly[activePly] || latestFen;

  const viewedLastMove = useMemo(() => {
    if (activePly <= 0 || !serializedMoves[activePly - 1]) return null;
    const m = serializedMoves[activePly - 1];
    return { from: m.from, to: m.to, key: activePly };
  }, [activePly, serializedMoves]);

  const playPieces = useMemo(() => {
    return parsePseudoFen(viewedFen).pieces;
  }, [viewedFen]);

  // Checks delivered counter for Three-Check mode
  const checksDelivered = useMemo(
    () => countChecksDelivered(serializedMoves.slice(0, activePly)),
    [serializedMoves, activePly]
  );
  const totalChecksDelivered = useMemo(
    () => countChecksDelivered(serializedMoves),
    [serializedMoves]
  );

  // Evaluate Variant Victory & Legal Moves
  const {
    legalTargetsByFrom,
    kingInCheckSquare,
    statusText,
    isGameFinished,
    winnerColor,
  } = useMemo(() => {
    const latestPieces = parsePseudoFen(latestFen).pieces;

    // ================= MODE 0: SPELL CHESS (Магические шахматы — 7 Spells + Capture King!) =================
    if (effectiveModeId === 'spell-chess') {
      const hasWhiteKing =
        Boolean(findKingSquare(latestPieces, 'w')) || Boolean(spellState.kingPocket.w);
      const hasBlackKing =
        Boolean(findKingSquare(latestPieces, 'b')) || Boolean(spellState.kingPocket.b);
      const kingWinnerLatest: PieceColor | null = !hasWhiteKing
        ? 'b'
        : !hasBlackKing
        ? 'w'
        : null;
      const spellMovesLatest =
        kingWinnerLatest === null ? generateSpellLegalMoves(latestFen, spellState) : [];
      const viewedState = parsePseudoFen(viewedFen);
      const canReturnNow = Boolean(
        spellState.kingPocket[viewedState.turn] &&
          !playPieces[spellState.kingPocket[viewedState.turn]!.anchorSquare]
      );
      const finished =
        kingWinnerLatest !== null ||
        (spellMovesLatest.length === 0 && !canReturnNow) ||
        resignedSide !== null;

      const map: Record<
        string,
        { to: string; isCapture: boolean; isPromotion: boolean }[]
      > = {};

      const mustMatchPlayerColor = selectedBot.styleTag !== 'human';
      const allowMakingMove =
        activeTab === 'play' &&
        !finished &&
        isAtLatestPly &&
        (!mustMatchPlayerColor || viewedState.turn === playerColor);

      if (allowMakingMove) {
        const sMoves = generateSpellLegalMoves(viewedFen, spellState);
        for (const m of sMoves) {
          if (!map[m.from]) map[m.from] = [];
          if (!map[m.from].some((ex) => ex.to === m.to)) {
            map[m.from].push({
              to: m.to,
              isCapture: Boolean(m.captured),
              isPromotion: Boolean(m.promotion),
            });
          }
        }
      }

      const inCheckSq =
        !finished && isSpellKingAttacked(viewedFen, viewedState.turn, spellState)
          ? findKingSquare(playPieces, viewedState.turn)
          : null;

      let status: string = viewedState.turn === 'w' ? t.status.whiteToMove : t.status.blackToMove;
      let winner: PieceColor | null = null;
      if (resignedSide) {
        winner = resignedSide === 'w' ? 'b' : 'w';
        status = winner === 'w' ? t.status.resignedWhiteWins : t.status.resignedBlackWins;
      } else if (kingWinnerLatest) {
        winner = kingWinnerLatest;
        status =
          language === 'ru'
            ? winner === 'w'
              ? 'Король захвачен! Победа белых'
              : 'Король захвачен! Победа чёрных'
            : winner === 'w'
            ? 'King captured! White wins'
            : 'King captured! Black wins';
      } else if (inCheckSq) {
        status = `${viewedState.turn === 'w' ? t.status.whiteToMove : t.status.blackToMove} • ${t.status.check}`;
      }

      return {
        legalTargetsByFrom: map,
        kingInCheckSquare: inCheckSq,
        statusText: status,
        isGameFinished: finished,
        winnerColor: winner,
      };
    }

    // ================= MODE 1: FOG OF WAR (Capture the King, no check restriction!) =================
    if (effectiveModeId === 'fog-of-war') {
      const kingWinnerLatest = checkMissingKingWinner(latestPieces);
      const kingWinnerViewed = checkMissingKingWinner(playPieces);
      const fogMovesLatest =
        kingWinnerLatest === null ? generateFogLegalMoves(latestFen) : [];
      const finished =
        kingWinnerLatest !== null ||
        fogMovesLatest.length === 0 ||
        resignedSide !== null ||
        activeOnlineGame?.status === 'finished';

      const viewedState = parsePseudoFen(viewedFen);
      const map: Record<
        string,
        { to: string; isCapture: boolean; isPromotion: boolean }[]
      > = {};

      const mustMatchPlayerColor =
        isOnlineMatch || selectedBot.styleTag !== 'human';
      const allowMakingMove =
        (activeTab === 'play' &&
          !finished &&
          isAtLatestPly &&
          (!mustMatchPlayerColor || viewedState.turn === playerColor)) ||
        (activeTab === 'analysis' && !isOnlineMatch && kingWinnerViewed === null);

      if (allowMakingMove) {
        const fogMoves = generateFogLegalMoves(viewedFen);
        for (const m of fogMoves) {
          if (!map[m.from]) map[m.from] = [];
          if (!map[m.from].some((ex) => ex.to === m.to)) {
            map[m.from].push({
              to: m.to,
              isCapture: Boolean(m.captured),
              isPromotion: Boolean(m.promotion),
            });
          }
        }
      }

      let status: string =
        viewedState.turn === 'w' ? t.status.whiteToMove : t.status.blackToMove;
      if (isOnlineMatch && !finished) {
        status =
          viewedState.turn === playerColor
            ? t.online.yourTurn
            : t.online.opponentTurn;
      }

      if (resignedSide === 'w') status = t.status.resignedBlackWins;
      else if (resignedSide === 'b') status = t.status.resignedWhiteWins;
      else if (kingWinnerViewed === 'w' || (isAtLatestPly && kingWinnerLatest === 'w'))
        status = t.status.kingCapturedWhiteWins;
      else if (kingWinnerViewed === 'b' || (isAtLatestPly && kingWinnerLatest === 'b'))
        status = t.status.kingCapturedBlackWins;
      else if (finished && kingWinnerLatest === null) status = t.status.draw;

      const fogWinner: PieceColor | null =
        resignedSide === 'w'
          ? 'b'
          : resignedSide === 'b'
          ? 'w'
          : kingWinnerLatest;

      return {
        legalTargetsByFrom: map,
        kingInCheckSquare: null, // No check alerts in Fog of War!
        statusText: status,
        isGameFinished: finished,
        winnerColor: fogWinner,
      };
    }

    // ================= MODES 2..5: STANDARD, KING OF THE HILL, THREE-CHECK, CHESS960 =================
    let latestGame: Chess;
    let viewedGame: Chess;
    try {
      latestGame = new Chess(latestFen);
    } catch {
      latestGame = new Chess(STANDARD_START_FEN);
    }
    try {
      viewedGame = new Chess(viewedFen);
    } catch {
      viewedGame = latestGame;
    }

    const hillWinnerLatest =
      effectiveModeId === 'king-of-the-hill'
        ? checkKingOfTheHillWinner(latestPieces)
        : null;
    const hillWinnerViewed =
      effectiveModeId === 'king-of-the-hill'
        ? checkKingOfTheHillWinner(playPieces)
        : null;

    const threeCheckWinnerLatest: PieceColor | null =
      effectiveModeId === 'three-check'
        ? totalChecksDelivered.w >= 3
          ? 'w'
          : totalChecksDelivered.b >= 3
          ? 'b'
          : null
        : null;
    const threeCheckWinnerViewed: PieceColor | null =
      effectiveModeId === 'three-check'
        ? checksDelivered.w >= 3
          ? 'w'
          : checksDelivered.b >= 3
          ? 'b'
          : null
        : null;

    const finished =
      latestGame.isGameOver() ||
      hillWinnerLatest !== null ||
      threeCheckWinnerLatest !== null ||
      resignedSide !== null ||
      activeOnlineGame?.status === 'finished';

    const map: Record<
      string,
      { to: string; isCapture: boolean; isPromotion: boolean }[]
    > = {};
    const mustMatchPlayerColor = isOnlineMatch || selectedBot.styleTag !== 'human';
    const allowMakingMove =
      (activeTab === 'play' &&
        !finished &&
        isAtLatestPly &&
        (!mustMatchPlayerColor || viewedGame.turn() === playerColor)) ||
      (activeTab === 'analysis' && !isOnlineMatch && !viewedGame.isGameOver()) ||
      (activeTab === 'openings' &&
        !isOnlineMatch &&
        !viewedGame.isGameOver() &&
        (openingSubMode === 'explorer' ||
          (trainerSession !== null &&
            !trainerSession.completed &&
            viewedGame.turn() === trainerSession.side))) ||
      (activeTab === 'learn' &&
        !isOnlineMatch &&
        !viewedGame.isGameOver() &&
        learnSession !== null &&
        !learnSession.completed &&
        viewedGame.turn() === learnSession.side);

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
    } else if (hillWinnerViewed === 'w' || (isAtLatestPly && hillWinnerLatest === 'w')) {
      status = t.status.hillWhiteWins;
    } else if (hillWinnerViewed === 'b' || (isAtLatestPly && hillWinnerLatest === 'b')) {
      status = t.status.hillBlackWins;
    } else if (
      threeCheckWinnerViewed === 'w' ||
      (isAtLatestPly && threeCheckWinnerLatest === 'w')
    ) {
      status = t.status.threeChecksWhiteWins;
    } else if (
      threeCheckWinnerViewed === 'b' ||
      (isAtLatestPly && threeCheckWinnerLatest === 'b')
    ) {
      status = t.status.threeChecksBlackWins;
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

    const stdWinner: PieceColor | null =
      resignedSide === 'w'
        ? 'b'
        : resignedSide === 'b'
        ? 'w'
        : hillWinnerLatest
        ? hillWinnerLatest
        : threeCheckWinnerLatest
        ? threeCheckWinnerLatest
        : latestGame.isCheckmate()
        ? latestGame.turn() === 'w'
          ? 'b'
          : 'w'
        : null;

    return {
      legalTargetsByFrom: map,
      kingInCheckSquare: checkSq,
      statusText: status,
      isGameFinished: finished,
      winnerColor: stdWinner,
    };
  }, [
    effectiveModeId,
    latestFen,
    viewedFen,
    playPieces,
    totalChecksDelivered,
    checksDelivered,
    selectedBot,
    playerColor,
    activeTab,
    isAtLatestPly,
    resignedSide,
    isOnlineMatch,
    activeOnlineGame?.status,
    t,
  ]);

  // Fog of War active visibility set (lifts automatically once the game finishes or in Review!)
  const fogViewerColor: PieceColor = useMemo(() => {
    if (isOnlineMatch || selectedBot.styleTag !== 'human') {
      return playerColor;
    }
    return parsePseudoFen(viewedFen).turn;
  }, [isOnlineMatch, selectedBot.styleTag, playerColor, viewedFen]);

  const fogVisibleSquares = useMemo(() => {
    if (
      effectiveModeId !== 'fog-of-war' ||
      activeTab !== 'play' ||
      isGameFinished
    ) {
      return null;
    }
    return computeFogVisibleSquares(viewedFen, fogViewerColor);
  }, [effectiveModeId, activeTab, isGameFinished, viewedFen, fogViewerColor]);

  // Mask opponent's secret moves in the move list while a Fog of War game is still in progress!
  const displayedMoveHistory = useMemo(() => {
    if (effectiveModeId !== 'fog-of-war' || isGameFinished || activeTab === 'analysis') {
      return rawSanList;
    }
    const startTurn = parsePseudoFen(startFen).turn;
    return serializedMoves.map((m, idx) => {
      const moverColor: PieceColor =
        idx % 2 === 0 ? startTurn : startTurn === 'w' ? 'b' : 'w';
      if (moverColor === fogViewerColor) return m.san;
      return m.captured ? `?x${m.to}` : '?';
    });
  }, [
    effectiveModeId,
    isGameFinished,
    activeTab,
    rawSanList,
    startFen,
    serializedMoves,
    fogViewerColor,
  ]);

  const isLocal2PEvalActive =
    activeTab === 'play' &&
    !isOnlineMatch &&
    selectedBot.styleTag === 'human' &&
    local2PShowEval &&
    effectiveModeId !== 'fog-of-war';

  // Auto-flip board after each move in 2-Player Local ("Play with Friend") mode
  useEffect(() => {
    if (
      isOnlineMatch ||
      activeTab !== 'play' ||
      selectedBot.styleTag !== 'human' ||
      !autoFlipLocal2P ||
      isGameFinished
    ) {
      return;
    }
    const turn = parsePseudoFen(viewedFen).turn;
    setOrientation(turn);
  }, [
    isOnlineMatch,
    activeTab,
    selectedBot.styleTag,
    autoFlipLocal2P,
    isGameFinished,
    viewedFen,
  ]);

  const isExplorerEngineActive =
    activeTab === 'openings' && openingSubMode === 'explorer' && explorerShowEngine;

  // Analysis Tab, Local 2P Optional Eval & Opening Explorer Engine: Live Stockfish Evaluation OR Full Post-Game Review
  useEffect(() => {
    if (activeTab !== 'analysis' && !isLocal2PEvalActive && !isExplorerEngineActive) return;
    const sfReview = sfReviewRef.current;
    const fallbackWorker = workerRef.current;

    if (activeTab === 'analysis' && analysisMode === 'review' && serializedMoves.length > 0) {
      setIsLiveEvaluating(false);
      if (cachedGameReview && cachedGameReview.signature === gameSignature) {
        setIsAnalyzing(false);
        return;
      }

      const reqId = ++workerReqIdRef.current;
      setIsAnalyzing(true);
      setAnalysisProgress({ completed: 0, total: serializedMoves.length });

      const rawMoves = serializedMoves.map((m) => ({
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
      }
      return;
    }

    // LIVE THEORY MODE: Evaluate current viewedFen asynchronously without blocking the board
    setIsAnalyzing(false);
    if (singleFenCache[viewedFen]) {
      setIsLiveEvaluating(false);
      return;
    }

    const reqId = ++workerReqIdRef.current;
    setIsLiveEvaluating(true);

    const runLocalFallback = () => {
      if (workerReqIdRef.current !== reqId) return;
      if (sfReview) {
        sfReview
          .evaluatePosition(viewedFen, 14, 3)
          .then((res) => {
            if (workerReqIdRef.current === reqId) {
              setSingleFenCache((prev) => ({
                ...prev,
                [viewedFen]: {
                  evalWhiteCp: res.evalWhiteCp,
                  mateIn: res.mateIn,
                  bestMoveSan: res.bestMoveSan,
                  bestMoveFrom: res.bestMoveFrom,
                  bestMoveTo: res.bestMoveTo,
                  topLines: res.topLines,
                },
              }));
              setIsLiveEvaluating(false);
            }
          })
          .catch(() => {
            if (workerReqIdRef.current === reqId) {
              setIsLiveEvaluating(false);
            }
          });
      } else {
        setIsLiveEvaluating(false);
      }
    };

    if (isExplorerEngineActive || (activeTab === 'analysis' && analysisMode === 'live')) {
      fetchLichessCloudEval(viewedFen)
        .then((cloud) => {
          if (workerReqIdRef.current !== reqId) return;
          if (cloud) {
            setSingleFenCache((prev) => ({
              ...prev,
              [viewedFen]: {
                evalWhiteCp: cloud.evalWhiteCp,
                mateIn: cloud.mateIn,
                bestMoveSan: cloud.bestMoveSan,
                bestMoveFrom: cloud.bestMoveFrom,
                bestMoveTo: cloud.bestMoveTo,
                topLines: cloud.topLines,
              },
            }));
            setIsLiveEvaluating(false);
          } else {
            runLocalFallback();
          }
        })
        .catch(() => {
          runLocalFallback();
        });
    } else {
      runLocalFallback();
    }
  }, [
    activeTab,
    isLocal2PEvalActive,
    isExplorerEngineActive,
    analysisMode,
    gameSignature,
    startFen,
    viewedFen,
    serializedMoves,
    cachedGameReview,
    singleFenCache,
  ]);

  const activeGameReview =
    cachedGameReview && cachedGameReview.signature === gameSignature
      ? cachedGameReview
      : null;

  const instantCachedEval: LiveEvalResult = useMemo(() => {
    if (activeTab !== 'analysis' && !isLocal2PEvalActive && !isExplorerEngineActive) return EMPTY_EVAL;
    if (
      activeTab === 'analysis' &&
      analysisMode === 'review' &&
      activeGameReview &&
      activeGameReview.plyEvals[activePly]
    ) {
      return activeGameReview.plyEvals[activePly];
    }
    if (singleFenCache[viewedFen]) {
      return singleFenCache[viewedFen];
    }
    if (activeTab === 'analysis' && activeGameReview && activeGameReview.plyEvals[activePly]) {
      return activeGameReview.plyEvals[activePly];
    }
    return EMPTY_EVAL;
  }, [
    activeTab,
    isLocal2PEvalActive,
    isExplorerEngineActive,
    analysisMode,
    activeGameReview,
    activePly,
    singleFenCache,
    viewedFen,
  ]);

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
      activeTab === 'learn' &&
      learnSession &&
      learnSession.showHintArrow &&
      !learnSession.completed
    ) {
      const expectedSan = learnSession.solution[learnSession.currentPly];
      if (expectedSan) {
        try {
          const g = new Chess(viewedFen);
          const m = g.move(expectedSan);
          if (m) {
            return [{ from: m.from, to: m.to, color: 'engine' as const }, ...userArrows];
          }
        } catch {
          // ignore
        }
      }
    }
    if (
      activeTab === 'openings' &&
      openingSubMode === 'trainer' &&
      trainerSession &&
      (trainerSession.mode === 'study' || trainerSession.showHintArrow) &&
      !trainerSession.completed &&
      parsePseudoFen(viewedFen).turn === trainerSession.side
    ) {
      const expectedSan = trainerSession.targetMoves[trainerSession.currentPly];
      if (expectedSan) {
        try {
          const g = new Chess(viewedFen);
          const m = g.move(expectedSan);
          if (m) {
            return [{ from: m.from, to: m.to, color: 'engine' as const }, ...userArrows];
          }
        } catch {
          // ignore
        }
      }
    }
    if (
      activeTab === 'play' &&
      coachEnabled &&
      showCoachArrow &&
      coachFeedback?.bestMoveFrom &&
      coachFeedback?.bestMoveTo
    ) {
      return [
        {
          from: coachFeedback.bestMoveFrom,
          to: coachFeedback.bestMoveTo,
          color: 'engine' as const,
        },
        ...userArrows,
      ];
    }
    if (
      isExplorerEngineActive &&
      instantCachedEval.bestMoveFrom &&
      instantCachedEval.bestMoveTo
    ) {
      return [
        {
          from: instantCachedEval.bestMoveFrom,
          to: instantCachedEval.bestMoveTo,
          color: 'engine' as const,
        },
        ...userArrows,
      ];
    }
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
  }, [
    activeTab,
    learnSession,
    coachEnabled,
    showCoachArrow,
    coachFeedback,
    openingSubMode,
    trainerSession,
    isExplorerEngineActive,
    viewedFen,
    isAnalyzing,
    showBestMoveArrow,
    instantCachedEval,
    userArrows,
  ]);

  // Unified Commit Move Helper (works for Spell Chess, Fog of War AND Standard/KOTH/3-Check/960, Local & Online!)
  const commitExecutedMove = useCallback(
    (from: string, to: string, promotion?: PieceRole): boolean => {
      if (effectiveModeId === 'spell-chess') {
        const res = executeSpellBoardMove(latestFen, from, to, spellStateRef.current, promotion);
        if (!res) return false;

        const nextSerialized: SerializedMove = {
          from,
          to,
          promotion,
          san: res.san,
          captured: res.captured,
        };
        const updatedMoves = [...serializedMoves, nextSerialized];
        const updatedFens = [...fensByPly, res.nextFen];
        const over = res.winner !== null;

        spellStateRef.current = res.nextSpellState;
        setSpellState(res.nextSpellState);
        setActiveSpellId(null);
        setTeleportFirstSquare(null);
        setSerializedMoves(updatedMoves);
        setFensByPly(updatedFens);
        setActivePly(updatedMoves.length);
        if (over) setPostGameModalDismissed(false);

        if (res.explodedSquares.length > 0) {
          setVfxEvent({
            id: Date.now() + Math.floor(Math.random() * 1000),
            kind: 'queen-capture',
            square: res.explodedSquares[0],
          });
        }

        if (res.revealedPeterKing) {
          const cutId = Date.now() + Math.floor(Math.random() * 1000);
          setSpellCutIn({
            id: cutId,
            spellId: 'peter-gambit',
            caster: parsePseudoFen(latestFen).turn,
            title: { ru: 'КОРОЛЬ РАСКРЫЛ СЕБЯ!', en: 'KING REVEALED!' },
            subtitle: {
              ru: 'Потайной король сделал королевский ход и сбросил маскировку!',
              en: 'The hidden King made a King move and broke disguise!',
            },
          });
          window.setTimeout(() => setSpellCutIn((c) => (c?.id === cutId ? null : c)), 1800);
        }

        playSoundForEvent({
          isOver: over,
          isCheck: res.san.includes('+'),
          isCastle: res.san.startsWith('O-O'),
          isCapture: Boolean(res.captured) || res.explodedSquares.length > 0,
        });
        return true;
      }

      if (effectiveModeId === 'fog-of-war') {
        const res = executeFogMove(latestFen, from, to, promotion);
        if (!res) return false;

        const nextSerialized: SerializedMove = {
          from: res.move.from,
          to: res.move.to,
          promotion: res.move.promotion,
          san: res.move.san,
          captured: res.move.captured,
        };

        const updatedMoves = [...serializedMoves, nextSerialized];
        const botColor: PieceColor = playerColor === 'w' ? 'b' : 'w';
        const fogReverted =
          !activeOnlineGame && selectedBot.id === 'queen-boss'
            ? revertBossSideQueensAtPly20(
                res.nextFen,
                updatedMoves,
                bossSideQueenStartSquaresRef.current,
                botColor
              )
            : { fen: res.nextFen, revertedCount: 0 };
        const finalNextFen = fogReverted.fen;
        const updatedFens = [...fensByPly, finalNextFen];
        const nextRemaining =
          res.kingCapturedBy === null ? generateFogLegalMoves(finalNextFen) : [];
        const over = res.kingCapturedBy !== null || nextRemaining.length === 0;

        setSerializedMoves(updatedMoves);
        setFensByPly(updatedFens);
        setActivePly(updatedMoves.length);
        if (over) setPostGameModalDismissed(false);

        playSoundForEvent({
          isOver: over,
          isCheck: false,
          isCastle: Boolean(res.move.isCastleKingSide || res.move.isCastleQueenSide),
          isCapture: Boolean(res.move.captured),
        });

        if (activeOnlineGame) {
          appliedOnlinePlyRef.current = updatedMoves.length;
          const nextTurn = parsePseudoFen(res.nextFen).turn;
          let finishInfo:
            | { resultText: string; winReason: string; winnerColor: 'w' | 'b' | 'draw' }
            | undefined;

          if (over) {
            if (res.kingCapturedBy) {
              finishInfo = {
                resultText: res.kingCapturedBy === 'w' ? '1-0' : '0-1',
                winReason: 'king_captured',
                winnerColor: res.kingCapturedBy,
              };
            } else {
              finishInfo = {
                resultText: '1/2-1/2',
                winReason: 'draw',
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
                moves: updatedMoves,
                status: finishInfo ? 'finished' : 'active',
                winReason: finishInfo?.winReason || null,
                winnerColor: finishInfo?.winnerColor || null,
                resultText: finishInfo?.resultText || null,
              },
            })
            .catch(() => {});

          persistOnlineMove(
            activeOnlineGame.id,
            res.nextFen,
            updatedMoves,
            nextTurn,
            finishInfo
          ).catch(() => {});
        }

        return true;
      }

      // Standard / KOTH / Three-Check / Chess960
      try {
        const g = new Chess(latestFen);
        const move = g.move({ from, to, promotion: promotion || 'q' });
        if (!move) return false;

        const rawNextFen = g.fen();
        const nextSerialized: SerializedMove = {
          from: move.from,
          to: move.to,
          promotion: move.promotion,
          san: move.san,
          captured: move.captured,
          flags: move.flags,
        };
        const updatedMoves = [...serializedMoves, nextSerialized];
        const botColor: PieceColor = playerColor === 'w' ? 'b' : 'w';
        const stdReverted =
          !activeOnlineGame && selectedBot.id === 'queen-boss'
            ? revertBossSideQueensAtPly20(
                rawNextFen,
                updatedMoves,
                bossSideQueenStartSquaresRef.current,
                botColor
              )
            : { fen: rawNextFen, revertedCount: 0 };
        const nextFen = stdReverted.fen;
        const updatedFens = [...fensByPly, nextFen];

        const nextPieces = parsePseudoFen(nextFen).pieces;
        const hillWin =
          effectiveModeId === 'king-of-the-hill'
            ? checkKingOfTheHillWinner(nextPieces)
            : null;
        const checksNow = countChecksDelivered(updatedMoves);
        const threeCheckWin: PieceColor | null =
          effectiveModeId === 'three-check'
            ? checksNow.w >= 3
              ? 'w'
              : checksNow.b >= 3
              ? 'b'
              : null
            : null;

        const over = g.isGameOver() || hillWin !== null || threeCheckWin !== null;

        setSerializedMoves(updatedMoves);
        setFensByPly(updatedFens);
        setActivePly(updatedMoves.length);
        if (over) setPostGameModalDismissed(false);

        playSoundForEvent({
          isOver: over,
          isCheck: g.inCheck(),
          isCastle: move.flags.includes('k') || move.flags.includes('q'),
          isCapture: Boolean(move.captured) || move.flags.includes('e'),
        });

        if (activeOnlineGame) {
          appliedOnlinePlyRef.current = updatedMoves.length;
          let finishInfo:
            | { resultText: string; winReason: string; winnerColor: 'w' | 'b' | 'draw' }
            | undefined;

          if (over) {
            const specialWinner = hillWin || threeCheckWin;
            if (specialWinner) {
              finishInfo = {
                resultText: specialWinner === 'w' ? '1-0' : '0-1',
                winReason: hillWin ? 'hill' : 'three_check',
                winnerColor: specialWinner,
              };
            } else if (g.isCheckmate()) {
              const winner: 'w' | 'b' = g.turn() === 'w' ? 'b' : 'w';
              finishInfo = {
                resultText: winner === 'w' ? '1-0' : '0-1',
                winReason: 'checkmate',
                winnerColor: winner,
              };
            } else {
              finishInfo = {
                resultText: '1/2-1/2',
                winReason: g.isStalemate() ? 'stalemate' : 'draw',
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
                moves: updatedMoves,
                status: finishInfo ? 'finished' : 'active',
                winReason: finishInfo?.winReason || null,
                winnerColor: finishInfo?.winnerColor || null,
                resultText: finishInfo?.resultText || null,
              },
            })
            .catch(() => {});

          persistOnlineMove(
            activeOnlineGame.id,
            nextFen,
            updatedMoves,
            g.turn(),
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
      effectiveModeId,
      latestFen,
      serializedMoves,
      fensByPly,
      activeOnlineGame,
      selectedBot.id,
      playerColor,
      playSoundForEvent,
    ]
  );

  // Crazyhouse (Шведские шахматы) Piece Drop Commit
  const commitCrazyhouseDrop = useCallback(
    (pieceType: DroppableRole, to: string): boolean => {
      if (effectiveModeId !== 'crazyhouse') return false;
      const res = executeCrazyhouseDrop(latestFen, pieceType, to);
      if (!res) return false;

      const nextSerialized: SerializedMove = {
        from: 'pocket',
        to,
        dropPiece: pieceType,
        san: res.san,
      };
      const updatedMoves = [...serializedMoves, nextSerialized];
      const updatedFens = [...fensByPly, res.nextFen];

      setSerializedMoves(updatedMoves);
      setFensByPly(updatedFens);
      setActivePly(updatedMoves.length);
      setSelectedDropPiece(null);
      if (res.isOver) setPostGameModalDismissed(false);

      playSoundForEvent({
        isOver: res.isOver,
        isCheck: res.isCheck,
        isCastle: false,
        isCapture: false,
      });

      if (activeOnlineGame) {
        appliedOnlinePlyRef.current = updatedMoves.length;
        const nextTurn = parsePseudoFen(res.nextFen).turn;
        let finishInfo:
          | { resultText: string; winReason: string; winnerColor: 'w' | 'b' | 'draw' }
          | undefined;

        if (res.isOver) {
          if (res.isMate) {
            const winner: 'w' | 'b' = nextTurn === 'w' ? 'b' : 'w';
            finishInfo = {
              resultText: winner === 'w' ? '1-0' : '0-1',
              winReason: 'checkmate',
              winnerColor: winner,
            };
          } else {
            finishInfo = {
              resultText: '1/2-1/2',
              winReason: 'draw',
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
              moves: updatedMoves,
              status: finishInfo ? 'finished' : 'active',
              winReason: finishInfo?.winReason || null,
              winnerColor: finishInfo?.winnerColor || null,
              resultText: finishInfo?.resultText || null,
            },
          })
          .catch(() => {});

        persistOnlineMove(
          activeOnlineGame.id,
          res.nextFen,
          updatedMoves,
          nextTurn,
          finishInfo
        ).catch(() => {});
      }

      return true;
    },
    [
      effectiveModeId,
      latestFen,
      serializedMoves,
      fensByPly,
      activeOnlineGame,
      playSoundForEvent,
    ]
  );

  const commitAnalysisMove = useCallback(
    (from: string, to: string, promotion?: PieceRole): boolean => {
      if (isOnlineMatch) return false;
      try {
        const g = new Chess(viewedFen);
        const move = g.move({ from, to, promotion: promotion || 'q' });
        if (!move) return false;

        const nextFen = g.fen();
        const nextSerialized: SerializedMove = {
          from: move.from,
          to: move.to,
          promotion: move.promotion,
          san: move.san,
        };

        const baseMoves = serializedMoves.slice(0, activePly);
        const baseFens = fensByPly.slice(0, activePly + 1);
        const updatedMoves = [...baseMoves, nextSerialized];
        const updatedFens = [...baseFens, nextFen];

        setSerializedMoves(updatedMoves);
        setFensByPly(updatedFens);
        setActivePly(updatedMoves.length);
        setResignedSide(null);
        setAnalysisMode('live');
        setUserArrows([]);
        setHighlights([]);

        playSoundForEvent({
          isOver: g.isGameOver(),
          isCheck: g.inCheck(),
          isCastle: move.flags.includes('k') || move.flags.includes('q'),
          isCapture: Boolean(move.captured) || move.flags.includes('e'),
        });

        return true;
      } catch {
        soundEngine.play('illegal');
        return false;
      }
    },
    [isOnlineMatch, viewedFen, serializedMoves, fensByPly, activePly, playSoundForEvent]
  );

  const markBranchMastered = useCallback((branchId: string) => {
    setMasteredBranchIds((prev) => {
      if (prev.includes(branchId)) return prev;
      const next = [...prev, branchId];
      try {
        localStorage.setItem('chessplus_mastered_openings', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  const markLearnSolved = useCallback((itemId: string) => {
    setSolvedLearnIds((prev) => {
      if (prev.includes(itemId)) return prev;
      const next = [...prev, itemId];
      try {
        localStorage.setItem('chessplus_solved_learn', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const handlePlayMove = useCallback(
    (from: string, to: string, promotion?: PieceRole): boolean => {
      if (activeTab === 'analysis') {
        return commitAnalysisMove(from, to, promotion);
      }
      if (activeTab === 'learn' && learnSession) {
        if (learnSession.completed) return false;
        const expectedSan = learnSession.solution[learnSession.currentPly];
        if (!expectedSan) return false;
        try {
          const g = new Chess(viewedFen);
          const attempt = g.move({ from, to, promotion: promotion || 'q' });
          if (!attempt) return false;
          const isLastAndMate =
            learnSession.currentPly === learnSession.solution.length - 1 &&
            g.isCheckmate();
          if (attempt.san !== expectedSan && !isLastAndMate) {
            soundEngine.play('illegal');
            setLearnSession((prev) =>
              prev
                ? {
                    ...prev,
                    mistakes: prev.mistakes + 1,
                    wrongMoveFlash: attempt.san,
                  }
                : null
            );
            return false;
          }
          const ok = commitAnalysisMove(from, to, promotion);
          if (ok) {
            const nextPly = learnSession.currentPly + 1;
            const done = nextPly >= learnSession.solution.length || isLastAndMate;
            if (done) markLearnSolved(learnSession.itemId);
            setLearnSession((prev) =>
              prev
                ? {
                    ...prev,
                    currentPly: nextPly,
                    wrongMoveFlash: null,
                    showHintArrow: false,
                    completed: done,
                  }
                : null
            );
          }
          return ok;
        } catch {
          return false;
        }
      }
      if (activeTab === 'openings') {
        if (openingSubMode === 'trainer' && trainerSession) {
          if (trainerSession.completed) return false;
          const expectedSan = trainerSession.targetMoves[trainerSession.currentPly];
          if (!expectedSan) return false;
          try {
            const g = new Chess(viewedFen);
            const attempt = g.move({ from, to, promotion: promotion || 'q' });
            if (!attempt) return false;
            if (attempt.san !== expectedSan) {
              soundEngine.play('illegal');
              setTrainerSession((prev) =>
                prev
                  ? {
                      ...prev,
                      mistakes: prev.mistakes + 1,
                      attempts: prev.attempts + 1,
                      wrongMoveFlash: attempt.san,
                    }
                  : null
              );
              return false;
            }
            const ok = commitAnalysisMove(from, to, promotion);
            if (ok) {
              const nextPly = trainerSession.currentPly + 1;
              const done = nextPly >= trainerSession.targetMoves.length;
              if (done) markBranchMastered(trainerSession.branchId);
              setTrainerSession((prev) =>
                prev
                  ? {
                      ...prev,
                      currentPly: nextPly,
                      attempts: prev.attempts + 1,
                      wrongMoveFlash: null,
                      showHintArrow: prev.mode === 'study',
                      completed: done,
                      practiceStreak:
                        done && prev.isRandomPractice
                          ? prev.mistakes === 0
                            ? prev.practiceStreak + 1
                            : prev.practiceStreak
                          : prev.practiceStreak,
                    }
                  : null
              );
            }
            return ok;
          } catch {
            return false;
          }
        }
        return commitAnalysisMove(from, to, promotion);
      }
      if (!isAtLatestPly || isGameFinished) return false;
      const currentTurn = parsePseudoFen(latestFen).turn;
      if (isOnlineMatch && currentTurn !== playerColor) return false;
      return commitExecutedMove(from, to, promotion);
    },
    [
      activeTab,
      learnSession,
      markLearnSolved,
      openingSubMode,
      trainerSession,
      viewedFen,
      commitAnalysisMove,
      markBranchMastered,
      isAtLatestPly,
      isGameFinished,
      latestFen,
      isOnlineMatch,
      playerColor,
      commitExecutedMove,
    ]
  );

  // Live Lichess Opening Explorer fetch whenever in Database mode
  useEffect(() => {
    if (activeTab !== 'openings' || openingSubMode !== 'explorer') return;
    const controller = new AbortController();
    setExplorerLoading(true);
    fetchOpeningExplorer(viewedFen, explorerSource, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setExplorerData(data);
          setExplorerLoading(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setExplorerLoading(false);
        }
      });
    return () => controller.abort();
  }, [activeTab, openingSubMode, viewedFen, explorerSource]);

  // Opening Trainer: automatically play opponent's book replies
  useEffect(() => {
    if (
      activeTab !== 'openings' ||
      openingSubMode !== 'trainer' ||
      !trainerSession ||
      trainerSession.completed
    ) {
      return;
    }
    const turnNow = parsePseudoFen(viewedFen).turn;
    if (turnNow === trainerSession.side) return;
    const nextSan = trainerSession.targetMoves[trainerSession.currentPly];
    if (!nextSan) return;

    const timer = window.setTimeout(() => {
      try {
        const g = new Chess(viewedFen);
        const m = g.move(nextSan);
        if (!m) return;
        const ok = commitAnalysisMove(m.from, m.to, m.promotion as PieceRole | undefined);
        if (ok) {
          const nextPly = trainerSession.currentPly + 1;
          const done = nextPly >= trainerSession.targetMoves.length;
          if (done) markBranchMastered(trainerSession.branchId);
          setTrainerSession((prev) =>
            prev
              ? {
                  ...prev,
                  currentPly: nextPly,
                  wrongMoveFlash: null,
                  showHintArrow: prev.mode === 'study',
                  completed: done,
                  practiceStreak:
                    done && prev.isRandomPractice
                      ? prev.mistakes === 0
                        ? prev.practiceStreak + 1
                        : prev.practiceStreak
                      : prev.practiceStreak,
                }
              : null
          );
        }
      } catch {
        // ignore invalid book move
      }
    }, 380);

    return () => window.clearTimeout(timer);
  }, [
    activeTab,
    openingSubMode,
    trainerSession,
    viewedFen,
    commitAnalysisMove,
    markBranchMastered,
  ]);

  const handleStartPuzzle = useCallback((puzzle: ChessPuzzle) => {
    setActiveOnlineGame(null);
    setSelectedModeId('standard');
    setStartFen(puzzle.fen);
    setIsCustomStartPosition(true);
    setSerializedMoves([]);
    setFensByPly([puzzle.fen]);
    setActivePly(0);
    setResignedSide(null);
    setOrientation(puzzle.playerColor);
    setUserArrows([]);
    setHighlights([]);
    setLearnSubMode('puzzles');
    setLearnSession({
      kind: 'puzzle',
      itemId: puzzle.id,
      fen: puzzle.fen,
      side: puzzle.playerColor,
      solution: puzzle.solution,
      currentPly: 0,
      mistakes: 0,
      wrongMoveFlash: null,
      showHintArrow: false,
      completed: false,
    });
  }, []);

  const handleStartLesson = useCallback((lesson: ChessLesson) => {
    setActiveOnlineGame(null);
    setSelectedModeId('standard');
    setStartFen(lesson.fen);
    setIsCustomStartPosition(true);
    setSerializedMoves([]);
    setFensByPly([lesson.fen]);
    setActivePly(0);
    setResignedSide(null);
    setOrientation(lesson.playerColor);
    setUserArrows([]);
    setHighlights([]);
    setLearnSubMode('lessons');
    setLearnSession({
      kind: 'lesson',
      itemId: lesson.id,
      fen: lesson.fen,
      side: lesson.playerColor,
      solution: lesson.solution,
      currentPly: 0,
      mistakes: 0,
      wrongMoveFlash: null,
      showHintArrow: false,
      completed: false,
    });
  }, []);

  // Lazy-load 1,150+ Stockfish-verified Lichess CC0 puzzles when opening Learn tab
  useEffect(() => {
    if (activeTab !== 'learn' || verifiedPuzzles.length > 0) return;
    let cancelled = false;
    loadVerifiedPuzzles().then((list) => {
      if (!cancelled && list.length > 0) {
        setVerifiedPuzzles(list);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeTab, verifiedPuzzles.length]);

  const activePuzzlePool = verifiedPuzzles.length > 0 ? verifiedPuzzles : CHESS_PUZZLES;

  // Auto-load first unsolved puzzle when opening Learn -> Puzzles (or upgrading to verified 1,150 pack)
  useEffect(() => {
    if (activeTab !== 'learn' || learnSubMode !== 'puzzles') return;
    const needsUpgradeToVerified =
      verifiedPuzzles.length > 0 &&
      learnSession?.kind === 'puzzle' &&
      !learnSession.itemId.startsWith('li-') &&
      learnSession.currentPly === 0 &&
      !learnSession.completed;
    if (learnSession && learnSession.kind === 'puzzle' && !needsUpgradeToVerified) return;
    const firstUnsolved =
      activePuzzlePool.find((p) => !solvedLearnIds.includes(p.id)) || activePuzzlePool[0];
    if (firstUnsolved) {
      handleStartPuzzle(firstUnsolved);
    }
  }, [
    activeTab,
    learnSubMode,
    learnSession,
    solvedLearnIds,
    verifiedPuzzles.length,
    activePuzzlePool,
    handleStartPuzzle,
  ]);

  // Learn Mode: automatically play opponent's defensive replies in multi-move puzzles & lessons
  useEffect(() => {
    if (activeTab !== 'learn' || !learnSession || learnSession.completed) return;
    const turnNow = parsePseudoFen(viewedFen).turn;
    if (turnNow === learnSession.side) return;
    const nextSan = learnSession.solution[learnSession.currentPly];
    if (!nextSan) return;

    const timer = window.setTimeout(() => {
      try {
        const g = new Chess(viewedFen);
        const m = g.move(nextSan);
        if (!m) return;
        const ok = commitAnalysisMove(m.from, m.to, m.promotion as PieceRole | undefined);
        if (ok) {
          const nextPly = learnSession.currentPly + 1;
          const done = nextPly >= learnSession.solution.length;
          if (done) markLearnSolved(learnSession.itemId);
          setLearnSession((prev) =>
            prev
              ? {
                  ...prev,
                  currentPly: nextPly,
                  wrongMoveFlash: null,
                  showHintArrow: false,
                  completed: done,
                }
              : null
          );
        }
      } catch {
        // ignore
      }
    }, 360);

    return () => window.clearTimeout(timer);
  }, [activeTab, learnSession, viewedFen, commitAnalysisMove, markLearnSolved]);

  const handleStartOpeningDrill = useCallback(
    (
      family: OpeningFamily,
      branch: OpeningBranch,
      mode: TrainerMode = 'practice',
      isRandomPractice = false,
      carryStreak = 0
    ) => {
      setActiveOnlineGame(null);
      setSelectedModeId('standard');
      setStartFen(STANDARD_START_FEN);
      setIsCustomStartPosition(false);
      setSerializedMoves([]);
      setFensByPly([STANDARD_START_FEN]);
      setActivePly(0);
      setResignedSide(null);
      setOrientation(family.side);
      setUserArrows([]);
      setHighlights([]);
      setOpeningSubMode('trainer');
      setTrainerSession({
        familyId: family.id,
        branchId: branch.id,
        mode,
        isRandomPractice,
        practiceStreak: carryStreak,
        side: family.side,
        targetMoves: branch.moves,
        currentPly: 0,
        mistakes: 0,
        attempts: 0,
        wrongMoveFlash: null,
        showHintArrow: mode === 'study',
        completed: false,
      });
    },
    []
  );

  const handleStartRandomPractice = useCallback(
    (family: OpeningFamily) => {
      if (family.branches.length === 0) return;
      const lastId = trainerSession?.familyId === family.id ? trainerSession.branchId : null;
      const nextStreak =
        trainerSession?.familyId === family.id && trainerSession.isRandomPractice
          ? trainerSession.practiceStreak
          : 0;
      const candidates =
        family.branches.length > 1
          ? family.branches.filter((b) => b.id !== lastId)
          : family.branches;
      const unmastered = candidates.filter((b) => !masteredBranchIds.includes(b.id));
      const pool = unmastered.length > 0 && Math.random() < 0.7 ? unmastered : candidates;
      const chosen = pool[Math.floor(Math.random() * pool.length)] || family.branches[0];
      handleStartOpeningDrill(family, chosen, 'practice', true, nextStreak);
    },
    [trainerSession, masteredBranchIds, handleStartOpeningDrill]
  );

  const handleStepStudyMove = useCallback(() => {
    if (!trainerSession || trainerSession.completed) return;
    const expectedSan = trainerSession.targetMoves[trainerSession.currentPly];
    if (!expectedSan) return;
    try {
      const g = new Chess(viewedFen);
      const m = g.move(expectedSan);
      if (!m) return;
      const ok = commitAnalysisMove(m.from, m.to, m.promotion as PieceRole | undefined);
      if (ok) {
        const nextPly = trainerSession.currentPly + 1;
        const done = nextPly >= trainerSession.targetMoves.length;
        if (done) markBranchMastered(trainerSession.branchId);
        setTrainerSession((prev) =>
          prev
            ? {
                ...prev,
                currentPly: nextPly,
                wrongMoveFlash: null,
                showHintArrow: prev.mode === 'study',
                completed: done,
              }
            : null
        );
      }
    } catch {
      // ignore
    }
  }, [trainerSession, viewedFen, commitAnalysisMove, markBranchMastered]);

  const handleLoadBranchInExplorer = useCallback(
    (family: OpeningFamily, branch: OpeningBranch) => {
      const g = new Chess(STANDARD_START_FEN);
      const loadedMoves: SerializedMove[] = [];
      const loadedFens: string[] = [STANDARD_START_FEN];
      for (const san of branch.moves) {
        const m = g.move(san);
        if (!m) break;
        loadedMoves.push({
          from: m.from,
          to: m.to,
          promotion: m.promotion,
          san: m.san,
          captured: m.captured,
          flags: m.flags,
        });
        loadedFens.push(g.fen());
      }
      setActiveOnlineGame(null);
      setSelectedModeId('standard');
      setStartFen(STANDARD_START_FEN);
      setIsCustomStartPosition(false);
      setSerializedMoves(loadedMoves);
      setFensByPly(loadedFens);
      setActivePly(loadedMoves.length);
      setOrientation(family.side);
      setTrainerSession(null);
      setOpeningSubMode('explorer');
    },
    []
  );

  // Award Chessiks when the player defeats a bot in a fair (non-editor) match
  useEffect(() => {
    if (!isGameFinished || !winnerColor) {
      awardedMatchKeyRef.current = null;
      return;
    }
    if (isOnlineMatch) return;
    if (selectedBot.styleTag === 'human' || !selectedBot.chessiksReward) return;
    if (winnerColor !== playerColor) return;
    if (isCustomStartPosition) return;
    if (serializedMoves.length < 2) return;

    const matchKey = `${startFen}|${selectedBot.id}|${effectiveModeId}|${serializedMoves[0]?.from}${serializedMoves[0]?.to}`;
    if (awardedMatchKeyRef.current === matchKey) return;
    awardedMatchKeyRef.current = matchKey;

    const botLabel = selectedBot.name[language];
    const reward = selectedBot.chessiksReward;

    if (!profile) {
      setChessiksToast({
        amount: reward,
        botName: botLabel,
        isGuestPrompt: true,
      });
      return;
    }

    let cancelled = false;
    awardBotWinChessiks(selectedBot.id, effectiveModeId).then((res) => {
      if (cancelled || !res || res.awarded <= 0) return;
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              chessiks: res.newBalance,
              games_played: prev.games_played + 1,
              games_won: prev.games_won + 1,
            }
          : prev
      );
      if (selectedBot.id === 'queen-boss') {
        setUnlockedItems((prev) =>
          prev.includes('avatar:boss-queen') ? prev : [...prev, 'avatar:boss-queen']
        );
      }
      setChessiksToast({
        amount: res.awarded,
        botName: botLabel,
        newBalance: res.newBalance,
        unlockedAvatarName:
          selectedBot.id === 'queen-boss'
            ? language === 'ru'
              ? 'Открыта аватарка «Sydney Sweeney»!'
              : 'Unlocked "Sydney Sweeney" avatar!'
            : undefined,
      });
    });

    return () => {
      cancelled = true;
    };
  }, [
    isGameFinished,
    winnerColor,
    isOnlineMatch,
    selectedBot,
    playerColor,
    isCustomStartPosition,
    serializedMoves,
    startFen,
    effectiveModeId,
    language,
    profile?.id,
  ]);

  // Auto-dismiss Chessiks toast after 7 seconds
  useEffect(() => {
    if (!chessiksToast) return;
    const timer = window.setTimeout(() => setChessiksToast(null), 7000);
    return () => window.clearTimeout(timer);
  }, [chessiksToast]);

  // Auto-execute queued Premove the instant it becomes the player's turn!
  const latestTurn = useMemo(() => parsePseudoFen(latestFen).turn, [latestFen]);
  const premoveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!queuedPremove) return;
    if (activeTab !== 'play' || isGameFinished || !isAtLatestPly) {
      setQueuedPremove(null);
      return;
    }
    if (latestTurn !== playerColor) return;

    const { from, to } = queuedPremove;
    setQueuedPremove(null);
    if (premoveTimerRef.current) window.clearTimeout(premoveTimerRef.current);
    premoveTimerRef.current = window.setTimeout(() => {
      premoveTimerRef.current = null;
      commitExecutedMove(from, to, 'q');
    }, 45);
  }, [
    queuedPremove,
    activeTab,
    isGameFinished,
    isAtLatestPly,
    latestTurn,
    playerColor,
    commitExecutedMove,
  ]);

  // Clear selected drop piece when turn or mode changes
  useEffect(() => {
    setSelectedDropPiece(null);
  }, [activePly, effectiveModeId, activeTab]);

  // Unified tab navigation: cleanly resets stale puzzle/match board positions when switching workspaces
  const handleNavigateTab = useCallback(
    (nextTab: WorkspaceTab) => {
      if (nextTab === activeTab) return;

      if (nextTab === 'openings') {
        setStartFen(STANDARD_START_FEN);
        setIsCustomStartPosition(false);
        setSelectedModeId('standard');
        setSerializedMoves([]);
        setFensByPly([STANDARD_START_FEN]);
        setActivePly(0);
        setResignedSide(null);
        setOrientation('w');
        setUserArrows([]);
        setHighlights([]);
        setTrainerSession(null);
        setOpeningSubMode('explorer');
      } else if (
        (nextTab === 'analysis' || nextTab === 'bots' || (nextTab === 'play' && !isOnlineMatch)) &&
        (activeTab === 'learn' || activeTab === 'openings')
      ) {
        setStartFen(STANDARD_START_FEN);
        setIsCustomStartPosition(false);
        setSelectedModeId('standard');
        setSerializedMoves([]);
        setFensByPly([STANDARD_START_FEN]);
        setActivePly(0);
        setResignedSide(null);
        setOrientation('w');
        setUserArrows([]);
        setHighlights([]);
      }

      if (nextTab !== 'learn') {
        setLearnSession(null);
      }
      setQueuedPremove(null);
      setShowCoachArrow(false);
      setActiveTab(nextTab);
    },
    [activeTab, isOnlineMatch]
  );

  // Coach Mode: evaluate each player move with Stockfish + generate strategic plan commentary
  useEffect(() => {
    if (
      !coachEnabled ||
      activeTab !== 'play' ||
      isOnlineMatch ||
      effectiveModeId === 'fog-of-war' ||
      effectiveModeId === 'crazyhouse' ||
      serializedMoves.length === 0
    ) {
      coachReqIdRef.current++;
      setCoachThinking(false);
      if (serializedMoves.length === 0 || !coachEnabled) {
        setCoachFeedback(null);
        setShowCoachArrow(false);
      }
      return;
    }

    const ply = serializedMoves.length;
    const fenBefore = fensByPly[ply - 1];
    const fenAfter = fensByPly[ply];
    const lastMove = serializedMoves[ply - 1];
    if (!fenBefore || !fenAfter || !lastMove) return;

    const movingColor = parsePseudoFen(fenBefore).turn;
    if (selectedBot.styleTag !== 'human' && movingColor !== playerColor) {
      return;
    }

    const sf = sfReviewRef.current;
    if (!sf) return;

    const reqId = ++coachReqIdRef.current;
    setCoachThinking(true);
    setShowCoachArrow(false);

    evaluateMoveWithCoach(sf, fenBefore, fenAfter, lastMove.san, movingColor, ply)
      .then((fb) => {
        if (coachReqIdRef.current === reqId) {
          setCoachFeedback(fb);
          setCoachThinking(false);
        }
      })
      .catch(() => {
        if (coachReqIdRef.current === reqId) {
          setCoachThinking(false);
        }
      });
  }, [
    coachEnabled,
    activeTab,
    isOnlineMatch,
    effectiveModeId,
    serializedMoves,
    fensByPly,
    selectedBot.styleTag,
    playerColor,
  ]);

  // Bot automatic response across ALL Modes (Fog of War, Crazyhouse, KOTH, Three-Check, Chess960, Standard!)
  useEffect(() => {
    if (isOnlineMatch || activeTab !== 'play' || !isAtLatestPly || isGameFinished) {
      setIsBotThinking(false);
      return;
    }
    if (selectedBot.styleTag === 'human') {
      setIsBotThinking(false);
      return;
    }

    const currentTurn = parsePseudoFen(latestFen).turn;
    if (currentTurn === playerColor) {
      setIsBotThinking(false);
      return;
    }

    setIsBotThinking(true);
    const fenAtRequest = latestFen;

    // 0. Spell Chess AI Bot (Archmage 'spell-master' uses all 9 spells smartly!)
    if (effectiveModeId === 'spell-chess') {
      const timer = window.setTimeout(() => {
        const parsed = parsePseudoFen(fenAtRequest);
        const botCol = parsed.turn;
        const humanCol: PieceColor = botCol === 'w' ? 'b' : 'w';
        const isArchmage = selectedBot.id === 'spell-master';
        let workingFen = fenAtRequest;
        let workingSpell = spellStateRef.current;

        const fireBotCutIn = (
          spellId: SpellId,
          title: { ru: string; en: string },
          subtitle: { ru: string; en: string }
        ) => {
          const cutId = Date.now() + Math.floor(Math.random() * 1000);
          setSpellCutIn({ id: cutId, spellId, caster: botCol, title, subtitle });
          window.setTimeout(() => setSpellCutIn((c) => (c?.id === cutId ? null : c)), 2000);
        };

        // 1. Return pocket King if safe
        const botPocket = workingSpell.kingPocket[botCol];
        if (botPocket && !parsed.pieces[botPocket.anchorSquare]) {
          const nextPieces = {
            ...parsed.pieces,
            [botPocket.anchorSquare]: { color: botCol, type: 'k' as PieceRole },
          };
          const nextFen = buildPseudoFenFromPieces(nextPieces, humanCol, parsed.castling);
          const nextMoves = [
            ...serializedMoves,
            { from: botPocket.anchorSquare, to: botPocket.anchorSquare, san: `K${botPocket.anchorSquare}!` },
          ];
          const nextSpell: SpellChessState = {
            ...workingSpell,
            kingPocket: { ...workingSpell.kingPocket, [botCol]: null },
            quickSpellUsedThisTurn: false,
          };
          spellStateRef.current = nextSpell;
          setSpellState(nextSpell);
          setSerializedMoves(nextMoves);
          setFensByPly([...fensByPly, nextFen]);
          setActivePly(nextMoves.length);
          setIsBotThinking(false);
          return;
        }

        const botKingSq = findKingSquare(parsed.pieces, botCol);
        const botKingEdge = botKingSq ? getEdgeForSquare(botKingSq) : null;
        const botKingInDanger = isSpellKingAttacked(workingFen, botCol, workingSpell);

        // 2. Quick Spell: Extra Square if King is attacked on edge
        if (
          botKingSq &&
          botKingEdge &&
          !workingSpell.quickSpellUsedThisTurn &&
          workingSpell.mana[botCol] >= 4 &&
          botKingInDanger
        ) {
          const nextPieces = { ...parsed.pieces };
          delete nextPieces[botKingSq];
          workingFen = buildPseudoFenFromPieces(nextPieces, botCol, parsed.castling);
          workingSpell = {
            ...workingSpell,
            mana: { ...workingSpell.mana, [botCol]: workingSpell.mana[botCol] - 4 },
            kingPocket: {
              ...workingSpell.kingPocket,
              [botCol]: { color: botCol, anchorSquare: botKingSq, edge: botKingEdge },
            },
            quickSpellUsedThisTurn: true,
          };
          fireBotCutIn(
            'extra-square',
            { ru: 'ЗАПАСНОЙ ВЫХОД!', en: 'EXTRA SQUARE!' },
            {
              ru: `Соперник спрятал короля с ${botKingSq} за край доски!`,
              en: `Opponent hid their King off-board from ${botKingSq}!`,
            }
          );
        } else if (
          // 3. Archmage Quick Spell: KGB Interrogate if player is disguised under Peter I!
          isArchmage &&
          !workingSpell.quickSpellUsedThisTurn &&
          workingSpell.mana[botCol] >= 2 &&
          workingSpell.peterDisguiseTurns[humanCol] > 0
        ) {
          const suspects = Object.entries(parsed.pieces)
            .filter(
              ([sq, p]) =>
                p.color === humanCol &&
                (p.type === 'p' || p.type === 'k') &&
                !workingSpell.verifiedNotKing.includes(sq)
            )
            .map(([sq]) => sq);
          if (suspects.length > 0) {
            const targetSq = suspects[Math.floor(Math.random() * suspects.length)];
            const foundKing = parsed.pieces[targetSq]?.type === 'k';
            workingSpell = {
              ...workingSpell,
              mana: { ...workingSpell.mana, [botCol]: workingSpell.mana[botCol] - 2 },
              peterDisguiseTurns: foundKing
                ? { ...workingSpell.peterDisguiseTurns, [humanCol]: 0 }
                : workingSpell.peterDisguiseTurns,
              decoyKingSquare: foundKing
                ? { ...workingSpell.decoyKingSquare, [humanCol]: null }
                : workingSpell.decoyKingSquare,
              verifiedNotKing: foundKing
                ? workingSpell.verifiedNotKing
                : [...workingSpell.verifiedNotKing, targetSq],
              quickSpellUsedThisTurn: true,
            };
            fireBotCutIn(
              'interrogate',
              foundKing
                ? { ru: 'АРХИМАГ РАЗОБЛАЧИЛ КОРОЛЯ!', en: 'ARCHMAGE UNMASKED KING!' }
                : { ru: 'ДОПРОС АРХИМАГА', en: 'ARCHMAGE INTERROGATION' },
              foundKing
                ? {
                    ru: `Архимаг нашёл короля на ${targetSq}!`,
                    en: `Archmage found your King on ${targetSq}!`,
                  }
                : {
                    ru: `Архимаг проверил пешку на ${targetSq} — мимо!`,
                    en: `Archmage inspected ${targetSq} — ordinary pawn.`,
                  }
            );
          }
        } else if (
          // 4. Ultimate: Genghis Khan's Horde (9 mana — only when King is NOT under immediate attack!)
          !botKingInDanger &&
          workingSpell.mana[botCol] >= 9 &&
          Math.random() < (isArchmage ? 0.72 : 0.35)
        ) {
          const hordeRank = botCol === 'w' ? '3' : '6';
          const emptyHordeSquares = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
            .map((f) => `${f}${hordeRank}`)
            .filter((sq) => !parsed.pieces[sq]);
          if (emptyHordeSquares.length >= 3) {
            const nextPieces = { ...parsed.pieces };
            const newTempKnights = [...workingSpell.tempHordeKnights];
            for (const sq of emptyHordeSquares) {
              nextPieces[sq] = { color: botCol, type: 'n' };
              newTempKnights.push({ square: sq, owner: botCol });
            }
            const nextFen = buildPseudoFenFromPieces(nextPieces, humanCol, parsed.castling);
            const nextMoves = [
              ...serializedMoves,
              { from: emptyHordeSquares[0], to: emptyHordeSquares[0], san: 'Чингисхан!' },
            ];
            const nextSpell: SpellChessState = {
              ...workingSpell,
              mana: { ...workingSpell.mana, [botCol]: workingSpell.mana[botCol] - 9 },
              tempHordeKnights: newTempKnights,
              quickSpellUsedThisTurn: false,
            };
            spellStateRef.current = nextSpell;
            setSpellState(nextSpell);
            setSerializedMoves(nextMoves);
            setFensByPly([...fensByPly, nextFen]);
            setActivePly(nextMoves.length);
            soundEngine.play('gameStart');
            fireBotCutIn(
              'genghis-horde',
              { ru: 'ДЕБЮТ ЧИНГИСХАНА!', en: "GENGHIS KHAN'S HORDE!" },
              {
                ru: `Орда из ${emptyHordeSquares.length} коней ворвалась на ${hordeRank}-ю линию на 1 ход!`,
                en: `${emptyHordeSquares.length} Horde Knights charged rank ${hordeRank} for 1 turn!`,
              }
            );
            setIsBotThinking(false);
            return;
          }
        } else if (
          // 5. Ultimate: Peter I's Gambit (8 mana — swaps King with a friendly pawn!)
          workingSpell.mana[botCol] >= 8 &&
          workingSpell.peterDisguiseTurns[botCol] === 0 &&
          !workingSpell.kingPocket[botCol] &&
          botKingSq &&
          Math.random() < (isArchmage ? 0.55 : 0.25)
        ) {
          const botPawns = Object.entries(parsed.pieces)
            .filter(([, p]) => p.color === botCol && p.type === 'p')
            .map(([sq]) => sq);
          if (botPawns.length >= 2) {
            const swapSq = botPawns[Math.floor(Math.random() * botPawns.length)];
            const nextPieces = { ...parsed.pieces };
            nextPieces[swapSq] = { color: botCol, type: 'k' };
            nextPieces[botKingSq] = { color: botCol, type: 'p' };
            const nextCastling =
              parsed.castling.replace(botCol === 'w' ? /[KQ]/g : /[kq]/g, '') || '-';
            const nextFen = buildPseudoFenFromPieces(nextPieces, humanCol, nextCastling);
            const nextMoves = [
              ...serializedMoves,
              { from: botKingSq, to: botKingSq, san: 'Пётр I!' },
            ];
            const nextSpell: SpellChessState = {
              ...workingSpell,
              mana: { ...workingSpell.mana, [botCol]: workingSpell.mana[botCol] - 8 },
              peterDisguiseTurns: { ...workingSpell.peterDisguiseTurns, [botCol]: 4 },
              decoyKingSquare: { ...workingSpell.decoyKingSquare, [botCol]: botKingSq },
              quickSpellUsedThisTurn: false,
            };
            spellStateRef.current = nextSpell;
            setSpellState(nextSpell);
            setSerializedMoves(nextMoves);
            setFensByPly([...fensByPly, nextFen]);
            setActivePly(nextMoves.length);
            soundEngine.play('gameStart');
            fireBotCutIn(
              'peter-gambit',
              { ru: 'ДЕБЮТ ПЕТРА I!', en: "PETER I'S GAMBIT!" },
              {
                ru: 'Король подменил себя пешкой и скрылся! Используйте «Допрос КГБ»!',
                en: 'Enemy King left a decoy and hid among pawns! Use Interrogate!',
              }
            );
            setIsBotThinking(false);
            return;
          }
        } else if (
          // 6. Quick Spell: Bombardment (4 mana) — Archmage targets high-value enemy piece!
          !workingSpell.quickSpellUsedThisTurn &&
          workingSpell.mana[botCol] >= 4 &&
          Math.random() < (isArchmage ? 0.55 : 0.2)
        ) {
          const priorityTargets = Object.entries(parsed.pieces)
            .filter(
              ([sq, p]) =>
                p.color === humanCol &&
                !workingSpell.pendingBombs.some((b) => b.square === sq) &&
                (p.type === 'q' || p.type === 'r' || p.type === 'k' || p.type === 'b' || p.type === 'n')
            )
            .sort(([, a], [, b]) => {
              const order: Record<PieceRole, number> = { k: 6, q: 5, r: 4, b: 3, n: 3, p: 1 };
              return order[b.type] - order[a.type];
            });
          if (priorityTargets.length > 0) {
            const [bombSq] = priorityTargets[0];
            workingSpell = {
              ...workingSpell,
              mana: { ...workingSpell.mana, [botCol]: workingSpell.mana[botCol] - 4 },
              pendingBombs: [
                ...workingSpell.pendingBombs,
                { square: bombSq, turnsLeft: 2, caster: botCol },
              ],
              quickSpellUsedThisTurn: true,
            };
            fireBotCutIn(
              'bombardment',
              { ru: 'БОМБАРДИРОВКА!', en: 'BOMBARDMENT!' },
              {
                ru: `Прицел на клетке ${bombSq}! Уведите фигуру за 2 хода!`,
                en: `Target locked on ${bombSq}! Evacuate within 2 turns!`,
              }
            );
          }
        } else if (
          // 7. Quick Spell: Freeze (5 mana) on enemy's strongest non-King piece
          !workingSpell.quickSpellUsedThisTurn &&
          workingSpell.mana[botCol] >= 5 &&
          Math.random() < (isArchmage ? 0.5 : 0.25)
        ) {
          const enemyTargets = Object.entries(parsed.pieces)
            .filter(
              ([sq, p]) =>
                p.color === humanCol &&
                p.type !== 'k' &&
                p.type !== 'p' &&
                !workingSpell.frozen.some((f) => f.square === sq)
            )
            .sort(([, a], [, b]) => {
              const order: Record<PieceRole, number> = { q: 5, r: 4, b: 3, n: 3, p: 1, k: 0 };
              return order[b.type] - order[a.type];
            });
          if (enemyTargets.length > 0) {
            const [freezeSq] = enemyTargets[0];
            workingSpell = {
              ...workingSpell,
              mana: { ...workingSpell.mana, [botCol]: workingSpell.mana[botCol] - 5 },
              frozen: [...workingSpell.frozen, { square: freezeSq, owner: humanCol }],
              quickSpellUsedThisTurn: true,
            };
            fireBotCutIn(
              'freeze',
              { ru: 'ЗАМОРОЗКА!', en: 'FROZEN!' },
              {
                ru: `Соперник заморозил вашу фигуру на ${freezeSq}!`,
                en: `Opponent froze your piece on ${freezeSq}!`,
              }
            );
          }
        } else if (
          // 8. Quick Spell: Shield (3 mana) on Archmage's Queen or Rook
          isArchmage &&
          !workingSpell.quickSpellUsedThisTurn &&
          workingSpell.mana[botCol] >= 3 &&
          Math.random() < 0.4
        ) {
          const myValuables = Object.entries(parsed.pieces)
            .filter(
              ([sq, p]) =>
                p.color === botCol &&
                (p.type === 'q' || p.type === 'r') &&
                !workingSpell.shielded.some((s) => s.square === sq)
            );
          if (myValuables.length > 0) {
            const [shieldSq] = myValuables[0];
            workingSpell = {
              ...workingSpell,
              mana: { ...workingSpell.mana, [botCol]: workingSpell.mana[botCol] - 3 },
              shielded: [...workingSpell.shielded, { square: shieldSq, owner: botCol }],
              quickSpellUsedThisTurn: true,
            };
            fireBotCutIn(
              'shield',
              { ru: 'ЩИТ АРХИМАГА!', en: 'AEGIS SHIELD!' },
              {
                ru: `Фигура соперника на ${shieldSq} защищена щитом на 1 ход!`,
                en: `Enemy piece on ${shieldSq} is shielded for 1 turn!`,
              }
            );
          }
        }

        const chosen = pickSpellBotMove(workingFen, workingSpell, isArchmage);
        if (chosen) {
          const res = executeSpellBoardMove(
            workingFen,
            chosen.from,
            chosen.to,
            workingSpell,
            chosen.promotion
          );
          if (res) {
            const nextMoves = [
              ...serializedMoves,
              {
                from: chosen.from,
                to: chosen.to,
                promotion: chosen.promotion,
                san: res.san,
                captured: res.captured,
              },
            ];
            spellStateRef.current = res.nextSpellState;
            setSpellState(res.nextSpellState);
            setSerializedMoves(nextMoves);
            setFensByPly([...fensByPly, res.nextFen]);
            setActivePly(nextMoves.length);
            if (res.winner) setPostGameModalDismissed(false);
            if (res.explodedSquares.length > 0) {
              setVfxEvent({
                id: Date.now() + Math.floor(Math.random() * 1000),
                kind: 'queen-capture',
                square: res.explodedSquares[0],
              });
            }
            if (res.revealedPeterKing) {
              fireBotCutIn(
                'peter-gambit',
                { ru: 'КОРОЛЬ РАСКРЫЛ СЕБЯ!', en: 'KING REVEALED!' },
                {
                  ru: 'Потайной король соперника сделал королевский ход и раскрылся!',
                  en: 'Enemy hidden King made a King move and broke disguise!',
                }
              );
            }
            playSoundForEvent({
              isOver: res.winner !== null,
              isCheck: res.san.includes('+'),
              isCastle: res.san.startsWith('O-O'),
              isCapture: Boolean(res.captured) || res.explodedSquares.length > 0,
            });
          }
        }
        setIsBotThinking(false);
      }, 420);
      return () => window.clearTimeout(timer);
    }

    // 1. Fog of War King-Hunter Bot
    if (effectiveModeId === 'fog-of-war') {
      const timer = window.setTimeout(() => {
        const chosen = pickFogBotMove(fenAtRequest, selectedBot.id);
        if (chosen) {
          commitExecutedMove(chosen.from, chosen.to, chosen.promotion);
        }
        setIsBotThinking(false);
      }, 320);
      return () => window.clearTimeout(timer);
    }

    // 1.5. Crazyhouse (Шведские шахматы) Bot — plays both moves and pocket drops!
    if (effectiveModeId === 'crazyhouse') {
      const pocketsNow = computeCrazyhousePockets(startFen, serializedMoves);
      const timer = window.setTimeout(() => {
        const chosen = pickCrazyhouseBotMove(fenAtRequest, pocketsNow);
        if (chosen) {
          if (chosen.kind === 'drop') {
            commitCrazyhouseDrop(chosen.piece, chosen.to);
          } else {
            commitExecutedMove(chosen.from, chosen.to, chosen.promotion);
          }
        }
        setIsBotThinking(false);
      }, 340);
      return () => window.clearTimeout(timer);
    }

    // 2. King of the Hill & Three-Check Variant-Aware Bot
    if (
      effectiveModeId === 'king-of-the-hill' ||
      effectiveModeId === 'three-check'
    ) {
      const timer = window.setTimeout(() => {
        const chosen = pickVariantBotMove(
          fenAtRequest,
          effectiveModeId,
          totalChecksDelivered
        );
        if (chosen) {
          commitExecutedMove(chosen.from, chosen.to, chosen.promotion);
        }
        setIsBotThinking(false);
      }, 340);
      return () => window.clearTimeout(timer);
    }

    // 3. Stockfish WASM Bots (Standard & Chess960) — including Evil Levy Coach with custom ELO!
    const getCoachSfConfig = (elo: number) => {
      if (elo <= 900) return { skillLevel: 0, contempt: 0, depth: 3 };
      if (elo <= 1300) return { skillLevel: 3, contempt: 5, depth: 5 };
      if (elo <= 1600) return { skillLevel: 6, contempt: 10, depth: 6 };
      if (elo <= 1900) return { skillLevel: 10, contempt: 15, depth: 8 };
      if (elo <= 2200) return { skillLevel: 14, contempt: 18, depth: 10 };
      return { skillLevel: 18, contempt: 20, movetimeMs: 650 };
    };
    const sfConfig =
      selectedBot.id === 'coach-evil-levy'
        ? getCoachSfConfig(coachElo)
        : STOCKFISH_BOT_CONFIG[selectedBot.id];
    if (sfConfig && sfBotRef.current) {
      const reqId = ++botReqIdRef.current;
      sfBotRef.current
        .getBotMove(fenAtRequest, sfConfig)
        .then((bestMove) => {
          if (botReqIdRef.current !== reqId) return;
          if (bestMove) {
            commitExecutedMove(bestMove.from, bestMove.to, bestMove.promotion);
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

    // 4. Berserk Worker Bot
    if (selectedBot.id === 'berserk-ai' && botWorkerRef.current) {
      const reqId = ++botReqIdRef.current;
      botMoveHandlerRef.current = (msg) => {
        if (msg.type !== 'BOT_MOVE_DONE' || msg.requestId !== reqId) return;
        if (botReqIdRef.current !== reqId) return;
        if (msg.move) {
          commitExecutedMove(
            msg.move.from,
            msg.move.to,
            msg.move.promotion as PieceRole | undefined
          );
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

    // 5. Starter Bots (Atlas / Pulse)
    const timer = window.setTimeout(() => {
      const chosen = pickStarterBotMove(fenAtRequest, selectedBot.id);
      if (chosen) {
        commitExecutedMove(chosen.from, chosen.to, chosen.promotion);
      }
      setIsBotThinking(false);
    }, 280);

    return () => window.clearTimeout(timer);
  }, [
    isOnlineMatch,
    activeTab,
    isAtLatestPly,
    isGameFinished,
    selectedBot,
    latestFen,
    playerColor,
    effectiveModeId,
    totalChecksDelivered,
    commitExecutedMove,
  ]);

  const startFreshLocalGame = useCallback(
    (
      initialFen: string,
      asColor: PieceColor,
      isCustom: boolean,
      modeOverride?: GameModeId
    ) => {
      const targetMode = modeOverride ?? selectedModeId;
      const actualFen =
        !isCustom && targetMode === 'chess960'
          ? generateChess960Fen()
          : initialFen;

      setActiveOnlineGame(null);
      setStartFen(actualFen);
      setIsCustomStartPosition(isCustom);
      setSerializedMoves([]);
      setFensByPly([actualFen]);
      setActivePly(0);
      setResignedSide(null);
      setPostGameModalDismissed(false);
      setUserArrows([]);
      setHighlights([]);
      setSpellState(createInitialSpellState());
      setActiveSpellId(null);
      setTeleportFirstSquare(null);
      setSpellCutIn(null);
      setPlayerColor(asColor);
      setOrientation(asColor);
      soundEngine.play('gameStart');
    },
    [selectedModeId]
  );

  const handleSelectModeAndStart = useCallback(
    (nextMode: GameModeId) => {
      setSelectedModeId(nextMode);
      if (nextMode === 'spell-chess' && selectedBot.styleTag !== 'human') {
        setSelectedBotId('spell-master');
      }
      startFreshLocalGame(STANDARD_START_FEN, playerColor, false, nextMode);
      setActiveTab('play');
    },
    [playerColor, selectedBot.styleTag, startFreshLocalGame]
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

      gameChannelRef.current
        ?.send({
          type: 'broadcast',
          event: 'game_sync',
          payload: {
            moves: serializedMoves,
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

    if (serializedMoves.length === 0) return;
    const loser: PieceColor =
      selectedBot.styleTag === 'human'
        ? parsePseudoFen(latestFen).turn
        : playerColor;
    setResignedSide(loser);
    setPostGameModalDismissed(false);
    soundEngine.play('gameOver');
  };

  const handleLaunchPostGameReview = () => {
    setPostGameModalDismissed(true);
    setShowEvalBar(true);
    setAnalysisMode('review');
    setActiveTab('analysis');
  };

  const handleUndoMove = () => {
    if (isOnlineMatch || serializedMoves.length === 0 || isGameFinished) return;

    const currentTurn = parsePseudoFen(latestFen).turn;
    const stepsBack =
      selectedBot.styleTag !== 'human' &&
      currentTurn === playerColor &&
      serializedMoves.length >= 2
        ? 2
        : 1;

    const nextLen = Math.max(0, serializedMoves.length - stepsBack);
    coachReqIdRef.current++;
    setCoachFeedback(null);
    setCoachThinking(false);
    setShowCoachArrow(false);
    setSerializedMoves((prev) => prev.slice(0, nextLen));
    setFensByPly((prev) => prev.slice(0, nextLen + 1));
    setActivePly(nextLen);
    soundEngine.play('move');
  };

  // ================= ONLINE LOBBY ACTIONS =================
  const resolveLobbyStartFen = () => {
    if (customLobbyFen !== STANDARD_START_FEN) return customLobbyFen;
    if (lobbyModeId === 'chess960') return generateChess960Fen();
    return STANDARD_START_FEN;
  };

  const handleChallengeUser = async (target: OnlinePresenceUser) => {
    if (!profile) return;
    const ch = await sendChallenge(
      profile,
      { userId: target.userId, username: target.username },
      lobbyColorPref,
      resolveLobbyStartFen(),
      lobbyModeId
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
    const room = await createInviteRoom(
      profile,
      lobbyColorPref,
      resolveLobbyStartFen(),
      lobbyModeId
    );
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

  const isEditorFenPlayable = useMemo(() => {
    if (selectedModeId === 'fog-of-war') {
      return checkMissingKingWinner(editorPieces) === null &&
        Object.values(editorPieces).some((p) => p.type === 'k' && p.color === 'w') &&
        Object.values(editorPieces).some((p) => p.type === 'k' && p.color === 'b');
    }
    return isPlayableStandardFen(editorFen);
  }, [editorFen, editorPieces, selectedModeId]);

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
    if (!isPlayableStandardFen(editorFen)) return;
    startFreshLocalGame(editorFen, playerColor, editorFen !== STANDARD_START_FEN, 'standard');
    setShowEvalBar(true);
    setActiveTab('analysis');
  };

  const handleQuickPlayWithBot = (botId: string) => {
    setActiveOnlineGame(null);
    setSelectedBotId(botId);
    setConstructorMode('bot');
    setActiveTab('bots');
  };

  const handleStartConstructedMatch = (
    botId: string,
    modeId: GameModeId,
    colorPref: ColorPreference
  ) => {
    const resolvedColor: PieceColor =
      colorPref === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : colorPref;
    setActiveOnlineGame(null);
    setSelectedBotId(botId);
    setSelectedModeId(modeId);
    if (botId === 'coach-evil-levy') {
      setCoachEnabled(true);
    }
    const baseFen =
      modeId === 'chess960' ? generateChess960Fen() : STANDARD_START_FEN;
    bossSideQueenStartSquaresRef.current = extractBossSideQueenStartSquares(
      baseFen,
      botId,
      resolvedColor
    );
    const initialFen = applyBotHandicapToFen(baseFen, botId, resolvedColor);
    startFreshLocalGame(initialFen, resolvedColor, false, modeId);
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
  const shouldShowEvalBar =
    (activeTab === 'analysis' && !(analysisMode === 'review' && isAnalyzing) && showEvalBar) ||
    isLocal2PEvalActive;
  const displayedPieces = isEditorMode ? editorPieces : playPieces;
  const material = useMemo(
    () => computeMaterialAndCaptures(displayedPieces),
    [displayedPieces]
  );

  const topColor: PieceColor = orientation === 'w' ? 'b' : 'w';
  const bottomColor: PieceColor = orientation;

  const crazyhousePockets = useMemo(
    () =>
      effectiveModeId === 'crazyhouse'
        ? computeCrazyhousePockets(startFen, serializedMoves.slice(0, activePly))
        : null,
    [effectiveModeId, startFen, serializedMoves, activePly]
  );

  const canPremoveNow =
    activeTab === 'play' &&
    !isEditorMode &&
    !isGameFinished &&
    isAtLatestPly &&
    (isOnlineMatch || selectedBot.styleTag !== 'human') &&
    latestTurn !== playerColor;

  const canDropForColor = (side: PieceColor): boolean => {
    if (
      isEditorMode ||
      activeTab !== 'play' ||
      effectiveModeId !== 'crazyhouse' ||
      isGameFinished ||
      !isAtLatestPly
    ) {
      return false;
    }
    if (latestTurn !== side) return false;
    if (isOnlineMatch || selectedBot.styleTag !== 'human') {
      return side === playerColor;
    }
    return true;
  };

  const dropTargets = useMemo(() => {
    if (!selectedDropPiece || effectiveModeId !== 'crazyhouse') return [];
    if (!canDropForColor(latestTurn)) return [];
    return getLegalCrazyhouseDropSquares(viewedFen, selectedDropPiece);
  }, [
    selectedDropPiece,
    effectiveModeId,
    latestTurn,
    viewedFen,
    isEditorMode,
    activeTab,
    isGameFinished,
    isAtLatestPly,
    isOnlineMatch,
    selectedBot.styleTag,
    playerColor,
  ]);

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

  const topChecksCount =
    effectiveModeId === 'three-check' ? checksDelivered[topColor] : 0;
  const bottomChecksCount =
    effectiveModeId === 'three-check' ? checksDelivered[bottomColor] : 0;

  const postGameModal =
    activeTab === 'play' &&
    isGameFinished &&
    !postGameModalDismissed &&
    (serializedMoves.length > 0 || isOnlineMatch)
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

  const isStudyBoardTab = activeTab === 'learn' || activeTab === 'openings';
  const boardContainerWidthClass = isEditorMode
    ? 'max-w-[min(100vw,calc(100dvh-305px))] lg:max-w-[min(calc(100dvh-148px),640px)]'
    : activeTab === 'learn'
    ? 'max-w-[min(100vw,calc(68dvh-116px))] lg:max-w-[min(calc(100dvh-148px),640px)]'
    : activeTab === 'openings'
    ? 'max-w-[min(100vw,calc(64dvh-120px))] lg:max-w-[min(calc(100dvh-148px),640px)]'
    : activeTab === 'analysis'
    ? 'max-w-[min(100vw,calc(100dvh-275px))] lg:max-w-[min(calc(100dvh-148px),640px)]'
    : activeTab === 'play' && coachEnabled && !isOnlineMatch
    ? 'max-w-[min(100vw,calc(100dvh-310px))] lg:max-w-[min(calc(100dvh-215px),600px)]'
    : 'max-w-[min(100vw,calc(100dvh-235px))] lg:max-w-[min(calc(100dvh-148px),640px)]';

  useEffect(() => {
    try {
      localStorage.setItem('chessplus_piece_theme', pieceTheme);
    } catch {
      // ignore
    }
  }, [pieceTheme]);

  useEffect(() => {
    try {
      localStorage.setItem('chessplus_edit_vfx', editVfxEnabled ? 'on' : 'off');
    } catch {
      // ignore
    }
  }, [editVfxEnabled]);

  // Trigger Chess-Edit VFX (capture shockwaves, sparks, check flash, castle beam, promotion, checkmate!)
  useEffect(() => {
    if (!editVfxEnabled || isEditorMode || serializedMoves.length === 0) {
      lastVfxSignatureRef.current = `${startFen}|${serializedMoves.length}`;
      return;
    }
    if (activePly !== serializedMoves.length) return;
    const sig = `${startFen}|${serializedMoves.length}`;
    if (sig === lastVfxSignatureRef.current) return;
    lastVfxSignatureRef.current = sig;

    const lastMove = serializedMoves[serializedMoves.length - 1];
    if (!lastMove) return;

    let kind: BoardVfxEvent['kind'] | null = null;
    let targetSquare = lastMove.to;

    if (lastMove.san.includes('#')) {
      kind = 'checkmate';
      targetSquare = kingInCheckSquare || lastMove.to;
    } else if (lastMove.promotion || lastMove.san.includes('=')) {
      kind = 'promotion';
    } else if (lastMove.san.includes('+')) {
      kind = 'check';
      targetSquare = kingInCheckSquare || lastMove.to;
    } else if (lastMove.captured === 'q') {
      kind = 'queen-capture';
    } else if (lastMove.san.startsWith('O-O')) {
      kind = 'castle';
    } else if (lastMove.captured || lastMove.san.includes('x')) {
      kind = 'capture';
    }

    if (!kind) return;
    const evId = Date.now() + Math.floor(Math.random() * 1000);
    setVfxEvent({ id: evId, kind, square: targetSquare });

    const timer = window.setTimeout(() => {
      setVfxEvent((curr) => (curr && curr.id === evId ? null : curr));
    }, 1550);
    return () => window.clearTimeout(timer);
  }, [editVfxEnabled, isEditorMode, startFen, serializedMoves, activePly, kingInCheckSquare]);

  // ================= SPELL CHESS PLAYER HANDLERS =================
  const triggerSpellCutIn = useCallback(
    (
      spellId: SpellId,
      caster: PieceColor,
      title: { ru: string; en: string },
      subtitle: { ru: string; en: string },
      image?: string
    ) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setSpellCutIn({ id, spellId, caster, title, subtitle, image });
      window.setTimeout(() => {
        setSpellCutIn((curr) => (curr && curr.id === id ? null : curr));
      }, 2150);
    },
    []
  );

  const spellTurnNow = useMemo(
    () => (effectiveModeId === 'spell-chess' ? parsePseudoFen(latestFen).turn : 'w'),
    [effectiveModeId, latestFen]
  );

  const spellCanAct =
    activeTab === 'play' &&
    effectiveModeId === 'spell-chess' &&
    !isOnlineMatch &&
    !isGameFinished &&
    isAtLatestPly &&
    (selectedBot.styleTag === 'human' || spellTurnNow === playerColor);

  const spellActiveColor: PieceColor =
    selectedBot.styleTag === 'human' ? spellTurnNow : playerColor;

  const spellCanCastExtraSquare = useMemo(() => {
    if (!spellCanAct || spellState.kingPocket[spellActiveColor]) return false;
    const pieces = parsePseudoFen(latestFen).pieces;
    const kSq = findKingSquare(pieces, spellActiveColor);
    return Boolean(kSq && getEdgeForSquare(kSq));
  }, [spellCanAct, spellState.kingPocket, spellActiveColor, latestFen]);

  const spellCanReturnPocketKing = useMemo(() => {
    const pocket = spellState.kingPocket[spellActiveColor];
    if (!spellCanAct || !pocket) return false;
    const pieces = parsePseudoFen(latestFen).pieces;
    return !pieces[pocket.anchorSquare];
  }, [spellCanAct, spellState.kingPocket, spellActiveColor, latestFen]);

  const spellTargetSquares = useMemo<string[]>(() => {
    if (!spellCanAct || !activeSpellId) return [];
    const pieces = parsePseudoFen(latestFen).pieces;
    const enemy: PieceColor = spellActiveColor === 'w' ? 'b' : 'w';
    const targets: string[] = [];

    if (activeSpellId === 'interrogate') {
      const enemyDisguised = spellState.peterDisguiseTurns[enemy] > 0;
      for (const [sq, p] of Object.entries(pieces)) {
        if (
          p.color === enemy &&
          (p.type === 'p' || (enemyDisguised && p.type === 'k'))
        ) {
          targets.push(sq);
        }
      }
    } else if (activeSpellId === 'freeze') {
      for (const [sq, p] of Object.entries(pieces)) {
        if (p.color === enemy && p.type !== 'k') targets.push(sq);
      }
    } else if (activeSpellId === 'shield') {
      for (const [sq, p] of Object.entries(pieces)) {
        if (p.color === spellActiveColor) targets.push(sq);
      }
    } else if (activeSpellId === 'summon-pawn') {
      const allowedRanks =
        spellActiveColor === 'w' ? ['2', '3', '4'] : ['5', '6', '7'];
      for (const f of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) {
        for (const r of allowedRanks) {
          const sq = `${f}${r}`;
          if (!pieces[sq]) targets.push(sq);
        }
      }
    } else if (activeSpellId === 'bombardment') {
      const bombed = new Set(spellState.pendingBombs.map((b) => b.square));
      for (const f of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) {
        for (const r of ['1', '2', '3', '4', '5', '6', '7', '8']) {
          const sq = `${f}${r}`;
          if (!bombed.has(sq)) targets.push(sq);
        }
      }
    } else if (activeSpellId === 'peter-gambit') {
      for (const [sq, p] of Object.entries(pieces)) {
        if (p.color === spellActiveColor && p.type === 'p') targets.push(sq);
      }
    } else if (activeSpellId === 'teleport') {
      for (const [sq, p] of Object.entries(pieces)) {
        if (
          p.color === spellActiveColor &&
          p.type !== 'k' &&
          sq !== teleportFirstSquare
        ) {
          targets.push(sq);
        }
      }
    }
    return targets;
  }, [
    spellCanAct,
    activeSpellId,
    latestFen,
    spellActiveColor,
    spellState.peterDisguiseTurns,
    spellState.pendingBombs,
    teleportFirstSquare,
  ]);

  const handleSelectSpell = useCallback(
    (spellId: SpellId) => {
      if (!spellCanAct) return;
      const def = SPELL_CATALOG.find((s) => s.id === spellId);
      if (!def || spellState.mana[spellActiveColor] < def.cost) return;
      if (def.category === 'quick' && spellState.quickSpellUsedThisTurn) return;

      const parsed = parsePseudoFen(latestFen);
      const enemy: PieceColor = spellActiveColor === 'w' ? 'b' : 'w';

      // Instant Spell 1: Extra Edge Square (Quick — keeps turn!)
      if (spellId === 'extra-square') {
        const kSq = findKingSquare(parsed.pieces, spellActiveColor);
        const edge = kSq ? getEdgeForSquare(kSq) : null;
        if (!kSq || !edge || spellState.kingPocket[spellActiveColor]) return;
        const nextPieces = { ...parsed.pieces };
        delete nextPieces[kSq];
        const nextFen = buildPseudoFenFromPieces(
          nextPieces,
          spellActiveColor,
          parsed.castling
        );
        const updatedFens = [...fensByPly];
        updatedFens[updatedFens.length - 1] = nextFen;
        setFensByPly(updatedFens);
        setSpellState((prev) => ({
          ...prev,
          mana: {
            ...prev.mana,
            [spellActiveColor]: prev.mana[spellActiveColor] - def.cost,
          },
          kingPocket: {
            ...prev.kingPocket,
            [spellActiveColor]: {
              color: spellActiveColor,
              anchorSquare: kSq,
              edge,
            },
          },
          quickSpellUsedThisTurn: true,
        }));
        setActiveSpellId(null);
        soundEngine.play('castle');
        triggerSpellCutIn(
          'extra-square',
          spellActiveColor,
          { ru: 'ЗАПАСНОЙ ВЫХОД (+1 ПОЛЕ)!', en: 'EXTRA ESCAPE SQUARE!' },
          {
            ru: `Король отступил с ${kSq} в запасную клетку за гранью доски!`,
            en: `King retreated off-board from ${kSq} to dodge checkmate!`,
          }
        );
        return;
      }

      // Instant Spell 2: Genghis Khan's Horde (Ultimate — spawns up to 8 temporary Knights on 3rd/6th rank!)
      if (spellId === 'genghis-horde') {
        const hordeRank = spellActiveColor === 'w' ? '3' : '6';
        const emptySquares = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
          .map((f) => `${f}${hordeRank}`)
          .filter((sq) => !parsed.pieces[sq]);
        if (emptySquares.length === 0) return;

        const nextPieces = { ...parsed.pieces };
        const addedKnights = emptySquares.map((sq) => {
          nextPieces[sq] = { color: spellActiveColor, type: 'n' as PieceRole };
          return { square: sq, owner: spellActiveColor };
        });
        const nextFen = buildPseudoFenFromPieces(nextPieces, enemy, parsed.castling);
        const nextMoves = [
          ...serializedMoves,
          { from: emptySquares[0], to: emptySquares[0], san: 'Чингисхан!' },
        ];
        setSpellState((prev) => {
          const next: SpellChessState = {
            ...prev,
            mana: {
              ...prev.mana,
              [spellActiveColor]: prev.mana[spellActiveColor] - def.cost,
            },
            tempHordeKnights: [...prev.tempHordeKnights, ...addedKnights],
            quickSpellUsedThisTurn: false,
          };
          spellStateRef.current = next;
          return next;
        });
        setSerializedMoves(nextMoves);
        setFensByPly([...fensByPly, nextFen]);
        setActivePly(nextMoves.length);
        setActiveSpellId(null);
        soundEngine.play('gameStart');
        triggerSpellCutIn(
          'genghis-horde',
          spellActiveColor,
          { ru: 'ДЕБЮТ ЧИНГИСХАНА!', en: "GENGHIS KHAN'S HORDE!" },
          {
            ru: `На ${hordeRank}-ю линию призвано ${emptySquares.length} коней Орды на 1 ход!`,
            en: `Summoned ${emptySquares.length} Horde Knights on rank ${hordeRank} for 1 turn!`,
          },
          './icons/spell-genghis.jpg'
        );
        return;
      }

      setActiveSpellId(spellId);
      setTeleportFirstSquare(null);
    },
    [
      spellCanAct,
      spellState,
      spellActiveColor,
      latestFen,
      fensByPly,
      serializedMoves,
      triggerSpellCutIn,
    ]
  );

  const handleCastSpellOnSquare = useCallback(
    (square: string) => {
      if (!spellCanAct || !activeSpellId) return;
      const def = SPELL_CATALOG.find((s) => s.id === activeSpellId);
      if (!def || spellState.mana[spellActiveColor] < def.cost) return;

      const parsed = parsePseudoFen(latestFen);
      const enemy: PieceColor = spellActiveColor === 'w' ? 'b' : 'w';

      if (activeSpellId === 'interrogate') {
        const piece = parsed.pieces[square];
        if (!piece || piece.color !== enemy) return;
        const foundKing = piece.type === 'k';
        setSpellState((prev) => ({
          ...prev,
          mana: {
            ...prev.mana,
            [spellActiveColor]: prev.mana[spellActiveColor] - def.cost,
          },
          peterDisguiseTurns: foundKing
            ? { ...prev.peterDisguiseTurns, [enemy]: 0 }
            : prev.peterDisguiseTurns,
          decoyKingSquare: foundKing
            ? { ...prev.decoyKingSquare, [enemy]: null }
            : prev.decoyKingSquare,
          verifiedNotKing: foundKing
            ? prev.verifiedNotKing
            : [...prev.verifiedNotKing, square],
          quickSpellUsedThisTurn: true,
        }));
        setActiveSpellId(null);
        soundEngine.play(foundKing ? 'check' : 'move');
        triggerSpellCutIn(
          'interrogate',
          spellActiveColor,
          foundKing
            ? { ru: 'КОРОЛЬ РАЗОБЛАЧЁН!!', en: 'KING UNMASKED!!' }
            : { ru: 'ДОПРОС: ОБЫЧНАЯ ПЕШКА', en: 'INSPECT: ORDINARY PAWN' },
          foundKing
            ? {
                ru: `На клетке ${square} скрывался король! Маскировка Петра I снята!`,
                en: `The disguised King was hiding on ${square}! Disguise broken!`,
              }
            : {
                ru: `Пешка на ${square} чиста — это не король.`,
                en: `Pawn on ${square} is clean—not the King.`,
              }
        );
        return;
      }

      if (activeSpellId === 'bombardment') {
        setSpellState((prev) => {
          const next: SpellChessState = {
            ...prev,
            mana: {
              ...prev.mana,
              [spellActiveColor]: prev.mana[spellActiveColor] - def.cost,
            },
            pendingBombs: [
              ...prev.pendingBombs,
              { square, turnsLeft: 2, caster: spellActiveColor },
            ],
            quickSpellUsedThisTurn: true,
          };
          spellStateRef.current = next;
          return next;
        });
        setActiveSpellId(null);
        soundEngine.play('check');
        triggerSpellCutIn(
          'bombardment',
          spellActiveColor,
          { ru: 'БОМБАРДИРОВКА!', en: 'BOMBARDMENT!' },
          {
            ru: `Клетка ${square} взорвётся через 2 хода соперника — пора уходить!`,
            en: `Square ${square} detonates in 2 turns—evacuate now!`,
          },
          './icons/spell-bombardment.jpg'
        );
        return;
      }

      if (activeSpellId === 'peter-gambit') {
        const kSq = findKingSquare(parsed.pieces, spellActiveColor);
        const chosenPawn = parsed.pieces[square];
        if (
          !kSq ||
          spellStateRef.current.kingPocket[spellActiveColor] ||
          !chosenPawn ||
          chosenPawn.color !== spellActiveColor ||
          chosenPawn.type !== 'p'
        ) {
          return;
        }
        const nextPieces = { ...parsed.pieces };
        nextPieces[square] = { color: spellActiveColor, type: 'k' };
        nextPieces[kSq] = { color: spellActiveColor, type: 'p' };
        const nextCastling =
          parsed.castling.replace(spellActiveColor === 'w' ? /[KQ]/g : /[kq]/g, '') || '-';
        const nextFen = buildPseudoFenFromPieces(nextPieces, enemy, nextCastling);
        const nextMoves = [
          ...serializedMoves,
          { from: kSq, to: kSq, san: 'Пётр I!' },
        ];
        setSpellState((prev) => {
          const next: SpellChessState = {
            ...prev,
            mana: {
              ...prev.mana,
              [spellActiveColor]: prev.mana[spellActiveColor] - def.cost,
            },
            peterDisguiseTurns: {
              ...prev.peterDisguiseTurns,
              [spellActiveColor]: 4,
            },
            decoyKingSquare: {
              ...prev.decoyKingSquare,
              [spellActiveColor]: kSq,
            },
            quickSpellUsedThisTurn: false,
          };
          spellStateRef.current = next;
          return next;
        });
        setSerializedMoves(nextMoves);
        setFensByPly([...fensByPly, nextFen]);
        setActivePly(nextMoves.length);
        setActiveSpellId(null);
        soundEngine.play('gameStart');
        triggerSpellCutIn(
          'peter-gambit',
          spellActiveColor,
          { ru: 'ДЕБЮТ ПЕТРА I!', en: "PETER I'S GAMBIT!" },
          {
            ru: 'Король тайно поменялся с выбранной пешкой! Может ходить как король, но раскроет себя.',
            en: 'King swapped with your chosen Pawn! Can move as King, but doing so reveals him.',
          },
          './icons/spell-peter1.jpg'
        );
        return;
      }

      if (activeSpellId === 'freeze') {
        setSpellState((prev) => {
          const next: SpellChessState = {
            ...prev,
            mana: {
              ...prev.mana,
              [spellActiveColor]: prev.mana[spellActiveColor] - def.cost,
            },
            frozen: [...prev.frozen, { square, owner: enemy }],
            quickSpellUsedThisTurn: true,
          };
          spellStateRef.current = next;
          return next;
        });
        setActiveSpellId(null);
        soundEngine.play('capture');
        triggerSpellCutIn(
          'freeze',
          spellActiveColor,
          { ru: 'ЗАМОРОЗКА!', en: 'FROZEN!' },
          {
            ru: `Фигура на ${square} заморожена на 1 ход!`,
            en: `Enemy piece on ${square} is frozen for 1 turn!`,
          }
        );
        return;
      }

      if (activeSpellId === 'shield') {
        setSpellState((prev) => {
          const next: SpellChessState = {
            ...prev,
            mana: {
              ...prev.mana,
              [spellActiveColor]: prev.mana[spellActiveColor] - def.cost,
            },
            shielded: [...prev.shielded, { square, owner: spellActiveColor }],
            quickSpellUsedThisTurn: true,
          };
          spellStateRef.current = next;
          return next;
        });
        setActiveSpellId(null);
        soundEngine.play('castle');
        triggerSpellCutIn(
          'shield',
          spellActiveColor,
          { ru: 'ЩИТ АКТИВИРОВАН!', en: 'AEGIS SHIELD!' },
          {
            ru: `Фигура на ${square} неуязвима до вашего следующего хода!`,
            en: `Your piece on ${square} cannot be captured this turn!`,
          }
        );
        return;
      }

      if (activeSpellId === 'summon-pawn') {
        if (parsed.pieces[square]) return;
        const nextPieces = {
          ...parsed.pieces,
          [square]: { color: spellActiveColor, type: 'p' as PieceRole },
        };
        const nextFen = buildPseudoFenFromPieces(nextPieces, enemy, parsed.castling);
        const nextMoves = [
          ...serializedMoves,
          { from: square, to: square, san: `+P@${square}` },
        ];
        setSpellState((prev) => ({
          ...prev,
          mana: {
            ...prev.mana,
            [spellActiveColor]: prev.mana[spellActiveColor] - def.cost,
          },
          quickSpellUsedThisTurn: false,
        }));
        setSerializedMoves(nextMoves);
        setFensByPly([...fensByPly, nextFen]);
        setActivePly(nextMoves.length);
        setActiveSpellId(null);
        soundEngine.play('castle');
        triggerSpellCutIn(
          'summon-pawn',
          spellActiveColor,
          { ru: 'ПРИЗЫВ ПЕШКИ!', en: 'PAWN SUMMONED!' },
          {
            ru: `Новая пешка появилась на ${square}!`,
            en: `A fresh Pawn materialized on ${square}!`,
          }
        );
        return;
      }

      if (activeSpellId === 'teleport') {
        if (!teleportFirstSquare) {
          setTeleportFirstSquare(square);
          return;
        }
        const p1 = parsed.pieces[teleportFirstSquare];
        const p2 = parsed.pieces[square];
        if (!p1 || !p2) return;
        const nextPieces = {
          ...parsed.pieces,
          [teleportFirstSquare]: p2,
          [square]: p1,
        };
        const nextFen = buildPseudoFenFromPieces(nextPieces, enemy, parsed.castling);
        const nextMoves = [
          ...serializedMoves,
          { from: teleportFirstSquare, to: square, san: `⇄${square}` },
        ];
        setSpellState((prev) => ({
          ...prev,
          mana: {
            ...prev.mana,
            [spellActiveColor]: prev.mana[spellActiveColor] - def.cost,
          },
          quickSpellUsedThisTurn: false,
        }));
        setSerializedMoves(nextMoves);
        setFensByPly([...fensByPly, nextFen]);
        setActivePly(nextMoves.length);
        setActiveSpellId(null);
        setTeleportFirstSquare(null);
        soundEngine.play('castle');
        triggerSpellCutIn(
          'teleport',
          spellActiveColor,
          { ru: 'ТЕЛЕПОРТ!', en: 'TELEPORT SWAP!' },
          {
            ru: `Фигуры на ${teleportFirstSquare} и ${square} поменялись местами!`,
            en: `Swapped pieces between ${teleportFirstSquare} and ${square}!`,
          }
        );
      }
    },
    [
      spellCanAct,
      activeSpellId,
      spellState.mana,
      spellActiveColor,
      latestFen,
      serializedMoves,
      fensByPly,
      teleportFirstSquare,
      triggerSpellCutIn,
    ]
  );

  const handleReturnPocketKing = useCallback(() => {
    const pocket = spellState.kingPocket[spellActiveColor];
    if (!spellCanAct || !pocket) return;
    const parsed = parsePseudoFen(latestFen);
    if (parsed.pieces[pocket.anchorSquare]) return;
    const enemy: PieceColor = spellActiveColor === 'w' ? 'b' : 'w';
    const nextPieces = {
      ...parsed.pieces,
      [pocket.anchorSquare]: { color: spellActiveColor, type: 'k' as PieceRole },
    };
    const nextFen = buildPseudoFenFromPieces(nextPieces, enemy, parsed.castling);
    const nextMoves = [
      ...serializedMoves,
      { from: pocket.anchorSquare, to: pocket.anchorSquare, san: `K${pocket.anchorSquare}!` },
    ];
    setSpellState((prev) => ({
      ...prev,
      kingPocket: { ...prev.kingPocket, [spellActiveColor]: null },
      quickSpellUsedThisTurn: false,
    }));
    setSerializedMoves(nextMoves);
    setFensByPly([...fensByPly, nextFen]);
    setActivePly(nextMoves.length);
    soundEngine.play('castle');
  }, [spellState.kingPocket, spellActiveColor, spellCanAct, latestFen, serializedMoves, fensByPly]);

  return (
    <PieceThemeContext.Provider value={pieceTheme}>
    <div className="studio-canvas h-[100dvh] w-full flex flex-col lg:flex-row text-zinc-900 dark:text-zinc-100 overflow-hidden">
      {/* Spell Chess Cinematic Cut-In Overlay (Peter I scepter slam + skill banners!) */}
      <SpellCutInOverlay event={spellCutIn} language={language} />
      {/* Global Incoming Challenge Toast */}
      <IncomingChallengeToast
        challenge={incomingChallenge}
        language={language}
        t={t}
        onAccept={handleAcceptIncomingChallenge}
        onDecline={handleDeclineIncomingChallenge}
      />

      {/* PWA Offline Status Badge */}
      {!pwa.isOnline && (
        <div className="fixed bottom-16 lg:bottom-4 left-1/2 -translate-x-1/2 z-40 px-3 py-1.5 rounded-full bg-zinc-900/95 dark:bg-zinc-100/95 text-white dark:text-zinc-900 text-[11px] font-semibold shadow-lg flex items-center gap-1.5 pointer-events-none">
          <WifiOff className="w-3.5 h-3.5 text-amber-400 dark:text-amber-600" />
          <span>
            {language === 'ru'
              ? 'Офлайн-режим • Боты, задачи и Stockfish работают'
              : 'Offline mode • Bots, puzzles & Stockfish active'}
          </span>
        </div>
      )}

      {/* PWA GitHub Auto-Update Toast */}
      {pwa.updateAvailable && (
        <div className="motion-enter glass-surface fixed bottom-16 lg:bottom-4 right-4 z-50 rounded-2xl border-emerald-500/40 p-3 flex items-center gap-3 max-w-[min(92vw,360px)]">
          <div className="w-9 h-9 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <RefreshCw className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold">
              {language === 'ru' ? 'Доступно обновление Chess+' : 'Chess+ Update Ready'}
            </div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {language === 'ru'
                ? 'Загружена новая версия с GitHub'
                : 'A new version from GitHub is ready'}
            </div>
          </div>
          <button
            type="button"
            onClick={pwa.applyUpdate}
            className="btn-editorial-primary px-3 py-1.5 rounded-xl text-xs font-bold shrink-0"
          >
            {language === 'ru' ? 'Обновить' : 'Update'}
          </button>
        </div>
      )}

      {/* PWA One-Click Install Pill (Android / Windows / Mac) */}
      {pwa.canInstall && !pwa.isStandalone && !installBannerDismissed && !pwa.updateAvailable && (
        <div className="motion-enter glass-surface fixed bottom-16 lg:bottom-4 left-4 lg:left-[92px] z-40 rounded-2xl px-3 py-2 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              pwa.promptInstall().catch(() => {});
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5B4FE0] dark:text-[#CBB7FF] hover:opacity-80 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>
              {language === 'ru' ? 'Установить приложение' : 'Install Chess+ App'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setInstallBannerDismissed(true)}
            className="p-0.5 rounded-full text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            aria-label="Close"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Chessiks Bot Victory Reward Toast */}
      {chessiksToast && (
        <div className="fixed top-14 lg:top-4 left-1/2 -translate-x-1/2 z-50 w-[min(92vw,420px)] rounded-2xl bg-white dark:bg-[#101118] border border-[#5B4FE0]/25 dark:border-[#DE8B5C]/35 shadow-2xl p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#D2F66A] text-[#111218] dark:bg-[#DE8B5C]/20 dark:text-[#F4B084] flex items-center justify-center shrink-0">
              <Coins className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                  {t.chessiks.winRewardTitle}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-[#D2F66A] text-[#111218] dark:bg-[#DE8B5C] dark:text-[#07070A]">
                  +{chessiksToast.amount} {t.chessiks.name}
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                {chessiksToast.isGuestPrompt
                  ? t.chessiks.guestWinHint
                  : chessiksToast.unlockedAvatarName
                  ? `${chessiksToast.unlockedAvatarName} • ${t.chessiks.balanceLabel}: ${chessiksToast.newBalance}`
                  : `${chessiksToast.botName} • ${t.chessiks.balanceLabel}: ${chessiksToast.newBalance}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {chessiksToast.isGuestPrompt && (
              <button
                type="button"
                onClick={() => {
                  setChessiksToast(null);
                  setActiveTab('online');
                }}
                className="btn-editorial-primary px-3 py-1.5 rounded-full text-[11px] font-semibold"
              >
                {t.chessiks.openAccountBtn}
              </button>
            )}
            <button
              type="button"
              onClick={() => setChessiksToast(null)}
              className="p-1 rounded-full text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Top Header (Mobile) / Left Sidebar (Desktop) */}
      <LeftSidebar
        activeTab={activeTab}
        onSelectTab={handleNavigateTab}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        language={language}
        onToggleLanguage={() => setLanguage((prev) => (prev === 'ru' ? 'en' : 'ru'))}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((v) => !v)}
        boardTheme={boardTheme}
        onSelectBoardTheme={setBoardTheme}
        unlockedItems={unlockedItems}
        onOpenConstructorMode={(mode) => {
          setConstructorMode(mode);
          handleNavigateTab('bots');
        }}
        t={t}
        onlineCount={onlineUsers.length}
        hasIncomingChallenge={Boolean(incomingChallenge)}
        username={profile?.username || null}
        avatarId={avatarId}
        chessiks={profile ? profile.chessiks : null}
      />

      {/* VIEW 1: INITIAL HOME HUB */}
      {activeTab === 'home' ? (
        <HomeDashboard
          language={language}
          boardTheme={boardTheme}
          t={t}
          selectedBotId={selectedBotId}
          onNavigate={handleNavigateTab}
          onQuickPlayWithBot={handleQuickPlayWithBot}
          onQuickPlayMode={handleSelectModeAndStart}
          onShowModeRules={setRulesModalModeId}
          onQuickLoadFen={handleQuickLoadFen}
        />
      ) : activeTab === 'online' ? (
        /* VIEW 2: LIVE ONLINE LOBBY & ACCOUNT HUB */
        <OnlineLobby
          language={language}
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
          lobbyModeId={lobbyModeId}
          onChangeLobbyModeId={setLobbyModeId}
          onShowModeRules={setRulesModalModeId}
          customLobbyFen={customLobbyFen}
          onResetCustomLobbyFen={() => setCustomLobbyFen(STANDARD_START_FEN)}
          onNavigate={handleNavigateTab}
          onChallengeUser={handleChallengeUser}
          onCancelOutgoingChallenge={handleCancelOutgoingChallenge}
          onCreateInviteRoom={handleCreateInviteRoom}
          onCancelWaitingRoom={handleCancelWaitingRoom}
          onJoinRoomByCode={handleJoinRoomByCode}
          onReturnToActiveMatch={() => setActiveTab('play')}
        />
      ) : activeTab === 'personalize' ? (
        /* VIEW 3: MODULAR PERSONALIZATION & SKINS HUB */
        <PersonalizationHub
          language={language}
          theme={theme}
          onSelectTheme={setTheme}
          boardTheme={boardTheme}
          onSelectBoardTheme={setBoardTheme}
          pieceTheme={pieceTheme}
          onSelectPieceTheme={setPieceTheme}
          avatarId={avatarId}
          onSelectAvatar={handleSelectAvatar}
          unlockedItems={unlockedItems}
          onPurchaseBoardTheme={handlePurchaseBoardTheme}
          onPurchaseAvatar={handlePurchaseAvatar}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((v) => !v)}
          editVfxEnabled={editVfxEnabled}
          onToggleEditVfx={() => setEditVfxEnabled((v) => !v)}
          onToggleLanguage={() => setLanguage((prev) => (prev === 'ru' ? 'en' : 'ru'))}
          profile={profile}
          t={t}
          onNavigate={handleNavigateTab}
          onChallengeBot={(botId) => {
            setActiveOnlineGame(null);
            setSelectedBotId(botId);
            setConstructorMode('bot');
            setActiveTab('bots');
          }}
        />
      ) : (
        /* VIEW 3: BOARD WORKSPACE + RIGHT PANEL */
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden min-w-0">
          <main
            className={`${
              isCatalogTab ? 'hidden lg:flex' : 'flex'
            } flex-1 min-h-0 flex-col items-center justify-center px-0 py-0.5 sm:p-4 lg:p-6 min-w-0 overflow-hidden`}
          >
            <div className={`w-full ${boardContainerWidthClass} flex flex-col gap-1 sm:gap-2`}>
              {/* Desktop Status Strip */}
              <div className="hidden lg:flex items-center justify-between px-1 gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => !isOnlineMatch && setActiveTab('modes')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border transition ${
                      isEditorMode
                        ? 'bg-amber-500/10 border-amber-500/25 text-amber-700 dark:text-amber-400'
                        : activeTab === 'analysis'
                        ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-400'
                        : effectiveModeId !== 'standard'
                        ? 'bg-rose-500/10 border-rose-500/25 text-rose-700 dark:text-rose-300 hover:bg-rose-500/15'
                        : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400'
                    }`}
                  >
                    <Compass className="w-3 h-3" />
                    <span>
                      {isEditorMode
                        ? t.status.editorActive
                        : activeTab === 'analysis'
                        ? t.status.analysisActive
                        : activeModeDef.name[language]}
                    </span>
                  </button>

                  {!isEditorMode && activeTab !== 'analysis' && (
                    <button
                      type="button"
                      onClick={() => setRulesModalModeId(effectiveModeId)}
                      title={t.modesView.rulesHintTooltip}
                      aria-label={`${t.modesView.rulesHintTooltip}: ${activeModeDef.name[language]}`}
                      className="w-6 h-6 rounded-full inline-flex items-center justify-center bg-[#EFEDFC] text-[#5B4FE0] hover:bg-[#5B4FE0] hover:text-white dark:bg-white/[0.07] dark:text-[#CBB7FF] dark:hover:bg-[#CBB7FF]/20 transition"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {!isEditorMode && isOnlineMatch && (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      {t.online.onlineMatchBadge}
                    </span>
                  )}

                  {!isEditorMode && !isOnlineMatch && selectedBot.id === 'queen-boss' && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                        serializedMoves.length < 20
                          ? 'bg-rose-500/10 text-rose-600 dark:text-rose-300 border-rose-500/25'
                          : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                      }`}
                    >
                      {serializedMoves.length < 20
                        ? language === 'ru'
                          ? `3Q → R через ${Math.ceil((20 - serializedMoves.length) / 2)} ход.`
                          : `3Q → R in ${Math.ceil((20 - serializedMoves.length) / 2)} moves`
                        : language === 'ru'
                        ? 'Боковые ферзи → Ладьи'
                        : 'Side Queens → Rooks'}
                    </span>
                  )}

                  {!isEditorMode && isCustomStartPosition && (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                      {t.status.sandboxPosition}
                    </span>
                  )}

                  {!isEditorMode && activeTab === 'play' && !isAtLatestPly && (
                    <button
                      type="button"
                      onClick={() => setActivePly(serializedMoves.length)}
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

              {/* Mobile Horizontal Move Ribbon (hidden in Learn/Puzzles so board gets full height) */}
              {activeTab !== 'learn' && (
                <MobileTopRibbon
                  activeTab={activeTab}
                  language={language}
                  t={t}
                  isOnlineMatch={isOnlineMatch}
                  moveHistory={displayedMoveHistory}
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
              )}

              {/* Evil Levy Live Coach Commentary Banner (visible on BOTH mobile & desktop!) */}
              {activeTab === 'play' && coachEnabled && !isOnlineMatch && (
                <div className="motion-enter glass-surface mx-1.5 sm:mx-0 rounded-xl sm:rounded-2xl border-rose-500/25 dark:border-rose-400/20 px-2.5 py-1.5 sm:py-2 flex items-start gap-2.5">
                  <img
                    src="./icons/coach-evil-levy.jpg"
                    alt="Evil Levy"
                    className="w-9 h-9 rounded-xl object-cover ring-1 ring-rose-500/40 shrink-0 mt-0.5"
                  />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-bold text-zinc-900 dark:text-zinc-100">
                          Evil Levy
                          {selectedBot.id === 'coach-evil-levy' ? ` (${coachElo})` : ''}
                        </span>
                        {coachThinking ? (
                          <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400 animate-pulse">
                            {language === 'ru' ? 'Оцениваю ход…' : 'Analyzing…'}
                          </span>
                        ) : coachFeedback ? (
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                              coachFeedback.verdict === 'best'
                                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                : coachFeedback.verdict === 'good'
                                ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
                                : coachFeedback.verdict === 'inaccuracy'
                                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                                : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {coachFeedback.playedSan} •{' '}
                            {coachFeedback.verdict === 'best'
                              ? language === 'ru'
                                ? 'Сильнейший'
                                : 'Best'
                              : coachFeedback.verdict === 'good'
                              ? language === 'ru'
                                ? 'Хорошо'
                                : 'Good'
                              : coachFeedback.verdict === 'inaccuracy'
                              ? language === 'ru'
                                ? 'Неточность'
                                : 'Inaccuracy'
                              : coachFeedback.verdict === 'mistake'
                              ? language === 'ru'
                                ? 'Ошибка'
                                : 'Mistake'
                              : language === 'ru'
                              ? 'Зевок!'
                              : 'Blunder!'}
                          </span>
                        ) : null}
                      </div>
                      {coachFeedback?.bestMoveFrom && coachFeedback?.bestMoveTo && (
                        <button
                          type="button"
                          onClick={() => setShowCoachArrow((v) => !v)}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border transition ${
                            showCoachArrow
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                              : 'border-zinc-200 dark:border-white/10 text-zinc-500 dark:text-zinc-400'
                          }`}
                        >
                          {language === 'ru'
                            ? `Лучший: ${coachFeedback.bestMoveSan}`
                            : `Best: ${coachFeedback.bestMoveSan}`}
                        </button>
                      )}
                    </div>
                    <div className="max-h-[96px] overflow-y-auto lg:max-h-none space-y-0.5 pr-0.5">
                      <p className="text-[11px] sm:text-xs text-zinc-800 dark:text-zinc-200 leading-snug font-medium">
                        {coachFeedback
                          ? coachFeedback.comment[language]
                          : language === 'ru'
                          ? 'Делай ход — я разберу каждое твоё решение в стиле GothamChess и подскажу лучший план!'
                          : 'Make your move — I’ll roast blunders, hype up brilliance, and guide your plan!'}
                      </p>
                      {coachFeedback && (
                        <p className="text-[10px] sm:text-[11px] text-zinc-500 dark:text-zinc-400 leading-snug">
                          {coachFeedback.plan[language]}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Top Player Strip */}
              <div
                className={`${
                  isEditorMode || isStudyBoardTab ? 'hidden lg:flex' : 'flex'
                } mx-1.5 sm:mx-0 items-center justify-between px-2.5 sm:px-3.5 py-1 sm:py-2 rounded-xl sm:rounded-2xl bg-[#F5F4FC] dark:bg-[#101118] border border-indigo-500/15 dark:border-white/[0.08] shadow-sm`}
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
                    {effectiveModeId === 'three-check' && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-orange-500/15 text-orange-600 dark:text-orange-400">
                        <Flame className="w-3 h-3" />
                        {topChecksCount}/3
                      </span>
                    )}
                    {topProfile.thinking && (
                      <span className="inline-block w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {!isEditorMode && effectiveModeId === 'crazyhouse' && crazyhousePockets ? (
                    <div className="flex items-center gap-1">
                      {POCKET_PIECE_ORDER.map((role) => {
                        const count = crazyhousePockets[topColor][role];
                        if (count <= 0) return null;
                        const clickable = canDropForColor(topColor);
                        const isPicked = clickable && selectedDropPiece === role;
                        return (
                          <button
                            key={role}
                            type="button"
                            disabled={!clickable}
                            onClick={() =>
                              setSelectedDropPiece((prev) => (prev === role ? null : role))
                            }
                            className={`relative w-7 h-7 rounded-lg flex items-center justify-center border transition ${
                              isPicked
                                ? 'border-emerald-500 bg-emerald-500/20 ring-2 ring-emerald-500/40'
                                : clickable
                                ? 'border-indigo-500/30 bg-white dark:bg-zinc-900 hover:border-emerald-500 cursor-pointer'
                                : 'border-zinc-200 dark:border-white/[0.08] bg-white/60 dark:bg-black/30 opacity-80'
                            }`}
                          >
                            <PieceSvg piece={{ color: topColor, type: role }} className="w-5 h-5" />
                            {count > 1 && (
                              <span className="absolute -top-1 -right-1 px-1 rounded-full text-[9px] font-mono font-bold bg-[#5B4FE0] text-white">
                                {count}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <>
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
                    </>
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
                    visibleSquares={fogVisibleSquares}
                    showHillZones={effectiveModeId === 'king-of-the-hill'}
                    canPremove={canPremoveNow}
                    premoveColor={playerColor}
                    queuedPremove={queuedPremove}
                    onSetPremove={setQueuedPremove}
                    dropTargets={dropTargets}
                    onDropPieceOnSquare={(sq) => {
                      if (selectedDropPiece) {
                        commitCrazyhouseDrop(selectedDropPiece, sq);
                      }
                    }}
                    disabled={
                      activeTab === 'play' &&
                      !isOnlineMatch &&
                      isBotThinking &&
                      !canPremoveNow
                    }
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
                    vfxEvent={editVfxEnabled ? vfxEvent : null}
                    language={language}
                    spellFrozenSquares={
                      effectiveModeId === 'spell-chess'
                        ? spellState.frozen.map((f) => f.square)
                        : []
                    }
                    spellShieldedSquares={
                      effectiveModeId === 'spell-chess'
                        ? spellState.shielded.map((s) => s.square)
                        : []
                    }
                    spellDisguisedColors={
                      effectiveModeId === 'spell-chess'
                        ? (['w', 'b'] as PieceColor[]).filter(
                            (c) => spellState.peterDisguiseTurns[c] > 0
                          )
                        : []
                    }
                    spellDecoyKingSquares={
                      effectiveModeId === 'spell-chess'
                        ? (['w', 'b'] as PieceColor[])
                            .map((c) => spellState.decoyKingSquare[c])
                            .filter((sq): sq is string => Boolean(sq))
                        : []
                    }
                    spellViewerColor={
                      effectiveModeId === 'spell-chess' ? spellActiveColor : null
                    }
                    spellVerifiedNotKing={
                      effectiveModeId === 'spell-chess' ? spellState.verifiedNotKing : []
                    }
                    spellTargetSquares={
                      effectiveModeId === 'spell-chess' ? spellTargetSquares : []
                    }
                    spellTeleportSelected={
                      effectiveModeId === 'spell-chess' ? teleportFirstSquare : null
                    }
                    spellKingPockets={
                      effectiveModeId === 'spell-chess'
                        ? (['w', 'b'] as PieceColor[])
                            .map((c) => spellState.kingPocket[c])
                            .filter((kp): kp is NonNullable<typeof kp> => Boolean(kp))
                            .map((kp) => ({
                              color: kp.color,
                              anchorSquare: kp.anchorSquare,
                            }))
                        : []
                    }
                    spellPendingBombs={
                      effectiveModeId === 'spell-chess'
                        ? spellState.pendingBombs.map((b) => ({
                            square: b.square,
                            turnsLeft: b.turnsLeft,
                          }))
                        : []
                    }
                    spellHordeSquares={
                      effectiveModeId === 'spell-chess'
                        ? spellState.tempHordeKnights.map((h) => h.square)
                        : []
                    }
                    onCastSpellOnSquare={
                      effectiveModeId === 'spell-chess'
                        ? handleCastSpellOnSquare
                        : undefined
                    }
                  />
                </div>
              </div>

              {/* Spell Chess Mana & 7-Spell Deck Bar */}
              {activeTab === 'play' &&
                effectiveModeId === 'spell-chess' &&
                !isOnlineMatch && (
                  <SpellBar
                    language={language}
                    spellState={spellState}
                    activeColor={spellActiveColor}
                    canAct={spellCanAct}
                    canCastExtraSquare={spellCanCastExtraSquare}
                    activeSpellId={activeSpellId}
                    teleportFirstSquare={teleportFirstSquare}
                    onSelectSpell={handleSelectSpell}
                    onCancelSpell={() => {
                      setActiveSpellId(null);
                      setTeleportFirstSquare(null);
                    }}
                    onReturnPocketKing={handleReturnPocketKing}
                    canReturnPocketKing={spellCanReturnPocketKing}
                  />
                )}

              {/* Bottom Player Strip */}
              <div
                className={`${
                  isStudyBoardTab ? 'hidden lg:flex' : 'flex'
                } mx-1.5 sm:mx-0 items-center justify-between px-2.5 sm:px-3.5 py-1 sm:py-2 rounded-xl sm:rounded-2xl bg-[#F5F4FC] dark:bg-[#101118] border border-indigo-500/15 dark:border-white/[0.08] shadow-sm`}
              >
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
                    {!isEditorMode && effectiveModeId === 'three-check' && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-orange-500/15 text-orange-600 dark:text-orange-400">
                        <Flame className="w-3 h-3" />
                        {bottomChecksCount}/3
                      </span>
                    )}
                  </div>

                  {!isEditorMode && effectiveModeId === 'crazyhouse' && crazyhousePockets ? (
                    <div className="flex items-center gap-1 ml-1">
                      {POCKET_PIECE_ORDER.map((role) => {
                        const count = crazyhousePockets[bottomColor][role];
                        if (count <= 0) return null;
                        const clickable = canDropForColor(bottomColor);
                        const isPicked = clickable && selectedDropPiece === role;
                        return (
                          <button
                            key={role}
                            type="button"
                            disabled={!clickable}
                            onClick={() =>
                              setSelectedDropPiece((prev) => (prev === role ? null : role))
                            }
                            className={`relative w-7 h-7 rounded-lg flex items-center justify-center border transition ${
                              isPicked
                                ? 'border-emerald-500 bg-emerald-500/20 ring-2 ring-emerald-500/40'
                                : clickable
                                ? 'border-indigo-500/30 bg-white dark:bg-zinc-900 hover:border-emerald-500 cursor-pointer'
                                : 'border-zinc-200 dark:border-white/[0.08] bg-white/60 dark:bg-black/30 opacity-80'
                            }`}
                          >
                            <PieceSvg piece={{ color: bottomColor, type: role }} className="w-5 h-5" />
                            {count > 1 && (
                              <span className="absolute -top-1 -right-1 px-1 rounded-full text-[9px] font-mono font-bold bg-[#5B4FE0] text-white">
                                {count}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ) : !isEditorMode && (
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
                  {!isEditorMode && effectiveModeId !== 'standard' && (
                    <button
                      type="button"
                      onClick={() => setRulesModalModeId(effectiveModeId)}
                      title={t.modesView.rulesHintTooltip}
                      className="lg:hidden inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#5B4FE0]/12 text-[#5B4FE0] dark:bg-[#CBB7FF]/15 dark:text-[#CBB7FF]"
                    >
                      <span>{activeModeDef.name[language]}</span>
                      <HelpCircle className="w-3 h-3 shrink-0" />
                    </button>
                  )}

                  {!isEditorMode && (
                    <span
                      className={`lg:hidden text-[11px] font-semibold mr-0.5 ${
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
                moveHistory={displayedMoveHistory}
                activePly={activePly}
                isGameFinished={isGameFinished}
                onStepToPly={setActivePly}
                onNewGame={() => {
              const baseFen =
                effectiveModeId === 'chess960'
                  ? generateChess960Fen()
                  : STANDARD_START_FEN;
              bossSideQueenStartSquaresRef.current = extractBossSideQueenStartSquares(
                baseFen,
                selectedBot.id,
                playerColor
              );
              const nextFen = applyBotHandicapToFen(
                baseFen,
                selectedBot.id,
                playerColor
              );
              startFreshLocalGame(nextFen, playerColor, false);
            }}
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

          {/* Desktop Right Panel / Opening Explorer / Learn Panel */}
          {activeTab === 'learn' ? (
            <LearnPanel
              language={language}
              subMode={learnSubMode}
              puzzles={activePuzzlePool}
              onChangeSubMode={(mode) => {
                setLearnSubMode(mode);
                if (mode === 'lessons') {
                  setLearnSession(null);
                }
              }}
              session={learnSession}
              solvedIds={solvedLearnIds}
              onStartPuzzle={handleStartPuzzle}
              onStartLesson={handleStartLesson}
              onRequestHint={() =>
                setLearnSession((prev) =>
                  prev ? { ...prev, showHintArrow: true } : null
                )
              }
              onRestartSession={() => {
                if (!learnSession) return;
                setStartFen(learnSession.fen);
                setSerializedMoves([]);
                setFensByPly([learnSession.fen]);
                setActivePly(0);
                setLearnSession((prev) =>
                  prev
                    ? {
                        ...prev,
                        currentPly: 0,
                        mistakes: 0,
                        wrongMoveFlash: null,
                        showHintArrow: false,
                        completed: false,
                      }
                    : null
                );
              }}
              onExitLesson={() => setLearnSession(null)}
              onAnalyzeCurrentPosition={() => {
                setAnalysisMode('live');
                setShowEvalBar(true);
                setActiveTab('analysis');
              }}
            />
          ) : activeTab === 'openings' ? (
            <OpeningExplorerPanel
              language={language}
              subMode={openingSubMode}
              onChangeSubMode={(mode) => {
                setOpeningSubMode(mode);
                if (mode === 'explorer') setTrainerSession(null);
              }}
              explorerSource={explorerSource}
              onChangeExplorerSource={setExplorerSource}
              explorerData={explorerData}
              explorerLoading={explorerLoading}
              moveHistory={displayedMoveHistory}
              activePly={activePly}
              onStepToPly={setActivePly}
              onResetLine={() => {
                setStartFen(STANDARD_START_FEN);
                setSerializedMoves([]);
                setFensByPly([STANDARD_START_FEN]);
                setActivePly(0);
              }}
              onPlayExplorerMove={(from, to, promotion) =>
                commitAnalysisMove(from, to, promotion)
              }
              showEngineMoves={explorerShowEngine}
              onToggleEngineMoves={() => setExplorerShowEngine((v) => !v)}
              engineEval={isExplorerEngineActive ? instantCachedEval : null}
              engineLoading={isExplorerEngineActive && isLiveEvaluating}
              trainerSession={trainerSession}
              masteredBranchIds={masteredBranchIds}
              onStartDrill={handleStartOpeningDrill}
              onStartRandomPractice={handleStartRandomPractice}
              onStepStudyMove={handleStepStudyMove}
              onLoadBranchInExplorer={handleLoadBranchInExplorer}
              onRequestHint={() =>
                setTrainerSession((prev) =>
                  prev ? { ...prev, showHintArrow: true } : null
                )
              }
              onRestartDrill={() => {
                if (!trainerSession) return;
                setStartFen(STANDARD_START_FEN);
                setSerializedMoves([]);
                setFensByPly([STANDARD_START_FEN]);
                setActivePly(0);
                setTrainerSession((prev) =>
                  prev
                    ? {
                        ...prev,
                        currentPly: 0,
                        mistakes: 0,
                        attempts: 0,
                        wrongMoveFlash: null,
                        showHintArrow: false,
                        completed: false,
                      }
                    : null
                );
              }}
              onExitDrill={() => setTrainerSession(null)}
              onAnalyzeCurrentLine={() => {
                setAnalysisMode('live');
                setShowEvalBar(true);
                setActiveTab('analysis');
              }}
              onPlayCurrentFromBot={() => {
                const chosenSide = trainerSession?.side || orientation;
                startFreshLocalGame(viewedFen, chosenSide, true, 'standard');
                setActiveTab('play');
              }}
            />
          ) : (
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
            moveHistory={displayedMoveHistory}
            activePly={activePly}
            isGameFinished={isGameFinished}
            onStepToPly={setActivePly}
            onNewGame={() => {
              const baseFen =
                effectiveModeId === 'chess960'
                  ? generateChess960Fen()
                  : STANDARD_START_FEN;
              bossSideQueenStartSquaresRef.current = extractBossSideQueenStartSquares(
                baseFen,
                selectedBot.id,
                playerColor
              );
              const nextFen = applyBotHandicapToFen(
                baseFen,
                selectedBot.id,
                playerColor
              );
              startFreshLocalGame(nextFen, playerColor, false);
            }}
            onResignOrFinishGame={handleResignOrFinishGame}
            onLaunchPostGameReview={handleLaunchPostGameReview}
            onUndoMove={handleUndoMove}
            onFlipBoard={() => setOrientation((o) => (o === 'w' ? 'b' : 'w'))}
            onOpenCurrentInEditor={handleOpenCurrentInEditor}
            currentFen={viewedFen}
            isAnalyzing={isAnalyzing}
            analysisMode={analysisMode}
            onChangeAnalysisMode={setAnalysisMode}
            isLiveEvaluating={isLiveEvaluating}
            onPlaySuggestedMove={(from, to) => commitAnalysisMove(from, to)}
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
            selectedModeId={effectiveModeId}
            onSelectMode={handleSelectModeAndStart}
            onShowModeRules={setRulesModalModeId}
            constructorMode={constructorMode}
            onChangeConstructorMode={setConstructorMode}
            coachElo={coachElo}
            onChangeCoachElo={setCoachElo}
            autoFlipLocal2P={autoFlipLocal2P}
            onToggleAutoFlipLocal2P={() => setAutoFlipLocal2P((v) => !v)}
            local2PShowEval={local2PShowEval}
            onToggleLocal2PShowEval={() => setLocal2PShowEval((v) => !v)}
            coachEnabled={coachEnabled}
            onToggleCoach={() => setCoachEnabled((v) => !v)}
            coachFeedback={coachFeedback}
            coachThinking={coachThinking}
            onShowCoachArrow={() => setShowCoachArrow(true)}
            onStartConstructedMatch={handleStartConstructedMatch}
          />
          )}
        </div>
      )}

      {/* Global Mode Rules Hint Modal */}
      <ModeRulesModal
        modeId={rulesModalModeId}
        language={language}
        t={t}
        canQuickPlay={!isOnlineMatch && !(activeTab === 'play' && rulesModalModeId === effectiveModeId)}
        onClose={() => setRulesModalModeId(null)}
        onPlayMode={(modeId) => handleSelectModeAndStart(modeId)}
      />

      {/* Mobile Fixed Bottom Navigation */}
      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={handleNavigateTab}
        language={language}
        t={t}
        onlineCount={onlineUsers.length}
        hasIncomingChallenge={Boolean(incomingChallenge)}
      />
    </div>
    </PieceThemeContext.Provider>
  );
};
