import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, Move } from 'chess.js';
import { ArrowLeftRight, Eraser, Info, SlidersHorizontal } from 'lucide-react';
import { ChessBoard } from './components/ChessBoard';
import { PieceSvg } from './components/ChessPieces';
import { EvalBar } from './components/EvalBar';
import { HomeDashboard } from './components/HomeDashboard';
import { LeftSidebar, MobileBottomNav } from './components/LeftSidebar';
import { MobileBottomDock, MobileTopRibbon } from './components/MobileWorkspaceControls';
import { RightPanel } from './components/RightPanel';
import { BOT_PROFILES } from './constants/catalog';
import { translations } from './i18n/translations';
import {
  BoardArrow,
  BoardPiece,
  BoardThemeId,
  EditorTool,
  GameReviewSummary,
  HighlightedSquare,
  Language,
  LiveEvalResult,
  PieceColor,
  PieceRole,
  ThemeMode,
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

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('home');
  const [selectedBotId, setSelectedBotId] = useState<string>('tactical-club');
  const [selectedModeId, setSelectedModeId] = useState<string>('standard');

  const [showEvalBar, setShowEvalBar] = useState<boolean>(true);
  const [showBestMoveArrow, setShowBestMoveArrow] = useState<boolean>(true);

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

  // Stockfish WASM instances (separate worker for Bot play & Game Review)
  const sfBotRef = useRef<StockfishEngine | null>(null);
  const sfReviewRef = useRef<StockfishEngine | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const workerReqIdRef = useRef<number>(1);
  // Separate background worker for custom Berserk engine so UI never freezes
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
    if (activeTab === 'home' || activeTab === 'editor') return;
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

  const moveHistory = useMemo(() => verboseMoves.map((m) => m.san), [verboseMoves]);
  const gameSignature = useMemo(
    () => `${startFen}|${moveHistory.join(',')}`,
    [startFen, moveHistory]
  );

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
              const payload: WorkerRequest = {
                type: 'ANALYZE_GAME',
                requestId: reqId,
                signature: gameSignature,
                startFen,
                moves: rawMoves,
              };
              fallbackWorker.postMessage(payload);
            }
          });
      } else if (fallbackWorker) {
        const payload: WorkerRequest = {
          type: 'ANALYZE_GAME',
          requestId: reqId,
          signature: gameSignature,
          startFen,
          moves: rawMoves,
        };
        fallbackWorker.postMessage(payload);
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
      } else if (fallbackWorker) {
        fallbackWorker.postMessage({
          type: 'EVAL_SINGLE',
          requestId: reqId,
          fen: startFen,
        } satisfies WorkerRequest);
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

    const finished = gameRef.current.isGameOver() || resignedSide !== null;

    const map: Record<string, { to: string; isCapture: boolean; isPromotion: boolean }[]> = {};
    const isVsAi = selectedBot.styleTag !== 'human';
    const allowMakingMove =
      activeTab === 'play' &&
      !finished &&
      isAtLatestPly &&
      (!isVsAi || viewedGame.turn() === playerColor);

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
  }, [viewedFen, playPieces, selectedBot, playerColor, activeTab, isAtLatestPly, resignedSide, t]);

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

  const handlePlayMove = useCallback(
    (from: string, to: string, promotion?: PieceRole): boolean => {
      if (!isAtLatestPly || isGameFinished) return false;
      const game = gameRef.current;
      try {
        const move = game.move({
          from,
          to,
          promotion: promotion || 'q',
        });
        if (!move) return false;

        syncFromGameRef();
        if (game.isGameOver()) {
          setPostGameModalDismissed(false);
        }
        playSoundForMove(game, move.flags, move.captured);
        return true;
      } catch {
        soundEngine.play('illegal');
        return false;
      }
    },
    [isAtLatestPly, isGameFinished, syncFromGameRef, playSoundForMove]
  );

  useEffect(() => {
    if (activeTab !== 'play' || !isAtLatestPly || isGameFinished) return;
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

    // Real Stockfish WASM bots (Club 1650, Master 2400, Max 3100)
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

    // Strong Berserk engine runs off-thread in its own Web Worker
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
          // ignore invalid engine move
        }
        setIsBotThinking(false);
      };
      const payload: WorkerRequest = {
        type: 'BOT_MOVE',
        requestId: reqId,
        fen: fenAtRequest,
        botId: selectedBot.id,
        timeMs: 1500,
      };
      botWorkerRef.current.postMessage(payload);
      return () => {
        botReqIdRef.current++; // invalidate stale replies
      };
    }

    const timer = window.setTimeout(() => {
      const chosen = pickStarterBotMove(game.fen(), selectedBot.id);
      if (chosen) {
        const executed = game.move(chosen);
        if (executed) {
          syncFromGameRef();
          if (game.isGameOver()) {
            setPostGameModalDismissed(false);
          }
          playSoundForMove(game, executed.flags, executed.captured);
        }
      }
      setIsBotThinking(false);
    }, 280);

    return () => window.clearTimeout(timer);
  }, [
    viewedFen,
    activeTab,
    isAtLatestPly,
    isGameFinished,
    selectedBot,
    playerColor,
    syncFromGameRef,
    playSoundForMove,
  ]);

  const startFreshGame = useCallback(
    (initialFen: string, asColor: PieceColor, isCustom: boolean) => {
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
    if (verboseMoves.length === 0 || isGameFinished) return;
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
    startFreshGame(editorFen, playerColor, editorFen !== STANDARD_START_FEN);
    setActiveTab('play');
  };

  const handleAnalyzeFromEditorPosition = () => {
    if (!isEditorFenPlayable) return;
    startFreshGame(editorFen, playerColor, editorFen !== STANDARD_START_FEN);
    setShowEvalBar(true);
    setActiveTab('analysis');
  };

  const handleQuickPlayWithBot = (botId: string) => {
    setSelectedBotId(botId);
    startFreshGame(STANDARD_START_FEN, playerColor, false);
    setActiveTab('play');
  };

  const handleQuickLoadFen = (fen: string, target: 'play' | 'analysis'): boolean => {
    if (!isPlayableStandardFen(fen)) return false;
    startFreshGame(fen, playerColor, fen !== STANDARD_START_FEN);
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

  const getStripProfile = (sideColor: PieceColor) => {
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
          : t.playPanel.you,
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
    verboseMoves.length > 0
      ? {
          title: t.postGame.finishedTitle,
          subtitle: statusText,
          reviewLabel: t.postGame.runReviewBtn,
          rematchLabel: t.postGame.rematchBtn,
          onRunReview: handleLaunchPostGameReview,
          onRematch: () => startFreshGame(STANDARD_START_FEN, playerColor, false),
          onDismiss: () => setPostGameModalDismissed(true),
        }
      : null;

  // Dynamic mobile board max-width so board + player strips + mobile dock all fit on 1 phone screen without scrolling!
  const boardContainerWidthClass = isEditorMode
    ? 'max-w-[min(94vw,calc(100dvh-335px))] lg:max-w-[min(calc(100dvh-148px),640px)]'
    : activeTab === 'analysis'
    ? 'max-w-[min(95vw,calc(100dvh-320px))] lg:max-w-[min(calc(100dvh-148px),640px)]'
    : 'max-w-[min(95vw,calc(100dvh-285px))] lg:max-w-[min(calc(100dvh-148px),640px)]';

  return (
    <div className="h-[100dvh] w-full flex flex-col lg:flex-row bg-zinc-100/70 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 overflow-hidden">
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
      ) : (
        /* VIEW 2: BOARD WORKSPACE + RIGHT PANEL */
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden min-w-0">
          {/* Center Board Stage (hidden on mobile ONLY when browsing full-screen Bots or Modes catalogs!) */}
          <main
            className={`${
              isCatalogTab ? 'hidden lg:flex' : 'flex'
            } flex-1 min-h-0 flex-col items-center justify-center px-2.5 py-2 sm:p-5 lg:p-6 min-w-0 overflow-hidden`}
          >
            <div className={`w-full ${boardContainerWidthClass} flex flex-col gap-1.5 sm:gap-2`}>
              {/* Desktop Status Strip (hidden on mobile to save vertical space, shown compactly in player/top bars) */}
              <div className="hidden lg:flex items-center justify-between px-1 gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                      isEditorMode
                        ? 'bg-amber-500/10 border-amber-500/25 text-amber-700 dark:text-amber-400'
                        : activeTab === 'analysis'
                        ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-400'
                        : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isEditorMode
                          ? 'bg-amber-500'
                          : activeTab === 'analysis'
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
                    {activeTab === 'play' && isBotThinking
                      ? t.status.botThinking
                      : statusText}
                  </div>
                )}
              </div>

              {/* Mobile Horizontal Move Ribbon & Analysis Banner */}
              <MobileTopRibbon
                activeTab={activeTab}
                language={language}
                t={t}
                moveHistory={moveHistory}
                activePly={activePly}
                onStepToPly={setActivePly}
                selectedBot={selectedBot}
                playerColor={playerColor}
                onChangePlayerColor={(col) =>
                  startFreshGame(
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

              {/* Top Player Strip (hidden in Editor mode on mobile to maximize board size!) */}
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

              {/* Board Row: Optional EvalBar + Interactive ChessBoard */}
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
                    disabled={activeTab === 'play' && isBotThinking}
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
                  {/* Mobile Status Pill (Check / Turn) */}
                  {!isEditorMode && (
                    <span
                      className={`lg:hidden text-[11px] font-semibold mr-1 ${
                        kingInCheckSquare
                          ? 'text-rose-600 dark:text-rose-400'
                          : isGameFinished
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      {activeTab === 'play' && isBotThinking
                        ? '...'
                        : kingInCheckSquare
                        ? t.status.check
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

                  {!isEditorMode && (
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

              {/* Single-Screen Mobile Bottom Action Dock (Play / Analysis / Editor) */}
              <MobileBottomDock
                activeTab={activeTab}
                t={t}
                moveHistory={moveHistory}
                activePly={activePly}
                isGameFinished={isGameFinished}
                onStepToPly={setActivePly}
                onNewGame={() => startFreshGame(STANDARD_START_FEN, playerColor, false)}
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
                onAnalyzeFromEditorPosition={handleAnalyzeFromEditorPosition}
              />

              {/* Desktop Footer Micro-tip */}
              <div className="hidden lg:flex items-center justify-center gap-1.5 text-[11px] text-zinc-400 dark:text-zinc-500 px-2 text-center">
                <Info className="w-3 h-3 shrink-0" />
                <span>{isEditorMode ? t.hints.editorTip : t.hints.arrowTip}</span>
              </div>
            </div>
          </main>

          {/* Desktop Right Panel (also full-screen on mobile for Bots & Modes tabs!) */}
          <RightPanel
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            language={language}
            t={t}
            selectedBot={selectedBot}
            onSelectBot={(id) => setSelectedBotId(id)}
            playerColor={playerColor}
            onChangePlayerColor={(col) =>
              startFreshGame(
                isCustomStartPosition ? startFen : STANDARD_START_FEN,
                col,
                isCustomStartPosition
              )
            }
            moveHistory={moveHistory}
            activePly={activePly}
            isGameFinished={isGameFinished}
            onStepToPly={setActivePly}
            onNewGame={() => startFreshGame(STANDARD_START_FEN, playerColor, false)}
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
            onAnalyzeFromEditorPosition={handleAnalyzeFromEditorPosition}
            selectedModeId={selectedModeId}
            onSelectMode={setSelectedModeId}
          />
        </div>
      )}

      {/* Fixed Bottom Navigation Bar on Mobile (< lg) */}
      <MobileBottomNav activeTab={activeTab} onSelectTab={setActiveTab} t={t} />
    </div>
  );
};
