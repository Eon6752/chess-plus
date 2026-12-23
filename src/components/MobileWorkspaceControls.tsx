import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eraser,
  Flag,
  Globe,
  Hand,
  Loader2,
  Navigation,
  Play,
  RotateCcw,
  Settings2,
  Undo2,
  X,
} from 'lucide-react';
import { TranslationDict } from '../i18n/translations';
import {
  BotProfile,
  EditorTool,
  GameReviewSummary,
  Language,
  LiveEvalResult,
  MoveClassification,
  PieceColor,
  PieceRole,
  WorkspaceTab,
} from '../types/chess';
import { CLASSIFICATION_META, formatEvalScore } from '../utils/analysisEngine';
import { CastlingRights } from '../utils/fenEditor';
import { PieceSvg } from './ChessPieces';

const PIECE_ORDER: PieceRole[] = ['k', 'q', 'r', 'b', 'n', 'p'];
const SUMMARY_ROWS: MoveClassification[] = [
  'brilliant',
  'tricky',
  'best',
  'good',
  'inaccuracy',
  'mistake',
  'blunder',
];

interface MobileTopRibbonProps {
  activeTab: WorkspaceTab;
  language: Language;
  t: TranslationDict;
  isOnlineMatch?: boolean;
  moveHistory: string[];
  activePly: number;
  onStepToPly: (ply: number) => void;
  selectedBot: BotProfile;
  playerColor: PieceColor;
  onChangePlayerColor: (c: PieceColor) => void;
  onSelectTab: (tab: WorkspaceTab) => void;
  isAnalyzing: boolean;
  analysisProgress: { completed: number; total: number };
  liveEval: LiveEvalResult;
  gameReview: GameReviewSummary | null;
}

