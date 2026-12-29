import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  Coins,
  Copy,
  Crown,
  Eraser,
  EyeOff,
  Flag,
  Flame,
  Globe,
  GraduationCap,
  Hand,
  HelpCircle,
  Layers,
  Loader2,
  Navigation,
  Play,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Undo2,
  Users,
} from 'lucide-react';
import { BOT_PROFILES, GAME_MODES } from '../constants/catalog';
import { TranslationDict } from '../i18n/translations';
import {
  BotProfile,
  ColorPreference,
  EditorTool,
  GameModeDefinition,
  GameModeId,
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
import { CoachFeedback } from '../utils/coachEngine';
import { PieceSvg } from './ChessPieces';

interface RightPanelProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  language: Language;
  t: TranslationDict;

  // Online Match state (when playing live vs human across devices)
  isOnlineMatch?: boolean;
  onlineOpponentName?: string | null;
  onLeaveOnlineMatch?: () => void;

  // Play & Move Stepping props
  selectedBot: BotProfile;
  onSelectBot: (botId: string) => void;
  playerColor: PieceColor;
  onChangePlayerColor: (color: PieceColor) => void;
  moveHistory: string[];
  activePly: number;
  isGameFinished: boolean;
  onStepToPly: (ply: number) => void;
  onNewGame: () => void;
  onResignOrFinishGame: () => void;
  onLaunchPostGameReview: () => void;
  onUndoMove: () => void;
  onFlipBoard: () => void;
  onOpenCurrentInEditor: () => void;
  currentFen: string;

  // Analysis props (Interactive Theory + Post-Game Review)
  isAnalyzing: boolean;
  analysisMode: 'live' | 'review';
  onChangeAnalysisMode: (mode: 'live' | 'review') => void;
  isLiveEvaluating: boolean;
  onPlaySuggestedMove: (from: string, to: string) => void;
  analysisProgress: { completed: number; total: number };
  liveEval: LiveEvalResult;
  gameReview: GameReviewSummary | null;
  showEvalBar: boolean;
  onToggleEvalBar: () => void;
  showBestMoveArrow: boolean;
  onToggleBestMoveArrow: () => void;

  // Editor tab props
  editorTool: EditorTool;
  onChangeEditorTool: (tool: EditorTool) => void;
  editorTurn: PieceColor;
  onChangeEditorTurn: (turn: PieceColor) => void;
  editorCastling: CastlingRights;
  onChangeEditorCastling: (castling: CastlingRights) => void;
  editorFen: string;
  isEditorFenPlayable: boolean;
  onApplyPreset: (preset: 'standard' | 'kings' | 'empty') => void;
  onApplyCustomFen: (fen: string) => boolean;
  onStartFromEditorPosition: () => void;
  onPlayOnlineFromEditorPosition: () => void;
  onAnalyzeFromEditorPosition: () => void;

  // Modes & Match Constructor props
  selectedModeId: GameModeId;
  onSelectMode: (modeId: GameModeId) => void;
  onShowModeRules: (modeId: GameModeId) => void;
  constructorMode: 'bot' | 'coach' | 'friend';
  onChangeConstructorMode: (mode: 'bot' | 'coach' | 'friend') => void;
  coachElo: number;
  onChangeCoachElo: (elo: number) => void;
  autoFlipLocal2P: boolean;
  onToggleAutoFlipLocal2P: () => void;
  local2PShowEval: boolean;
  onToggleLocal2PShowEval: () => void;
  coachEnabled: boolean;
  onToggleCoach: () => void;
  coachFeedback: CoachFeedback | null;
  coachThinking: boolean;
  onShowCoachArrow: () => void;
  onStartConstructedMatch: (
    botId: string,
    modeId: GameModeId,
    colorPref: ColorPreference
  ) => void;
}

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

function renderModeIcon(iconName: GameModeDefinition['iconName']) {
  switch (iconName) {
    case 'crown':
      return <Crown className="w-4 h-4" />;
    case 'eye-off':
      return <EyeOff className="w-4 h-4" />;
    case 'shuffle':
      return <Shuffle className="w-4 h-4" />;
    case 'sparkles':
      return <Sparkles className="w-4 h-4" />;
    case 'flame':
      return <Flame className="w-4 h-4" />;
    default:
      return <Layers className="w-4 h-4" />;
  }
}