export const MobileTopRibbon: React.FC<MobileTopRibbonProps> = ({
  activeTab,
  t,
  isOnlineMatch = false,
  moveHistory,
  activePly,
  onStepToPly,
  selectedBot,
  playerColor,
  onChangePlayerColor,
  isAnalyzing,
  analysisProgress,
  liveEval,
  gameReview,
}) => {
  const ribbonRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (ribbonRef.current && activePly === moveHistory.length) {
      ribbonRef.current.scrollLeft = ribbonRef.current.scrollWidth;
    }
  }, [moveHistory.length, activePly]);

  if (activeTab === 'editor') {
    return null;
  }

  const activeReviewedMove =
    gameReview && activePly >= 1 ? gameReview.moves[activePly - 1] : null;
  const progressPct =
    analysisProgress.total > 0
      ? Math.round((analysisProgress.completed / analysisProgress.total) * 100)
      : 0;

  return (
    <div className="w-full flex lg:hidden flex-col gap-1.5">
      {/* Analysis Mode: Loading Bar OR Move Classification Banner */}
      {activeTab === 'analysis' && (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2 shadow-sm">
          {isAnalyzing ? (
            <div className="flex items-center gap-2.5">
              <Loader2 className="w-4 h-4 text-emerald-500 animate-spin shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between text-[11px] font-medium mb-1">
                  <span className="truncate">{t.analysisPanel.loadingTitle}</span>
                  <span className="font-mono text-zinc-400">{progressPct}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 via-violet-500 to-emerald-500 transition-all duration-150"
                    style={{ width: `${Math.max(8, progressPct)}%` }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="px-1.5 py-0.5 rounded font-mono font-bold text-[11px] bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100 shrink-0">
                  {formatEvalScore(liveEval.evalWhiteCp, liveEval.mateIn)}
                </span>
                {activeReviewedMove ? (
                  <span
                    className={`px-2 py-0.5 rounded-md font-semibold truncate ${
                      CLASSIFICATION_META[activeReviewedMove.classification].pillClass
                    }`}
                  >
                    {CLASSIFICATION_META[activeReviewedMove.classification].symbol}{' '}
                    {activeReviewedMove.san} •{' '}
                    {t.analysisPanel.classifications[activeReviewedMove.classification]}
                  </span>
                ) : (
                  <span className="text-zinc-500 dark:text-zinc-400 truncate">
                    {t.analysisPanel.evalLabel}
                  </span>
                )}
              </div>

              {liveEval.bestMoveSan && (
                <span className="font-mono font-semibold text-[11px] text-emerald-600 dark:text-emerald-400 shrink-0">
                  ★ {liveEval.bestMoveSan}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Horizontal Move Ribbon (or Color Switcher before first move in Play) */}
      <div
        ref={ribbonRef}
        className="w-full h-8 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-zinc-200/80 dark:border-zinc-800/90 px-2 flex items-center gap-1 overflow-x-auto no-scrollbar"
      >
        {moveHistory.length === 0 ? (
          activeTab === 'play' && !isOnlineMatch && selectedBot.styleTag !== 'human' ? (
            <div className="w-full flex items-center justify-between text-[11px]">
              <span className="text-zinc-400">{t.controls.playAs}:</span>
              <div className="flex items-center gap-1">
                {(['w', 'b'] as PieceColor[]).map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => onChangePlayerColor(col)}
                    className={`px-2 py-0.5 rounded-md font-medium transition ${
                      playerColor === col
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                        : 'text-zinc-500'
                    }`}
                  >
                    {col === 'w' ? t.controls.white : t.controls.black}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <span className="text-[11px] text-zinc-400 px-1 truncate">
              {t.playPanel.noMovesYet}
            </span>
          )
        ) : (
          moveHistory.map((san, idx) => {
            const ply = idx + 1;
            const isWhite = idx % 2 === 0;
            const moveNum = Math.floor(idx / 2) + 1;
            const isCurrent = activePly === ply;
            const rec =
              activeTab === 'analysis' && gameReview
                ? gameReview.moves[ply - 1]
                : null;

            return (
              <React.Fragment key={ply}>
                {isWhite && (
                  <span className="text-[10px] font-mono text-zinc-400 pl-1 shrink-0">
                    {moveNum}.
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onStepToPly(ply)}
                  className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded font-mono text-[11px] font-medium shrink-0 transition ${
                    isCurrent
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                      : 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  <span>{san}</span>
                  {rec && (
                    <span
                      className={`text-[9px] font-extrabold ${
                        isCurrent
                          ? 'opacity-95'
                          : CLASSIFICATION_META[rec.classification].dotClass
                      }`}
                    >
                      {CLASSIFICATION_META[rec.classification].symbol}
                    </span>
                  )}
                </button>
              </React.Fragment>
            );
          })
        )}
      </div>
    </div>
  );
};

interface MobileBottomDockProps {
  activeTab: WorkspaceTab;
  t: TranslationDict;
  isOnlineMatch?: boolean;
  onLeaveOnlineMatch?: () => void;
  moveHistory: string[];
  activePly: number;
  isGameFinished: boolean;
  onStepToPly: (ply: number) => void;
  onNewGame: () => void;
  onUndoMove: () => void;
  onResignOrFinishGame: () => void;
  onLaunchPostGameReview: () => void;
  onSelectTab: (tab: WorkspaceTab) => void;

  // Analysis props
  isAnalyzing: boolean;
  gameReview: GameReviewSummary | null;
  showBestMoveArrow: boolean;
  onToggleBestMoveArrow: () => void;

  // Editor props
  editorTool: EditorTool;
  onChangeEditorTool: (tool: EditorTool) => void;
  editorTurn: PieceColor;
  onChangeEditorTurn: (turn: PieceColor) => void;
  editorCastling: CastlingRights;
  onChangeEditorCastling: (c: CastlingRights) => void;
  editorFen: string;
  isEditorFenPlayable: boolean;
  onApplyPreset: (preset: 'standard' | 'kings' | 'empty') => void;
  onApplyCustomFen: (fen: string) => boolean;
  onStartFromEditorPosition: () => void;
  onPlayOnlineFromEditorPosition: () => void;
  onAnalyzeFromEditorPosition: () => void;
}

export const MobileBottomDock: React.FC<MobileBottomDockProps> = ({
  activeTab,
  t,
  isOnlineMatch = false,
  onLeaveOnlineMatch,
  moveHistory,
  activePly,
  isGameFinished,
  onStepToPly,
  onNewGame,
  onUndoMove,
  onResignOrFinishGame,
  onLaunchPostGameReview,
  isAnalyzing,
  gameReview,
  showBestMoveArrow,
  onToggleBestMoveArrow,
  editorTool,
  onChangeEditorTool,
  editorTurn,
  onChangeEditorTurn,
  editorCastling,
  onChangeEditorCastling,
  editorFen,
  isEditorFenPlayable,
  onApplyPreset,
  onApplyCustomFen,
  onStartFromEditorPosition,
  onPlayOnlineFromEditorPosition,
  onAnalyzeFromEditorPosition,
}) => {
  const [showReviewSheet, setShowReviewSheet] = useState(false);
  const [showEditorSettingsSheet, setShowEditorSettingsSheet] = useState(false);
  const [fenDraft, setFenDraft] = useState(editorFen);
  const [copiedFen, setCopiedFen] = useState(false);

  useEffect(() => {
    setFenDraft(editorFen);
  }, [editorFen]);

  // ================= MOBILE PLAY DOCK =================
  if (activeTab === 'play') {
    return (
      <div className="w-full flex lg:hidden items-center gap-1.5 pt-0.5">
        {isOnlineMatch ? (
          <button
            type="button"
            onClick={onLeaveOnlineMatch}
            className="h-10 px-3 rounded-xl text-xs font-semibold bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 flex items-center justify-center gap-1.5 shrink-0 shadow-sm"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{t.nav.online}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onNewGame}
            className="h-10 px-3 rounded-xl text-xs font-semibold bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 flex items-center justify-center gap-1.5 shrink-0 shadow-sm"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.controls.newGame}</span>
          </button>
        )}

        <div className="flex items-center rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shrink-0">
          <button
            type="button"
            onClick={() => onStepToPly(Math.max(0, activePly - 1))}
            disabled={activePly === 0}
            className="h-10 w-9 flex items-center justify-center disabled:opacity-30 active:bg-zinc-100 dark:active:bg-zinc-800"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onStepToPly(Math.min(moveHistory.length, activePly + 1))}
            disabled={activePly >= moveHistory.length}
            className="h-10 w-9 flex items-center justify-center border-l border-zinc-200 dark:border-zinc-800 disabled:opacity-30 active:bg-zinc-100 dark:active:bg-zinc-800"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {!isOnlineMatch && (
          <button
            type="button"
            onClick={onUndoMove}
            disabled={moveHistory.length === 0 || isGameFinished}
            className="h-10 px-2.5 rounded-xl text-xs font-medium border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center gap-1 disabled:opacity-35"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
        )}

        {(moveHistory.length > 0 || isOnlineMatch) && !isGameFinished && (
          <button
            type="button"
            onClick={onResignOrFinishGame}
            className="h-10 px-2.5 rounded-xl text-xs font-medium border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-rose-600 dark:text-rose-400 flex items-center justify-center"
            title={t.controls.resignGame}
          >
            <Flag className="w-3.5 h-3.5" />
          </button>
        )}

        {moveHistory.length > 0 && (
          <button
            type="button"
            onClick={onLaunchPostGameReview}
            className="flex-1 h-10 px-3 rounded-xl text-xs font-semibold bg-emerald-600 text-white flex items-center justify-center gap-1.5 shadow-sm min-w-0"
          >
            <BarChart3 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{t.controls.reviewGame}</span>
          </button>
        )}
      </div>
    );
  }

  // ================= MOBILE ANALYSIS DOCK =================
  if (activeTab === 'analysis') {
    return (
      <>
        <div className="w-full flex lg:hidden items-center gap-1.5 pt-0.5">
          <div className="flex-1 grid grid-cols-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-sm">
            <button
              type="button"
              onClick={() => onStepToPly(0)}
              disabled={activePly === 0 || isAnalyzing}
              className="h-10 flex items-center justify-center disabled:opacity-30 active:bg-zinc-100 dark:active:bg-zinc-800"
            >
              <ChevronFirst className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onStepToPly(Math.max(0, activePly - 1))}
              disabled={activePly === 0 || isAnalyzing}
              className="h-10 flex items-center justify-center border-l border-zinc-200 dark:border-zinc-800 disabled:opacity-30 active:bg-zinc-100 dark:active:bg-zinc-800"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => onStepToPly(Math.min(moveHistory.length, activePly + 1))}
              disabled={activePly >= moveHistory.length || isAnalyzing}
              className="h-10 flex items-center justify-center border-l border-zinc-200 dark:border-zinc-800 disabled:opacity-30 active:bg-zinc-100 dark:active:bg-zinc-800"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => onStepToPly(moveHistory.length)}
              disabled={activePly >= moveHistory.length || isAnalyzing}
              className="h-10 flex items-center justify-center border-l border-zinc-200 dark:border-zinc-800 disabled:opacity-30 active:bg-zinc-100 dark:active:bg-zinc-800"
            >
              <ChevronLast className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleBestMoveArrow}
            className={`h-10 px-2.5 rounded-xl text-xs font-medium border flex items-center justify-center gap-1 ${
              showBestMoveArrow
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-500'
            }`}
          >
            <Navigation className="w-3.5 h-3.5" />
          </button>

          {gameReview && gameReview.moves.length > 0 && (
            <button
              type="button"
              onClick={() => setShowReviewSheet(true)}
              className="h-10 px-3 rounded-xl text-xs font-mono font-bold bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 shrink-0 shadow-sm"
            >
              {gameReview.accuracyWhite}% / {gameReview.accuracyBlack}%
            </button>
          )}
        </div>

        {/* Slide-Up Accuracy Breakdown Sheet on Mobile */}
        {showReviewSheet && gameReview && (
          <div className="fixed inset-0 z-50 lg:hidden bg-black/50 backdrop-blur-xs flex items-end justify-center p-3 pb-safe">
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 shadow-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">{t.analysisPanel.title}</span>
                <button
                  type="button"
                  onClick={() => setShowReviewSheet(false)}
                  className="p-1 rounded-lg text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 items-center text-center py-1">
                <div className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 font-mono font-bold text-sm">
                  {gameReview.accuracyWhite}%
                </div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  {t.analysisPanel.accuracyLabel}
                </span>
                <div className="px-2 py-1 rounded-lg bg-zinc-900 text-white dark:bg-zinc-800 font-mono font-bold text-sm">
                  {gameReview.accuracyBlack}%
                </div>
              </div>

              <div className="grid grid-cols-3 gap-y-1.5 text-xs pt-2 border-t border-zinc-100 dark:border-zinc-800">
                {SUMMARY_ROWS.map((cls) => {
                  const wCount =
                    cls === 'good'
                      ? gameReview.counts.w.good + gameReview.counts.w.excellent
                      : gameReview.counts.w[cls];
                  const bCount =
                    cls === 'good'
                      ? gameReview.counts.b.good + gameReview.counts.b.excellent
                      : gameReview.counts.b[cls];
                  return (
                    <React.Fragment key={cls}>
                      <span className="font-mono font-semibold text-center">
                        {wCount}
                      </span>
                      <span
                        className={`text-center font-semibold ${CLASSIFICATION_META[cls].dotClass}`}
                      >
                        {CLASSIFICATION_META[cls].symbol}{' '}
                        {t.analysisPanel.classifications[cls]}
                      </span>
                      <span className="font-mono font-semibold text-center">
                        {bCount}
                      </span>
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // ================= MOBILE EDITOR DOCK (All pieces visible under the board!) =================
  if (activeTab === 'editor') {
    return (
      <>
        <div className="w-full flex lg:hidden flex-col gap-1.5 pt-0.5">
          {/* Compact 2-Row Piece Palette right under the board */}
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1.5 space-y-1 shadow-sm">
            <div className="grid grid-cols-6 gap-1">
              {PIECE_ORDER.map((role) => {
                const selected =
                  editorTool.kind === 'piece' &&
                  editorTool.piece.color === 'w' &&
                  editorTool.piece.type === role;
                return (
                  <button
                    key={`mw-${role}`}
                    type="button"
                    onClick={() =>
                      onChangeEditorTool({
                        kind: 'piece',
                        piece: { color: 'w', type: role },
                      })
                    }
                    className={`h-9 rounded-lg p-1 border flex items-center justify-center ${
                      selected
                        ? 'border-indigo-500 bg-indigo-500/15 ring-1 ring-indigo-500/30'
                        : 'border-zinc-200/80 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/70'
                    }`}
                  >
                    <PieceSvg piece={{ color: 'w', type: role }} className="w-7 h-7" />
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-6 gap-1">
              {PIECE_ORDER.map((role) => {
                const selected =
                  editorTool.kind === 'piece' &&
                  editorTool.piece.color === 'b' &&
                  editorTool.piece.type === role;
                return (
                  <button
                    key={`mb-${role}`}
                    type="button"
                    onClick={() =>
                      onChangeEditorTool({
                        kind: 'piece',
                        piece: { color: 'b', type: role },
                      })
                    }
                    className={`h-9 rounded-lg p-1 border flex items-center justify-center ${
                      selected
                        ? 'border-indigo-500 bg-indigo-500/15 ring-1 ring-indigo-500/30'
                        : 'border-zinc-200/80 dark:border-zinc-800 bg-zinc-200/70 dark:bg-zinc-800'
                    }`}
                  >
                    <PieceSvg piece={{ color: 'b', type: role }} className="w-7 h-7" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile Editor Action Row */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onChangeEditorTool({ kind: 'pointer' })}
              className={`h-9 px-2.5 rounded-xl border flex items-center justify-center ${
                editorTool.kind === 'pointer'
                  ? 'border-indigo-500 bg-indigo-500/15 text-indigo-600 dark:text-indigo-400'
                  : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900'
              }`}
              title={t.editorPanel.pointer}
            >
              <Hand className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onChangeEditorTool({ kind: 'trash' })}
              className={`h-9 px-2.5 rounded-xl border flex items-center justify-center ${
                editorTool.kind === 'trash'
                  ? 'border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-400'
                  : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900'
              }`}
              title={t.editorPanel.eraser}
            >
              <Eraser className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setShowEditorSettingsSheet(true)}
              className="h-9 px-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium flex items-center gap-1"
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span>FEN</span>
            </button>

            <button
              type="button"
              disabled={!isEditorFenPlayable}
              onClick={onPlayOnlineFromEditorPosition}
              className="h-9 px-2.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white disabled:opacity-35 flex items-center justify-center"
              title={t.editorPanel.playOnlineFromPos}
            >
              <Globe className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              disabled={!isEditorFenPlayable}
              onClick={onAnalyzeFromEditorPosition}
              className="h-9 px-2.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white disabled:opacity-35 flex items-center justify-center"
            >
              <BarChart3 className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              disabled={!isEditorFenPlayable}
              onClick={onStartFromEditorPosition}
              className="flex-1 h-9 px-3 rounded-xl text-xs font-semibold bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 disabled:opacity-35 flex items-center justify-center gap-1.5 min-w-0"
            >
              <Play className="w-3.5 h-3.5 fill-current shrink-0" />
              <span className="truncate">{t.nav.play}</span>
            </button>
          </div>
        </div>

        {/* Slide-Up FEN / Presets / Castling Sheet on Mobile */}
        {showEditorSettingsSheet && (
          <div className="fixed inset-0 z-50 lg:hidden bg-black/50 backdrop-blur-xs flex items-end justify-center p-3 pb-safe">
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 shadow-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">{t.editorPanel.title}</span>
                <button
                  type="button"
                  onClick={() => setShowEditorSettingsSheet(false)}
                  className="p-1 rounded-lg text-zinc-400"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Presets */}
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onApplyPreset('standard');
                    setShowEditorSettingsSheet(false);
                  }}
                  className="py-2 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-800"
                >
                  {t.editorPanel.presetStandard}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onApplyPreset('kings');
                    setShowEditorSettingsSheet(false);
                  }}
                  className="py-2 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-800"
                >
                  {t.editorPanel.presetKingsOnly}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onApplyPreset('empty');
                    setShowEditorSettingsSheet(false);
                  }}
                  className="py-2 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-800 text-rose-600 dark:text-rose-400"
                >
                  {t.editorPanel.presetEmpty}
                </button>
              </div>

              {/* Side to Move */}
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-500">{t.editorPanel.turnToMove}</span>
                <div className="inline-flex rounded-lg p-0.5 bg-zinc-100 dark:bg-zinc-800">
                  {(['w', 'b'] as PieceColor[]).map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => onChangeEditorTurn(col)}
                      className={`px-3 py-1 rounded-md font-medium ${
                        editorTurn === col
                          ? 'bg-white dark:bg-zinc-950 shadow-sm'
                          : 'text-zinc-500'
                      }`}
                    >
                      {col === 'w' ? t.controls.white : t.controls.black}
                    </button>
                  ))}
                </div>
              </div>

              {/* Castling */}
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                {(
                  [
                    ['wK', t.editorPanel.castleWK],
                    ['wQ', t.editorPanel.castleWQ],
                    ['bK', t.editorPanel.castleBK],
                    ['bQ', t.editorPanel.castleBQ],
                  ] as [keyof CastlingRights, string][]
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800"
                  >
                    <input
                      type="checkbox"
                      checked={editorCastling[key]}
                      onChange={(e) =>
                        onChangeEditorCastling({
                          ...editorCastling,
                          [key]: e.target.checked,
                        })
                      }
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              {/* FEN copy & apply */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">{t.editorPanel.fenLabel}</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(editorFen);
                      setCopiedFen(true);
                      setTimeout(() => setCopiedFen(false), 1400);
                    }}
                    className="text-indigo-600 dark:text-indigo-400 flex items-center gap-1"
                  >
                    {copiedFen ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedFen ? t.controls.copied : t.controls.copyFen}</span>
                  </button>
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={fenDraft}
                    onChange={(e) => setFenDraft(e.target.value)}
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg font-mono text-[11px] bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (onApplyCustomFen(fenDraft)) setShowEditorSettingsSheet(false);
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                  >
                    {t.editorPanel.applyFen}
                  </button>
                </div>
              </div>

              <div
                className={`flex items-center gap-2 p-2 rounded-xl text-xs ${
                  isEditorFenPlayable
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-500/10 text-amber-800 dark:text-amber-300'
                }`}
              >
                {isEditorFenPlayable ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-500" />
                )}
                <span>
                  {isEditorFenPlayable
                    ? t.editorPanel.validPosition
                    : t.editorPanel.invalidPositionHint}
                </span>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