export const RightPanel: React.FC<RightPanelProps> = ({
  activeTab,
  onSelectTab,
  language,
  t,
  isOnlineMatch = false,
  onlineOpponentName = null,
  onLeaveOnlineMatch,
  selectedBot,
  onSelectBot,
  playerColor,
  onChangePlayerColor,
  moveHistory,
  activePly,
  isGameFinished,
  onStepToPly,
  onNewGame,
  onResignOrFinishGame,
  onLaunchPostGameReview,
  onUndoMove,
  onFlipBoard,
  onOpenCurrentInEditor,
  currentFen,
  isAnalyzing,
  analysisMode,
  onChangeAnalysisMode,
  isLiveEvaluating,
  onPlaySuggestedMove,
  analysisProgress,
  liveEval,
  gameReview,
  showEvalBar,
  onToggleEvalBar,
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
  selectedModeId,
  onSelectMode,
  onShowModeRules,
  constructorMode,
  onChangeConstructorMode,
  coachElo,
  onChangeCoachElo,
  autoFlipLocal2P,
  onToggleAutoFlipLocal2P,
  local2PShowEval,
  onToggleLocal2PShowEval,
  coachEnabled,
  onToggleCoach,
  coachFeedback,
  coachThinking,
  onShowCoachArrow,
  onStartConstructedMatch,
}) => {
  const aiBots = BOT_PROFILES.filter(
    (b) => b.styleTag !== 'human' && b.id !== 'coach-evil-levy'
  );
  const [copiedFen, setCopiedFen] = useState(false);
  const [fenDraft, setFenDraft] = useState(editorFen);
  const [fenInputError, setFenInputError] = useState(false);
  const [draftBotId, setDraftBotId] = useState<string>(
    selectedBot.styleTag === 'human' ? aiBots[0].id : selectedBot.id
  );
  const [draftModeId, setDraftModeId] = useState<GameModeId>(selectedModeId);
  const [draftColorPref, setDraftColorPref] = useState<ColorPreference>(playerColor);

  useEffect(() => {
    if (selectedBot.styleTag !== 'human') {
      setDraftBotId(selectedBot.id);
    }
  }, [selectedBot.id, selectedBot.styleTag]);

  useEffect(() => {
    setDraftModeId(selectedModeId);
  }, [selectedModeId]);

  const playMovesScrollRef = useRef<HTMLDivElement | null>(null);
  const analysisMovesScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setFenDraft(editorFen);
    setFenInputError(false);
  }, [editorFen]);

  useEffect(() => {
    if (playMovesScrollRef.current && activePly === moveHistory.length) {
      playMovesScrollRef.current.scrollTop = playMovesScrollRef.current.scrollHeight;
    }
  }, [moveHistory.length, activePly]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedFen(true);
      setTimeout(() => setCopiedFen(false), 1600);
    });
  };

  const movePairs: {
    moveNumber: number;
    white: { san: string; ply: number };
    black?: { san: string; ply: number };
  }[] = [];
  for (let i = 0; i < moveHistory.length; i += 2) {
    movePairs.push({
      moveNumber: Math.floor(i / 2) + 1,
      white: { san: moveHistory[i], ply: i + 1 },
      black: moveHistory[i + 1] ? { san: moveHistory[i + 1], ply: i + 2 } : undefined,
    });
  }

  const activeReviewedMove =
    gameReview && activePly >= 1 ? gameReview.moves[activePly - 1] : null;

  const progressPct =
    analysisProgress.total > 0
      ? Math.round((analysisProgress.completed / analysisProgress.total) * 100)
      : 0;

  const renderStepControls = () => (
    <div className="grid grid-cols-4 gap-1 px-2 py-1.5 border-t border-zinc-200 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/60 shrink-0">
      <button
        type="button"
        onClick={() => onStepToPly(0)}
        disabled={activePly === 0}
        className="flex items-center justify-center py-1 rounded-md hover:bg-zinc-200/70 dark:hover:bg-zinc-800 disabled:opacity-30 transition"
      >
        <ChevronFirst className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => onStepToPly(Math.max(0, activePly - 1))}
        disabled={activePly === 0}
        className="flex items-center justify-center py-1 rounded-md hover:bg-zinc-200/70 dark:hover:bg-zinc-800 disabled:opacity-30 transition"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => onStepToPly(Math.min(moveHistory.length, activePly + 1))}
        disabled={activePly >= moveHistory.length}
        className="flex items-center justify-center py-1 rounded-md hover:bg-zinc-200/70 dark:hover:bg-zinc-800 disabled:opacity-30 transition"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => onStepToPly(moveHistory.length)}
        disabled={activePly >= moveHistory.length}
        className="flex items-center justify-center py-1 rounded-md hover:bg-zinc-200/70 dark:hover:bg-zinc-800 disabled:opacity-30 transition"
      >
        <ChevronLast className="w-4 h-4" />
      </button>
    </div>
  );

  const isFullPageCatalogOnMobile = activeTab === 'bots' || activeTab === 'modes';

  return (
    <section
      className={`${
        isFullPageCatalogOnMobile ? 'flex flex-1' : 'hidden lg:flex'
      } w-full lg:flex-none lg:w-[385px] xl:w-[415px] shrink-0 lg:border-l border-indigo-500/15 dark:border-white/[0.08] bg-white/95 dark:bg-[#0A0B0F]/95 flex-col h-full overflow-hidden`}
    >
      {/* ================= PLAY PANEL (Zero background lag!) ================= */}
      {activeTab === 'play' && (
        <div className="flex flex-col h-full p-4 gap-3.5 overflow-hidden">
          {/* Opponent Card (Live Online Player OR Bot) */}
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900 p-3 shrink-0">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                {isOnlineMatch ? t.online.onlineMatchBadge : t.playPanel.opponent}
              </span>
              {isOnlineMatch ? (
                <button
                  type="button"
                  onClick={() => onSelectTab('online')}
                  className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  {t.nav.online}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onSelectTab('bots')}
                  className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  {t.playPanel.changeBot}
                </button>
              )}
            </div>

            {isOnlineMatch ? (
              <div className="flex items-center gap-3">
                <div className="relative w-9 h-9 rounded-xl ring-1 ring-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-mono font-bold text-xs shrink-0">
                  {(onlineOpponentName || 'OP').slice(0, 2).toUpperCase()}
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-zinc-900" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold truncate">
                      {onlineOpponentName || 'Online Player'}
                    </span>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                      LIVE
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                    {t.online.subtitle}
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  {selectedBot.avatarImage ? (
                    <img
                      src={selectedBot.avatarImage}
                      alt={selectedBot.name[language]}
                      className="w-9 h-9 rounded-xl object-cover ring-1 ring-black/10 dark:ring-white/15 shrink-0"
                    />
                  ) : (
                    <div
                      className={`w-9 h-9 rounded-xl ring-1 flex items-center justify-center font-mono font-bold text-xs shrink-0 ${selectedBot.accentClass}`}
                    >
                      {selectedBot.avatarText}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold truncate">
                        {selectedBot.name[language]}
                      </span>
                      <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-zinc-200/80 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                        {selectedBot.elo}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                      {selectedBot.subtitle[language]}
                    </p>
                  </div>
                </div>

                {selectedBot.styleTag === 'human' && (
                  <div className="mt-2.5 pt-2.5 border-t border-zinc-200/70 dark:border-zinc-800 flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={onToggleAutoFlipLocal2P}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium transition ${
                        autoFlipLocal2P
                          ? 'bg-[#5B4FE0]/15 text-[#5B4FE0] dark:bg-[#CBB7FF]/15 dark:text-[#CBB7FF]'
                          : 'bg-zinc-200/70 dark:bg-zinc-800 text-zinc-500'
                      }`}
                    >
                      <ArrowLeftRight className="w-3 h-3" />
                      <span>
                        {language === 'ru' ? 'Автоповорот' : 'Auto-flip'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={onToggleLocal2PShowEval}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium transition ${
                        local2PShowEval
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-zinc-200/70 dark:bg-zinc-800 text-zinc-500'
                      }`}
                    >
                      <BarChart3 className="w-3 h-3" />
                      <span>
                        {language === 'ru' ? 'Оценка' : 'Eval Bar'}
                      </span>
                    </button>
                  </div>
                )}

                {selectedBot.styleTag !== 'human' && (
                  <div className="mt-2.5 pt-2.5 border-t border-zinc-200/70 dark:border-zinc-800 flex items-center justify-between gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={onToggleCoach}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                        coachEnabled
                          ? 'bg-[#5B4FE0]/15 text-[#5B4FE0] dark:bg-[#CBB7FF]/15 dark:text-[#CBB7FF]'
                          : 'bg-zinc-200/70 dark:bg-zinc-800 text-zinc-500'
                      }`}
                    >
                      <GraduationCap className="w-3.5 h-3.5" />
                      <span>{language === 'ru' ? 'Тренер' : 'Coach'}</span>
                    </button>
                  </div>
                )}

                {selectedBot.styleTag !== 'human' && (
                  <div className="mt-2.5 pt-2.5 border-t border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between gap-2">
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      {t.controls.playAs}:
                    </span>
                    <div className="inline-flex rounded-lg p-0.5 bg-zinc-200/70 dark:bg-zinc-800">
                      {(['w', 'b'] as PieceColor[]).map((col) => {
                        const active = playerColor === col;
                        return (
                          <button
                            key={col}
                            type="button"
                            onClick={() => onChangePlayerColor(col)}
                            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition ${
                              active
                                ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-sm'
                                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                            }`}
                          >
                            <span
                              className={`w-2.5 h-2.5 rounded-full border ${
                                col === 'w'
                                  ? 'bg-white border-zinc-400'
                                  : 'bg-zinc-900 border-zinc-600'
                              }`}
                            />
                            {col === 'w' ? t.controls.white : t.controls.black}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Coach Live Commentary Card (when Coach Mode is enabled) */}
          {!isOnlineMatch && coachEnabled && (
            <div className="rounded-xl border border-[#5B4FE0]/25 dark:border-[#CBB7FF]/25 bg-[#EFEDFC]/60 dark:bg-white/[0.04] p-3 space-y-1.5 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#5B4FE0] dark:text-[#CBB7FF]">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>{language === 'ru' ? 'Тренер' : 'Coach'}</span>
                </span>
                {coachThinking ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#5B4FE0] dark:text-[#CBB7FF]" />
                ) : coachFeedback ? (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                      coachFeedback.verdict === 'best'
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : coachFeedback.verdict === 'good'
                        ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
                        : coachFeedback.verdict === 'inaccuracy'
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                        : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {coachFeedback.verdict === 'best'
                      ? language === 'ru'
                        ? '★ Лучший'
                        : '★ Best'
                      : coachFeedback.verdict === 'good'
                      ? language === 'ru'
                        ? '✓ Хороший'
                        : '✓ Good'
                      : coachFeedback.verdict === 'inaccuracy'
                      ? language === 'ru'
                        ? '?! Неточность'
                        : '?! Inaccuracy'
                      : coachFeedback.verdict === 'mistake'
                      ? language === 'ru'
                        ? '? Ошибка'
                        : '? Mistake'
                      : language === 'ru'
                      ? '?? Зевок'
                      : '?? Blunder'}
                  </span>
                ) : null}
              </div>

              {coachFeedback ? (
                <>
                  <p className="text-xs text-zinc-800 dark:text-zinc-200 leading-snug">
                    {coachFeedback.comment[language]}
                  </p>
                  <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-snug">
                    {coachFeedback.plan[language]}
                  </p>
                  {coachFeedback.bestMoveSan &&
                    coachFeedback.bestMoveSan !== coachFeedback.playedSan &&
                    coachFeedback.verdict !== 'best' && (
                      <button
                        type="button"
                        onClick={onShowCoachArrow}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline pt-0.5"
                      >
                        <Navigation className="w-3 h-3" />
                        <span>
                          {language === 'ru'
                            ? `Показать ${coachFeedback.bestMoveSan} на доске`
                            : `Show ${coachFeedback.bestMoveSan} on board`}
                        </span>
                      </button>
                    )}
                </>
              ) : (
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {language === 'ru'
                    ? 'Сделайте ход — тренер оценит его и подскажет дальнейший план игры.'
                    : 'Make a move — the Coach will evaluate it and explain the strategic plan.'}
                </p>
              )}
            </div>
          )}

          {/* Contained Move History */}
          <div className="flex-1 min-h-[160px] max-h-[240px] lg:max-h-none flex flex-col rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/40 dark:bg-zinc-950/50 overflow-hidden">
            <div className="px-3 py-2 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between shrink-0">
              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                {t.playPanel.moves}
              </span>
              <span className="text-[11px] font-mono text-zinc-400">
                {moveHistory.length > 0 ? `${moveHistory.length} ply` : ''}
              </span>
            </div>

            <div ref={playMovesScrollRef} className="flex-1 overflow-y-auto p-2">
              {movePairs.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-zinc-400 dark:text-zinc-500 py-6 text-center px-4">
                  {t.playPanel.noMovesYet}
                </div>
              ) : (
                <div className="space-y-0.5 font-mono text-xs">
                  {movePairs.map((pair) => (
                    <div
                      key={pair.moveNumber}
                      className="grid grid-cols-[34px_1fr_1fr] items-center gap-1 px-2 py-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/40"
                    >
                      <span className="text-zinc-400 dark:text-zinc-500">
                        {pair.moveNumber}.
                      </span>
                      <button
                        type="button"
                        onClick={() => onStepToPly(pair.white.ply)}
                        className={`text-left px-1.5 py-0.5 rounded font-medium transition ${
                          activePly === pair.white.ply
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                            : 'text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
                        }`}
                      >
                        {pair.white.san}
                      </button>
                      {pair.black ? (
                        <button
                          type="button"
                          onClick={() => onStepToPly(pair.black!.ply)}
                          className={`text-left px-1.5 py-0.5 rounded font-medium transition ${
                            activePly === pair.black.ply
                              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                              : 'text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
                          }`}
                        >
                          {pair.black.san}
                        </button>
                      ) : (
                        <span />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {moveHistory.length > 0 && renderStepControls()}
          </div>

          {/* Action Controls */}
          <div className="space-y-2 shrink-0">
            {/* Post-Game Review Button: emphasized once game is finished or moves exist */}
            {moveHistory.length > 0 && (
              <button
                type="button"
                onClick={onLaunchPostGameReview}
                className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition shadow-sm ${
                  isGameFinished
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white ring-2 ring-emerald-500/30'
                    : 'bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>{t.controls.reviewGame}</span>
              </button>
            )}

            {isOnlineMatch ? (
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={onLeaveOnlineMatch}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white transition shadow-sm"
                >
                  <Globe className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t.postGame.backToLobbyBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={onResignOrFinishGame}
                  disabled={isGameFinished}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium border border-zinc-200 dark:border-zinc-800 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-500/30 disabled:opacity-40 disabled:pointer-events-none transition"
                >
                  <Flag className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t.controls.resignGame}</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={onNewGame}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white transition shadow-sm"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t.controls.newGame}</span>
                </button>

                <button
                  type="button"
                  onClick={onUndoMove}
                  disabled={moveHistory.length === 0 || isGameFinished}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:pointer-events-none transition"
                >
                  <Undo2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t.controls.undoMove}</span>
                </button>

                <button
                  type="button"
                  onClick={onResignOrFinishGame}
                  disabled={moveHistory.length === 0 || isGameFinished}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium border border-zinc-200 dark:border-zinc-800 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-500/30 disabled:opacity-40 disabled:pointer-events-none transition"
                >
                  <Flag className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t.controls.resignGame}</span>
                </button>
              </div>
            )}

            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={onFlipBoard}
                className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-xl text-xs font-medium border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 transition"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span className="truncate">{t.controls.flipBoard}</span>
              </button>

              <button
                type="button"
                onClick={onOpenCurrentInEditor}
                className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-xl text-xs font-medium border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 transition"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span className="truncate">{t.controls.editCurrentPos}</span>
              </button>

              <button
                type="button"
                onClick={() => copyToClipboard(currentFen)}
                className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-xl text-xs font-medium border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 transition"
              >
                {copiedFen ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="truncate text-emerald-600 dark:text-emerald-400">
                      {t.controls.copied}
                    </span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span className="truncate">{t.controls.copyFen}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= INTERACTIVE THEORY & POST-GAME REVIEW PANEL ================= */}
      {activeTab === 'analysis' && (
        <div className="flex flex-col h-full p-4 gap-3 overflow-hidden">
          {/* Header & Toggles */}
          <div className="flex items-center justify-between gap-2 shrink-0">
            <div>
              <h2 className="text-sm font-semibold tracking-tight">
                {t.analysisPanel.title}
              </h2>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {t.analysisPanel.subtitle}
              </p>
            </div>

            {!isAnalyzing && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onToggleEvalBar}
                  className={`px-2 py-1 rounded-lg text-[11px] font-medium transition ${
                    showEvalBar
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
                  }`}
                >
                  {t.controls.evalBarToggle}
                </button>
                <button
                  type="button"
                  onClick={onToggleBestMoveArrow}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium transition ${
                    showBestMoveArrow
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
                  }`}
                >
                  <Navigation className="w-3 h-3" />
                  {t.controls.bestArrowToggle}
                </button>
              </div>
            )}
          </div>

          {/* 2-Mode Switcher: Theory (Free Interactive Moves) vs Post-Game Review */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-white/[0.05] shrink-0">
            <button
              type="button"
              onClick={() => onChangeAnalysisMode('live')}
              className={`py-1.5 rounded-lg text-xs font-semibold transition ${
                analysisMode === 'live'
                  ? 'bg-white dark:bg-[#161822] text-zinc-900 dark:text-zinc-100 shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              {t.analysisPanel.liveTab}
            </button>
            <button
              type="button"
              onClick={() => onChangeAnalysisMode('review')}
              className={`py-1.5 rounded-lg text-xs font-semibold transition ${
                analysisMode === 'review'
                  ? 'bg-white dark:bg-[#161822] text-zinc-900 dark:text-zinc-100 shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              {t.analysisPanel.reviewTab}
            </button>
          </div>

          {/* STATE 1: BACKGROUND WORKER LOADING SCREEN (Post-Game Review only) */}
          {analysisMode === 'review' && isAnalyzing ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-950/50">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>

              <div className="space-y-1">
                <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {t.analysisPanel.loadingTitle}
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                  {t.analysisPanel.loadingStep}
                </div>
              </div>

              <div className="w-full max-w-[240px] space-y-1.5">
                <div className="h-2 w-full rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 via-violet-500 to-emerald-500 transition-all duration-150"
                    style={{ width: `${Math.max(8, progressPct)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                  <span>
                    {analysisProgress.completed} / {analysisProgress.total}
                  </span>
                  <span>{progressPct}%</span>
                </div>
              </div>
            </div>
          ) : (
            /* STATE 2: INSTANTANEOUS CACHED PLAYBACK */
            <>
              {/* Cached Position Evaluation & Top Continuations */}
              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900 p-3 space-y-2 shrink-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-md font-mono font-bold text-xs ${
                        liveEval.evalWhiteCp >= 0
                          ? 'bg-zinc-200 text-zinc-900 dark:bg-zinc-100 dark:text-zinc-950'
                          : 'bg-zinc-800 text-zinc-100'
                      }`}
                    >
                      {formatEvalScore(liveEval.evalWhiteCp, liveEval.mateIn)}
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                      {t.analysisPanel.evalLabel}
                      {isLiveEvaluating && (
                        <Loader2 className="w-3 h-3 animate-spin text-emerald-500" />
                      )}
                    </span>
                  </div>

                  {liveEval.bestMoveSan && liveEval.bestMoveFrom && liveEval.bestMoveTo && (
                    <button
                      type="button"
                      onClick={() =>
                        onPlaySuggestedMove(liveEval.bestMoveFrom!, liveEval.bestMoveTo!)
                      }
                      className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-md bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 transition"
                    >
                      <span className="font-mono font-semibold">
                        ★ {liveEval.bestMoveSan}
                      </span>
                    </button>
                  )}
                </div>

                {liveEval.topLines.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1 border-t border-zinc-200/70 dark:border-zinc-800">
                    {liveEval.topLines.map((line, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => onPlaySuggestedMove(line.from, line.to)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono bg-white dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800 hover:border-emerald-500/60 hover:bg-emerald-500/5 transition"
                      >
                        <span className="text-zinc-500">
                          {formatEvalScore(line.evalWhiteCp, null)}
                        </span>
                        <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                          {line.san}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Active Move Classification Card (in Review mode) */}
                {analysisMode === 'review' && activeReviewedMove && (
                  <div
                    className={`px-2.5 py-2 rounded-lg text-xs space-y-0.5 ${
                      CLASSIFICATION_META[activeReviewedMove.classification].pillClass
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold">
                        {CLASSIFICATION_META[activeReviewedMove.classification].symbol}{' '}
                        {activeReviewedMove.san} —{' '}
                        {
                          t.analysisPanel.classifications[
                            activeReviewedMove.classification
                          ]
                        }
                      </span>
                      {activeReviewedMove.classification !== 'best' &&
                        activeReviewedMove.classification !== 'brilliant' &&
                        activeReviewedMove.bestMoveSan !== activeReviewedMove.san && (
                          <span className="font-mono text-[11px] opacity-90 shrink-0">
                            {t.analysisPanel.wasBest}: {activeReviewedMove.bestMoveSan}
                          </span>
                        )}
                    </div>

                    {(activeReviewedMove.classification === 'brilliant' ||
                      activeReviewedMove.classification === 'tricky') && (
                      <p className="text-[11px] opacity-90 leading-snug">
                        {
                          t.analysisPanel.classificationHints[
                            activeReviewedMove.classification
                          ]
                        }
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Accuracy % & Classification Summary (only in Review mode) */}
              {analysisMode === 'review' && gameReview && gameReview.moves.length > 0 && (
                <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/60 p-2.5 space-y-2 shrink-0">
                  <div className="grid grid-cols-3 items-center text-center">
                    <div className="px-2 py-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 font-mono font-bold text-sm">
                      {gameReview.accuracyWhite}%
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      {t.analysisPanel.accuracyLabel}
                    </span>
                    <div className="px-2 py-0.5 rounded-lg bg-zinc-900 text-white dark:bg-zinc-800 font-mono font-bold text-sm">
                      {gameReview.accuracyBlack}%
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-y-0.5 text-[11px] pt-1 border-t border-zinc-100 dark:border-zinc-800/80">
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
                          <span className="font-mono font-semibold text-center text-zinc-700 dark:text-zinc-300">
                            {wCount}
                          </span>
                          <span
                            className={`text-center font-semibold truncate ${CLASSIFICATION_META[cls].dotClass}`}
                          >
                            {CLASSIFICATION_META[cls].symbol}{' '}
                            {t.analysisPanel.classifications[cls]}
                          </span>
                          <span className="font-mono font-semibold text-center text-zinc-700 dark:text-zinc-300">
                            {bCount}
                          </span>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Move List (Interactive Theory & Annotated Review) */}
              <div className="flex-1 min-h-[110px] max-h-[210px] lg:max-h-none flex flex-col rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/40 dark:bg-zinc-950/50 overflow-hidden">
                <div ref={analysisMovesScrollRef} className="flex-1 overflow-y-auto p-2">
                  {movePairs.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-zinc-400 dark:text-zinc-500 text-center px-4 py-4 leading-relaxed">
                      {analysisMode === 'live'
                        ? t.analysisPanel.liveHint
                        : t.analysisPanel.noMovesToReview}
                    </div>
                  ) : (
                    <div className="space-y-0.5 font-mono text-xs">
                      {movePairs.map((pair) => {
                        const wRec =
                          analysisMode === 'review' && gameReview
                            ? gameReview.moves[pair.white.ply - 1]
                            : undefined;
                        const bRec =
                          analysisMode === 'review' && gameReview && pair.black
                            ? gameReview.moves[pair.black.ply - 1]
                            : undefined;
                        return (
                          <div
                            key={pair.moveNumber}
                            className="grid grid-cols-[30px_1fr_1fr] items-center gap-1 px-2 py-1 rounded-lg"
                          >
                            <span className="text-zinc-400">{pair.moveNumber}.</span>

                            <button
                              type="button"
                              onClick={() => onStepToPly(pair.white.ply)}
                              className={`flex items-center justify-between px-1.5 py-0.5 rounded transition ${
                                activePly === pair.white.ply
                                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                                  : 'hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
                              }`}
                            >
                              <span>{pair.white.san}</span>
                              {wRec && (
                                <span
                                  className={`text-[10px] font-extrabold ${
                                    activePly === pair.white.ply
                                      ? 'opacity-95'
                                      : CLASSIFICATION_META[wRec.classification].dotClass
                                  }`}
                                >
                                  {CLASSIFICATION_META[wRec.classification].symbol}
                                </span>
                              )}
                            </button>

                            {pair.black ? (
                              <button
                                type="button"
                                onClick={() => onStepToPly(pair.black!.ply)}
                                className={`flex items-center justify-between px-1.5 py-0.5 rounded transition ${
                                  activePly === pair.black.ply
                                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                                    : 'hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
                                }`}
                              >
                                <span>{pair.black.san}</span>
                                {bRec && (
                                  <span
                                    className={`text-[10px] font-extrabold ${
                                      activePly === pair.black.ply
                                        ? 'opacity-95'
                                        : CLASSIFICATION_META[bRec.classification].dotClass
                                    }`}
                                  >
                                    {CLASSIFICATION_META[bRec.classification].symbol}
                                  </span>
                                )}
                              </button>
                            ) : (
                              <span />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {moveHistory.length > 0 && renderStepControls()}
              </div>

              {/* Footer Action */}
              <div className="grid grid-cols-2 gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onStepToPly(moveHistory.length);
                    onSelectTab('play');
                  }}
                  className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white transition"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {t.analysisPanel.backToPlay}
                </button>
                <button
                  type="button"
                  onClick={onOpenCurrentInEditor}
                  className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  {t.controls.editCurrentPos}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* ================= EDITOR PANEL ================= */}
      {activeTab === 'editor' && (
        <div className="flex flex-col h-full p-4 gap-3.5 overflow-y-auto">
          <div>
            <h2 className="text-sm font-semibold tracking-tight">
              {t.editorPanel.title}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {t.editorPanel.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onChangeEditorTool({ kind: 'pointer' })}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-medium border transition ${
                editorTool.kind === 'pointer'
                  ? 'border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                  : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
              }`}
            >
              <Hand className="w-3.5 h-3.5" />
              {t.editorPanel.pointer}
            </button>

            <button
              type="button"
              onClick={() => onChangeEditorTool({ kind: 'trash' })}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-medium border transition ${
                editorTool.kind === 'trash'
                  ? 'border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                  : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
              }`}
            >
              <Eraser className="w-3.5 h-3.5" />
              {t.editorPanel.eraser}
            </button>
          </div>

          <div className="space-y-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/90 p-2.5">
            <div>
              <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                {t.editorPanel.whitePieces}
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {PIECE_ORDER.map((role) => {
                  const selected =
                    editorTool.kind === 'piece' &&
                    editorTool.piece.color === 'w' &&
                    editorTool.piece.type === role;
                  return (
                    <button
                      key={`w-${role}`}
                      type="button"
                      onClick={() =>
                        onChangeEditorTool({
                          kind: 'piece',
                          piece: { color: 'w', type: role },
                        })
                      }
                      className={`aspect-square rounded-lg p-1.5 border transition flex items-center justify-center ${
                        selected
                          ? 'border-indigo-500 bg-indigo-500/15 ring-2 ring-indigo-500/20'
                          : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-800/80 hover:border-zinc-400 dark:hover:border-zinc-600'
                      }`}
                    >
                      <PieceSvg piece={{ color: 'w', type: role }} />
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                {t.editorPanel.blackPieces}
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {PIECE_ORDER.map((role) => {
                  const selected =
                    editorTool.kind === 'piece' &&
                    editorTool.piece.color === 'b' &&
                    editorTool.piece.type === role;
                  return (
                    <button
                      key={`b-${role}`}
                      type="button"
                      onClick={() =>
                        onChangeEditorTool({
                          kind: 'piece',
                          piece: { color: 'b', type: role },
                        })
                      }
                      className={`aspect-square rounded-lg p-1.5 border transition flex items-center justify-center ${
                        selected
                          ? 'border-indigo-500 bg-indigo-500/15 ring-2 ring-indigo-500/20'
                          : 'border-zinc-200 dark:border-zinc-800 bg-zinc-200/70 dark:bg-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600'
                      }`}
                    >
                      <PieceSvg piece={{ color: 'b', type: role }} />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => onApplyPreset('standard')}
              className="px-2 py-1.5 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              {t.editorPanel.presetStandard}
            </button>
            <button
              type="button"
              onClick={() => onApplyPreset('kings')}
              className="px-2 py-1.5 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              {t.editorPanel.presetKingsOnly}
            </button>
            <button
              type="button"
              onClick={() => onApplyPreset('empty')}
              className="px-2 py-1.5 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-800 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 transition"
            >
              {t.editorPanel.presetEmpty}
            </button>
          </div>

          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-2.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
                {t.editorPanel.turnToMove}
              </span>
              <div className="inline-flex rounded-lg p-0.5 bg-zinc-100 dark:bg-zinc-800">
                {(['w', 'b'] as PieceColor[]).map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => onChangeEditorTurn(col)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition ${
                      editorTurn === col
                        ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-sm'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {col === 'w' ? t.controls.white : t.controls.black}
                  </button>
                ))}
              </div>
            </div>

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
                  className="flex items-center gap-2 px-2 py-1 rounded-lg border border-zinc-200/80 dark:border-zinc-800 cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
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
                    className="rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-zinc-700 dark:text-zinc-300">{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                {t.editorPanel.fenLabel}
              </label>
              <button
                type="button"
                onClick={() => copyToClipboard(editorFen)}
                className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                {copiedFen ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copiedFen ? t.controls.copied : t.controls.copyFen}
              </button>
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={fenDraft}
                onChange={(e) => {
                  setFenDraft(e.target.value);
                  setFenInputError(false);
                }}
                className={`flex-1 min-w-0 px-2.5 py-1.5 rounded-lg font-mono text-[11px] bg-zinc-50 dark:bg-zinc-950 border focus:outline-none ${
                  fenInputError
                    ? 'border-rose-500 text-rose-600 dark:text-rose-400'
                    : 'border-zinc-200 dark:border-zinc-800 focus:border-indigo-500'
                }`}
              />
              <button
                type="button"
                onClick={() => {
                  const ok = onApplyCustomFen(fenDraft);
                  if (!ok) setFenInputError(true);
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-200/80 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 transition shrink-0"
              >
                {t.editorPanel.applyFen}
              </button>
            </div>
          </div>

          <div className="mt-auto space-y-2 pt-1">
            <div
              className={`flex items-start gap-2 p-2 rounded-xl text-xs border ${
                isEditorFenPlayable
                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300'
                  : 'bg-amber-500/10 border-amber-500/25 text-amber-800 dark:text-amber-300'
              }`}
            >
              {isEditorFenPlayable ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
              )}
              <span className="leading-snug">
                {isEditorFenPlayable
                  ? t.editorPanel.validPosition
                  : t.editorPanel.invalidPositionHint}
              </span>
            </div>

            <button
              type="button"
              disabled={!isEditorFenPlayable}
              onClick={onPlayOnlineFromEditorPosition}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-40 disabled:pointer-events-none transition"
            >
              <Globe className="w-3.5 h-3.5" />
              <span className="truncate">{t.editorPanel.playOnlineFromPos}</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!isEditorFenPlayable}
                onClick={onAnalyzeFromEditorPosition}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-40 disabled:pointer-events-none transition"
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span className="truncate">{t.editorPanel.analyzeFromPos}</span>
              </button>

              <button
                type="button"
                disabled={!isEditorFenPlayable}
                onClick={onStartFromEditorPosition}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white disabled:opacity-40 disabled:pointer-events-none transition"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span className="truncate">{t.editorPanel.startGameFromPos}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MATCH CONSTRUCTOR (Bot vs Friend / Pass & Play) ================= */}
      {activeTab === 'bots' && (() => {
        const focusedBot =
          aiBots.find((b) => b.id === draftBotId) || aiBots[0];
        const focusedMode =
          GAME_MODES.find((m) => m.id === draftModeId) || GAME_MODES[0];

        return (
          <div className="flex flex-col h-full p-4 gap-3.5 overflow-y-auto">
            <div>
              <h2 className="text-base font-bold tracking-tight">
                {language === 'ru' ? 'Конструктор партии' : 'Game Setup'}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {constructorMode === 'bot'
                  ? language === 'ru'
                    ? 'Выберите бота, режим и цвет, затем нажмите «Играть»'
                    : 'Choose a bot, mode, and side, then press Play'
                  : constructorMode === 'coach'
                  ? language === 'ru'
                    ? 'Evil Levy играет на выбранном рейтинге и разбирает каждый ваш ход'
                    : 'Evil Levy plays at your chosen ELO and coaches every move'
                  : language === 'ru'
                  ? 'Локальная игра вдвоём на одном устройстве'
                  : 'Local Pass & Play match on one screen'}
              </p>
            </div>

            {/* 3-Tab Switcher: With Bot vs With Coach (Evil Levy) vs With Friend (2P) */}
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-white/[0.05] shrink-0">
              <button
                type="button"
                onClick={() => onChangeConstructorMode('bot')}
                className={`py-1.5 rounded-lg text-[11px] font-semibold transition ${
                  constructorMode === 'bot'
                    ? 'bg-white dark:bg-[#161822] text-zinc-900 dark:text-zinc-100 shadow-xs'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                {language === 'ru' ? 'С ботом' : 'Vs Bot'}
              </button>
              <button
                type="button"
                onClick={() => onChangeConstructorMode('coach')}
                className={`py-1.5 rounded-lg text-[11px] font-semibold transition ${
                  constructorMode === 'coach'
                    ? 'bg-white dark:bg-[#161822] text-zinc-900 dark:text-zinc-100 shadow-xs'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                {language === 'ru' ? 'С тренером' : 'Vs Coach'}
              </button>
              <button
                type="button"
                onClick={() => onChangeConstructorMode('friend')}
                className={`py-1.5 rounded-lg text-[11px] font-semibold transition ${
                  constructorMode === 'friend'
                    ? 'bg-white dark:bg-[#161822] text-zinc-900 dark:text-zinc-100 shadow-xs'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                {language === 'ru' ? 'С другом' : 'Friend 2P'}
              </button>
            </div>

            {constructorMode === 'bot' ? (
              <>
                {/* Selected Bot Details Card */}
                <div className="rounded-2xl border border-indigo-500/20 dark:border-white/[0.1] bg-[#EFEDFC]/70 dark:bg-white/[0.04] p-3.5 space-y-2 shrink-0">
                  <div className="flex items-center gap-3">
                    {focusedBot.avatarImage ? (
                      <img
                        src={focusedBot.avatarImage}
                        alt={focusedBot.name[language]}
                        className="w-12 h-12 rounded-xl object-cover ring-1 ring-black/10 dark:ring-white/15 shrink-0"
                      />
                    ) : (
                      <div
                        className={`w-11 h-11 rounded-xl ring-1 flex items-center justify-center font-mono font-bold text-sm shrink-0 ${focusedBot.accentClass}`}
                      >
                        {focusedBot.avatarText}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-bold truncate">
                          {focusedBot.name[language]}
                        </span>
                        <span className="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded bg-white/80 dark:bg-black/40 text-zinc-800 dark:text-zinc-200">
                          {focusedBot.elo}
                        </span>
                        {focusedBot.chessiksReward && (
                          <span
                            title={t.chessiks.name}
                            className="inline-flex items-center gap-0.5 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-[#D2F66A] text-[#111218] dark:bg-[#DE8B5C]/25 dark:text-[#F4B084]"
                          >
                            <Coins className="w-2.5 h-2.5" />+{focusedBot.chessiksReward}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 truncate mt-0.5">
                        {focusedBot.subtitle[language]}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {focusedBot.description[language]}
                  </p>
                </div>

                {/* Square AI Bot Tiles Grid */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                    {t.playPanel.opponent}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {aiBots.map((bot) => {
                      const active = focusedBot.id === bot.id;
                      const shortLabel = bot.name[language].split('•')[0].trim();
                      return (
                        <button
                          key={bot.id}
                          type="button"
                          onClick={() => {
                            setDraftBotId(bot.id);
                            onSelectBot(bot.id);
                          }}
                          className={`aspect-square rounded-2xl border p-2 flex flex-col items-center justify-center gap-1 transition ${
                            active
                              ? 'border-[#5B4FE0]/65 dark:border-[#CBB7FF]/50 bg-[#EFEDFC]/70 dark:bg-white/[0.07]'
                              : 'border-zinc-200 dark:border-white/[0.08] bg-white/80 dark:bg-black/25 hover:border-[#5B4FE0]/40 dark:hover:border-white/[0.2]'
                          }`}
                        >
                          {bot.avatarImage ? (
                            <img
                              src={bot.avatarImage}
                              alt={bot.name[language]}
                              className="w-11 h-11 rounded-xl object-cover ring-1 ring-black/10 dark:ring-white/15"
                            />
                          ) : (
                            <span
                              className={`w-9 h-9 rounded-xl ring-1 flex items-center justify-center font-mono font-bold text-xs ${bot.accentClass}`}
                            >
                              {bot.avatarText}
                            </span>
                          )}
                          <span className="text-[10px] font-semibold truncate max-w-full text-zinc-700 dark:text-zinc-300">
                            {shortLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : constructorMode === 'coach' ? (
              /* Dedicated Play with Coach (Evil Levy) Card + ELO Picker */
              <div className="space-y-3">
                <div className="rounded-2xl border border-rose-500/30 dark:border-rose-400/25 bg-gradient-to-br from-rose-500/10 via-[#EFEDFC]/70 to-indigo-500/10 dark:from-rose-500/12 dark:via-white/[0.04] dark:to-violet-500/10 p-3.5 space-y-2.5">
                  <div className="flex items-center gap-3">
                    <img
                      src="./icons/coach-evil-levy.jpg"
                      alt="Evil Levy"
                      className="w-14 h-14 rounded-2xl object-cover ring-2 ring-rose-500/40 shrink-0 shadow-md"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-bold">Evil Levy</span>
                        <span className="px-1.5 py-0.5 rounded font-mono text-[10px] font-bold bg-rose-500/20 text-rose-700 dark:text-rose-300">
                          {coachElo} ELO
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-600 dark:text-zinc-300 mt-0.5 leading-snug">
                        {language === 'ru'
                          ? 'Тренер в реальном времени: оценивает каждый ход, показывает промахи и план игры.'
                          : 'Live chess coach: grades every move, spots blunders, and explains the plan.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Selectable Coach ELO Strength */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                    <span>
                      {language === 'ru' ? 'Рейтинг игры тренера' : 'Coach Playing ELO'}
                    </span>
                    <span className="font-mono text-[#5B4FE0] dark:text-[#CBB7FF]">
                      {coachElo} ELO
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[800, 1200, 1500, 1800, 2100, 2500].map((elo) => {
                      const active = coachElo === elo;
                      return (
                        <button
                          key={elo}
                          type="button"
                          onClick={() => onChangeCoachElo(elo)}
                          className={`py-2 rounded-xl font-mono text-xs font-bold border transition ${
                            active
                              ? 'border-[#5B4FE0] dark:border-[#CBB7FF] bg-[#5B4FE0] text-white dark:bg-[#CBB7FF] dark:text-[#07070A] shadow-xs'
                              : 'border-zinc-200 dark:border-white/[0.08] bg-white/80 dark:bg-black/25 text-zinc-700 dark:text-zinc-300 hover:border-[#5B4FE0]/40'
                          }`}
                        >
                          {elo}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              /* Friend (2 Players Pass & Play) Card + Settings */
              <div className="space-y-2.5">
                <div className="rounded-2xl border border-indigo-500/20 dark:border-white/[0.1] bg-[#EFEDFC]/70 dark:bg-white/[0.04] p-3.5 flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#5B4FE0]/15 text-[#5B4FE0] dark:bg-[#CBB7FF]/15 dark:text-[#CBB7FF] flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold">
                      {language === 'ru' ? 'Игра с другом (2 игрока)' : 'Play with a Friend (2P)'}
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                      {language === 'ru'
                        ? 'Делайте ходы по очереди за белых и чёрных на одном экране'
                        : 'Take turns playing White and Black on the same device'}
                    </p>
                  </div>
                </div>

                {/* Toggle 1: Auto-flip board after each move */}
                <button
                  type="button"
                  onClick={onToggleAutoFlipLocal2P}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white/80 dark:bg-black/25 hover:border-[#5B4FE0]/40 dark:hover:border-white/[0.18] transition text-left"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold">
                      {language === 'ru'
                        ? 'Поворачивать доску после хода'
                        : 'Flip board after each move'}
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {language === 'ru'
                        ? 'Удобно играть вдвоём за телефоном или в «Туман войны»'
                        : 'Great for passing a phone or playing Fog of War'}
                    </p>
                  </div>
                  <span
                    className={`w-10 h-6 rounded-full p-0.5 transition shrink-0 flex items-center ${
                      autoFlipLocal2P
                        ? 'bg-[#5B4FE0] dark:bg-[#CBB7FF] justify-end'
                        : 'bg-zinc-300 dark:bg-zinc-700 justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white dark:bg-[#07070A] shadow-xs" />
                  </span>
                </button>

                {/* Toggle 2: Live Position Evaluation (Eval Bar) */}
                <button
                  type="button"
                  onClick={onToggleLocal2PShowEval}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white/80 dark:bg-black/25 hover:border-[#5B4FE0]/40 dark:hover:border-white/[0.18] transition text-left"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold">
                      {language === 'ru'
                        ? 'Оценка позиции (Stockfish)'
                        : 'Live position evaluation'}
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {language === 'ru'
                        ? 'Показывать шкалу перевеса во время партии'
                        : 'Show the live Stockfish evaluation bar during play'}
                    </p>
                  </div>
                  <span
                    className={`w-10 h-6 rounded-full p-0.5 transition shrink-0 flex items-center ${
                      local2PShowEval
                        ? 'bg-emerald-500 justify-end'
                        : 'bg-zinc-300 dark:bg-zinc-700 justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
                  </span>
                </button>
              </div>
            )}

            {/* Game Mode Picker with ? Rules Hint */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                  {t.modesView.title}
                </span>
                <button
                  type="button"
                  onClick={() => onShowModeRules(draftModeId)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5B4FE0] dark:text-[#CBB7FF] hover:underline"
                >
                  <HelpCircle className="w-3 h-3" />
                  <span>{focusedMode.name[language]}</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {GAME_MODES.map((m) => {
                  const active = draftModeId === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setDraftModeId(m.id)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-medium transition ${
                        active
                          ? 'bg-[#5B4FE0] text-white dark:bg-[#CBB7FF] dark:text-[#07070A] shadow-xs'
                          : 'bg-zinc-100 dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-white/[0.12]'
                      }`}
                    >
                      {m.name[language]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Side / Color Picker (for Bot & Coach modes) */}
            {(constructorMode === 'bot' || constructorMode === 'coach') && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                  {t.online.colorPrefLabel}
                </div>
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-zinc-100 dark:bg-white/[0.05]">
                  {(
                    [
                      ['w', t.controls.white],
                      ['random', t.online.colorRandom],
                      ['b', t.controls.black],
                    ] as [ColorPreference, string][]
                  ).map(([pref, label]) => (
                    <button
                      key={pref}
                      type="button"
                      onClick={() => setDraftColorPref(pref)}
                      className={`py-1.5 rounded-lg text-xs font-semibold transition ${
                        draftColorPref === pref
                          ? 'bg-white dark:bg-[#161822] text-zinc-900 dark:text-zinc-100 shadow-xs'
                          : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Coach Mode Toggle in Constructor (hidden when already in dedicated Coach tab) */}
            {constructorMode !== 'coach' && (
              <button
                type="button"
                onClick={onToggleCoach}
                className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white/80 dark:bg-black/25 hover:border-[#5B4FE0]/40 dark:hover:border-white/[0.18] transition text-left"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <GraduationCap className="w-4 h-4 text-[#5B4FE0] dark:text-[#CBB7FF] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold">
                      {language === 'ru' ? 'Комментарии тренера (Evil Levy)' : 'Coach Commentary (Evil Levy)'}
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                      {language === 'ru'
                        ? 'Разбор каждого хода и план игры'
                        : 'Move-by-move feedback and strategic plans'}
                    </p>
                  </div>
                </div>
                <span
                  className={`w-10 h-6 rounded-full p-0.5 transition shrink-0 flex items-center ${
                    coachEnabled
                      ? 'bg-[#5B4FE0] dark:bg-[#CBB7FF] justify-end'
                      : 'bg-zinc-300 dark:bg-zinc-700 justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white dark:bg-[#07070A] shadow-xs" />
                </span>
              </button>
            )}

            {/* Start Match CTA */}
            <div className="mt-auto pt-2">
              <button
                type="button"
                onClick={() =>
                  constructorMode === 'friend'
                    ? onStartConstructedMatch('local-human', draftModeId, 'w')
                    : constructorMode === 'coach'
                    ? onStartConstructedMatch('coach-evil-levy', draftModeId, draftColorPref)
                    : onStartConstructedMatch(focusedBot.id, draftModeId, draftColorPref)
                }
                className="btn-editorial-primary w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold shadow-md transition"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>
                  {constructorMode === 'friend'
                    ? language === 'ru'
                      ? 'Играть с другом'
                      : 'Play with Friend'
                    : constructorMode === 'coach'
                    ? language === 'ru'
                      ? `Играть с Evil Levy (${coachElo})`
                      : `Play Evil Levy (${coachElo})`
                    : t.nav.play}
                </span>
              </button>
            </div>
          </div>
        );
      })()}

      {/* ================= MODES CATALOG PANEL ================= */}
      {activeTab === 'modes' && (
        <div className="flex flex-col h-full p-4 gap-3.5 overflow-y-auto">
          <div>
            <h2 className="text-base font-semibold tracking-tight">
              {t.modesView.title}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {t.modesView.subtitle}
            </p>
          </div>

          <div className="space-y-2.5">
            {GAME_MODES.map((mode) => {
              const isActive = selectedModeId === mode.id;
              return (
                <div
                  key={mode.id}
                  className={`rounded-xl border p-3.5 transition ${
                    isActive
                      ? 'border-zinc-900 dark:border-zinc-200 bg-zinc-50 dark:bg-zinc-800/60'
                      : mode.available
                      ? 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                      : 'border-dashed border-zinc-200 dark:border-zinc-800 opacity-85'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          isActive
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300'
                        }`}
                      >
                        {renderModeIcon(mode.iconName)}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">
                          {mode.name[language]}
                        </span>
                        {mode.badge && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-500/15 text-rose-600 dark:text-rose-400">
                            {mode.badge[language]}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onShowModeRules(mode.id);
                        }}
                        title={t.modesView.rulesHintTooltip}
                        aria-label={`${t.modesView.rulesHintTooltip}: ${mode.name[language]}`}
                        className="w-7 h-7 rounded-full flex items-center justify-center bg-[#EFEDFC] text-[#5B4FE0] hover:bg-[#5B4FE0] hover:text-white dark:bg-white/[0.07] dark:text-zinc-300 dark:hover:bg-[#CBB7FF]/20 dark:hover:text-[#CBB7FF] transition"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                      </button>

                      {mode.available ? (
                        <button
                          type="button"
                          onClick={() => {
                            onSelectMode(mode.id);
                            onSelectTab('play');
                          }}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium shrink-0 ${
                            isActive
                              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200'
                          }`}
                        >
                          {isActive ? t.modesView.activeMode : t.modesView.selectMode}
                        </button>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 shrink-0">
                          {t.modesView.plannedBadge}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
                    {mode.description[language]}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
