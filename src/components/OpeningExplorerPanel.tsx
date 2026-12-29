import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  Cpu,
  GraduationCap,
  Lightbulb,
  Loader2,
  RotateCcw,
  Shuffle,
  Swords,
} from 'lucide-react';
import {
  OPENING_CATALOG,
  OpeningBranch,
  OpeningFamily,
} from '../constants/openings';
import { Language, LiveEvalResult, PieceColor, PieceRole } from '../types/chess';
import {
  ExplorerPositionData,
  ExplorerSource,
  formatGameCount,
} from '../utils/openingExplorer';

export type TrainerMode = 'study' | 'practice';

export interface TrainerSessionState {
  familyId: string;
  branchId: string;
  mode: TrainerMode;
  isRandomPractice: boolean;
  practiceStreak: number;
  side: PieceColor;
  targetMoves: string[];
  currentPly: number;
  mistakes: number;
  attempts: number;
  wrongMoveFlash: string | null;
  showHintArrow: boolean;
  completed: boolean;
}

interface OpeningExplorerPanelProps {
  language: Language;
  subMode: 'explorer' | 'trainer';
  onChangeSubMode: (mode: 'explorer' | 'trainer') => void;

  // Explorer state
  explorerSource: ExplorerSource;
  onChangeExplorerSource: (source: ExplorerSource) => void;
  explorerData: ExplorerPositionData | null;
  explorerLoading: boolean;
  moveHistory: string[];
  activePly: number;
  onStepToPly: (ply: number) => void;
  onResetLine: () => void;
  onPlayExplorerMove: (from: string, to: string, promotion?: PieceRole) => void;
  showEngineMoves: boolean;
  onToggleEngineMoves: () => void;
  engineEval: LiveEvalResult | null;
  engineLoading: boolean;

  // Trainer state
  trainerSession: TrainerSessionState | null;
  masteredBranchIds: string[];
  onStartDrill: (family: OpeningFamily, branch: OpeningBranch, mode?: TrainerMode) => void;
  onStartRandomPractice: (family: OpeningFamily) => void;
  onStepStudyMove: () => void;
  onLoadBranchInExplorer: (family: OpeningFamily, branch: OpeningBranch) => void;
  onRequestHint: () => void;
  onRestartDrill: () => void;
  onExitDrill: () => void;

  // Cross-workspace actions
  onAnalyzeCurrentLine: () => void;
  onPlayCurrentFromBot: () => void;
}

export const OpeningExplorerPanel: React.FC<OpeningExplorerPanelProps> = ({
  language,
  subMode,
  onChangeSubMode,
  explorerSource,
  onChangeExplorerSource,
  explorerData,
  explorerLoading,
  moveHistory,
  activePly,
  onStepToPly,
  onResetLine,
  onPlayExplorerMove,
  showEngineMoves,
  onToggleEngineMoves,
  engineEval,
  engineLoading,
  trainerSession,
  masteredBranchIds,
  onStartDrill,
  onStartRandomPractice,
  onStepStudyMove,
  onLoadBranchInExplorer,
  onRequestHint,
  onRestartDrill,
  onExitDrill,
  onAnalyzeCurrentLine,
  onPlayCurrentFromBot,
}) => {
  const [sideFilter, setSideFilter] = useState<PieceColor>('w');
  const [selectedFamilyId, setSelectedFamilyId] = useState<string>('scotch');

  const familiesForSide = useMemo(
    () => OPENING_CATALOG.filter((f) => f.side === sideFilter),
    [sideFilter]
  );

  const selectedFamily = useMemo(
    () =>
      familiesForSide.find((f) => f.id === selectedFamilyId) ||
      familiesForSide[0],
    [familiesForSide, selectedFamilyId]
  );

  const activeTrainerFamily = useMemo(
    () =>
      trainerSession
        ? OPENING_CATALOG.find((f) => f.id === trainerSession.familyId) || null
        : null,
    [trainerSession]
  );

  const activeTrainerBranch = useMemo(
    () =>
      trainerSession && activeTrainerFamily
        ? activeTrainerFamily.branches.find(
            (b) => b.id === trainerSession.branchId
          ) || null
        : null,
    [trainerSession, activeTrainerFamily]
  );

  const nextBranchInFamily = useMemo(() => {
    if (!activeTrainerFamily || !activeTrainerBranch) return null;
    const idx = activeTrainerFamily.branches.findIndex(
      (b) => b.id === activeTrainerBranch.id
    );
    if (idx >= 0 && idx + 1 < activeTrainerFamily.branches.length) {
      return activeTrainerFamily.branches[idx + 1];
    }
    return null;
  }, [activeTrainerFamily, activeTrainerBranch]);

  const movePairs = useMemo(() => {
    const pairs: {
      num: number;
      white: { san: string; ply: number };
      black?: { san: string; ply: number };
    }[] = [];
    for (let i = 0; i < moveHistory.length; i += 2) {
      pairs.push({
        num: Math.floor(i / 2) + 1,
        white: { san: moveHistory[i], ply: i + 1 },
        black: moveHistory[i + 1]
          ? { san: moveHistory[i + 1], ply: i + 2 }
          : undefined,
      });
    }
    return pairs;
  }, [moveHistory]);

  return (
    <section className="flex w-full max-h-[42dvh] lg:max-h-none lg:flex-none lg:w-[395px] xl:w-[425px] lg:shrink-0 border-t lg:border-t-0 lg:border-l border-indigo-500/15 dark:border-white/[0.08] bg-white/95 dark:bg-[#0A0B0F]/95 flex-col lg:h-full overflow-hidden">
      <div className="flex flex-col h-full p-4 gap-3 overflow-hidden">
        {/* Top Header */}
        <div className="flex items-center justify-between gap-2 shrink-0">
          <div>
            <h2 className="text-sm font-bold tracking-tight flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#5B4FE0] dark:text-[#CBB7FF]" />
              <span>
                {language === 'ru' ? 'База и дебюты' : 'Opening Database'}
              </span>
            </h2>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {subMode === 'explorer'
                ? language === 'ru'
                  ? 'Безлимитная база партий мастеров и игроков'
                  : 'Unlimited Masters & Players opening explorer'
                : language === 'ru'
                ? 'Выбирайте дебют и тренируйте его ветки'
                : 'Pick an opening and drill its key branches'}
            </p>
          </div>
        </div>

        {/* 2-Tab Switcher: Database Explorer vs Opening Trainer */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-white/[0.05] shrink-0">
          <button
            type="button"
            onClick={() => onChangeSubMode('explorer')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              subMode === 'explorer'
                ? 'bg-white dark:bg-[#161822] text-zinc-900 dark:text-zinc-100 shadow-xs'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{language === 'ru' ? 'База партий' : 'Database'}</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeSubMode('trainer')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              subMode === 'trainer'
                ? 'bg-white dark:bg-[#161822] text-zinc-900 dark:text-zinc-100 shadow-xs'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>{language === 'ru' ? 'Тренажёр' : 'Trainer'}</span>
          </button>
        </div>

        {/* ================= SUBMODE 1: UNLIMITED OPENING DATABASE ================= */}
        {subMode === 'explorer' && (
          <div className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
            {/* Source Switcher + Opening Name Banner */}
            <div className="rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-white/[0.03] p-2.5 space-y-2 shrink-0">
              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                <div className="inline-flex rounded-lg p-0.5 bg-zinc-200/70 dark:bg-black/40">
                  {(
                    [
                      { id: 'masters', ru: 'Мастера', en: 'Masters' },
                      { id: 'lichess-top', ru: '2200+', en: '2200+' },
                      { id: 'lichess-club', ru: '1600+', en: '1600+' },
                      { id: 'lichess', ru: 'Все', en: 'All' },
                    ] as const
                  ).map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => onChangeExplorerSource(tier.id)}
                      className={`px-2 py-1 rounded-md text-[10px] font-semibold transition ${
                        explorerSource === tier.id
                          ? 'bg-white dark:bg-[#1A1C26] text-zinc-900 dark:text-white shadow-xs'
                          : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
                      }`}
                    >
                      {tier[language]}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onToggleEngineMoves}
                    title={
                      language === 'ru'
                        ? 'Показывать лучшие ходы Stockfish'
                        : 'Show Stockfish best moves'
                    }
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold transition border ${
                      showEngineMoves
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                        : 'bg-white/70 dark:bg-black/30 text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-white/[0.08] hover:text-zinc-800 dark:hover:text-zinc-200'
                    }`}
                  >
                    <Cpu className="w-3 h-3" />
                    <span>{language === 'ru' ? 'Лучшие ходы' : 'Best moves'}</span>
                  </button>

                  {explorerLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#5B4FE0] dark:text-[#CBB7FF]" />
                  ) : explorerData ? (
                    <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                      {formatGameCount(explorerData.total)}{' '}
                      {language === 'ru' ? 'парт.' : 'games'}
                    </span>
                  ) : null}
                </div>
              </div>

              {showEngineMoves && (
                <div className="pt-1.5 border-t border-zinc-200/70 dark:border-white/[0.06] space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                      <Cpu className="w-3 h-3" />
                      <span>Stockfish 18</span>
                    </span>
                    {engineLoading ? (
                      <span className="inline-flex items-center gap-1 text-zinc-400 font-mono text-[10px]">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        <span>{language === 'ru' ? 'Считаю…' : 'Thinking…'}</span>
                      </span>
                    ) : engineEval ? (
                      <span className="px-1.5 py-0.5 rounded font-mono text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                        {engineEval.mateIn !== null
                          ? `${engineEval.mateIn > 0 ? '+' : '-'}M${Math.abs(engineEval.mateIn)}`
                          : `${engineEval.evalWhiteCp >= 0 ? '+' : ''}${(engineEval.evalWhiteCp / 100).toFixed(1)}`}
                      </span>
                    ) : null}
                  </div>
                  {engineEval && engineEval.topLines && engineEval.topLines.length > 0 ? (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {engineEval.topLines.slice(0, 3).map((line, idx) => (
                        <button
                          key={`${line.from}${line.to}-${idx}`}
                          type="button"
                          onClick={() => onPlayExplorerMove(line.from, line.to)}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-mono font-bold transition border ${
                            idx === 0
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-500/25'
                              : 'bg-white dark:bg-black/40 border-zinc-200 dark:border-white/[0.1] text-zinc-700 dark:text-zinc-300 hover:border-emerald-500/40'
                          }`}
                        >
                          <span>{line.san}</span>
                          <span className="text-[10px] opacity-75">
                            {line.evalWhiteCp >= 0 ? '+' : ''}
                            {(line.evalWhiteCp / 100).toFixed(1)}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : !engineLoading && engineEval?.bestMoveSan && engineEval.bestMoveFrom && engineEval.bestMoveTo ? (
                    <button
                      type="button"
                      onClick={() =>
                        onPlayExplorerMove(engineEval.bestMoveFrom!, engineEval.bestMoveTo!)
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-mono font-bold bg-emerald-500/15 border border-emerald-500/40 text-emerald-800 dark:text-emerald-200"
                    >
                      <span>{engineEval.bestMoveSan}</span>
                    </button>
                  ) : null}
                </div>
              )}

              {explorerData?.openingName && (
                <div className="flex items-center gap-1.5 text-xs">
                  {explorerData.eco && (
                    <span className="px-1.5 py-0.5 rounded font-mono text-[10px] font-bold bg-[#5B4FE0]/15 text-[#5B4FE0] dark:bg-[#CBB7FF]/15 dark:text-[#CBB7FF] shrink-0">
                      {explorerData.eco}
                    </span>
                  )}
                  <span className="font-semibold truncate text-zinc-800 dark:text-zinc-100">
                    {explorerData.openingName}
                  </span>
                </div>
              )}
            </div>

            {/* Explorer Move Statistics Table (Clickable moves + W/D/B bars) */}
            <div className="flex-1 min-h-[140px] rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50/40 dark:bg-black/25 overflow-hidden flex flex-col">
              <div className="grid grid-cols-[54px_56px_1fr] gap-2 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 border-b border-zinc-200/80 dark:border-white/[0.06] shrink-0">
                <span>{language === 'ru' ? 'Ход' : 'Move'}</span>
                <span className="text-right">{language === 'ru' ? 'Партии' : 'Games'}</span>
                <span className="text-right">
                  {language === 'ru' ? 'Бел / Нич / Чёр' : 'W / D / B'}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-zinc-200/50 dark:divide-white/[0.05]">
                {explorerLoading && !explorerData ? (
                  <div className="h-full flex items-center justify-center p-6 text-xs text-zinc-400 gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{language === 'ru' ? 'Загрузка базы…' : 'Loading database…'}</span>
                  </div>
                ) : !explorerData || explorerData.moves.length === 0 ? (
                  <div className="h-full flex items-center justify-center p-6 text-xs text-zinc-500 dark:text-zinc-400 text-center">
                    {language === 'ru'
                      ? 'В базе нет партий с этой позицией — переключитесь на «Все игроки» или разберите со Stockfish.'
                      : 'No games in this database for this position — try All Players or Stockfish Analysis.'}
                  </div>
                ) : (
                  explorerData.moves.map((m) => {
                    const total = Math.max(1, m.total);
                    const wPct = Math.round((m.white / total) * 100);
                    const dPct = Math.round((m.draws / total) * 100);
                    const bPct = Math.max(0, 100 - wPct - dPct);

                    return (
                      <button
                        key={m.uci}
                        type="button"
                        onClick={() =>
                          onPlayExplorerMove(
                            m.from,
                            m.to,
                            m.promotion as PieceRole | undefined
                          )
                        }
                        className="w-full grid grid-cols-[54px_56px_1fr] items-center gap-2 px-3 py-2 text-left hover:bg-[#EFEDFC]/70 dark:hover:bg-white/[0.05] transition"
                      >
                        <span className="font-mono text-xs font-bold text-zinc-900 dark:text-zinc-100">
                          {m.san}
                        </span>
                        <span className="font-mono text-[11px] text-right text-zinc-500 dark:text-zinc-400">
                          {formatGameCount(m.total)}
                        </span>
                        <div className="h-4 rounded-md overflow-hidden flex text-[9px] font-mono font-bold ring-1 ring-black/10 dark:ring-white/10">
                          {wPct > 0 && (
                            <div
                              style={{ width: `${wPct}%` }}
                              className="bg-zinc-100 text-zinc-900 flex items-center justify-center overflow-hidden"
                              title={`White ${wPct}%`}
                            >
                              {wPct >= 18 ? `${wPct}%` : ''}
                            </div>
                          )}
                          {dPct > 0 && (
                            <div
                              style={{ width: `${dPct}%` }}
                              className="bg-zinc-400 text-white flex items-center justify-center overflow-hidden"
                              title={`Draw ${dPct}%`}
                            >
                              {dPct >= 18 ? `${dPct}%` : ''}
                            </div>
                          )}
                          {bPct > 0 && (
                            <div
                              style={{ width: `${bPct}%` }}
                              className="bg-zinc-800 text-zinc-100 flex items-center justify-center overflow-hidden"
                              title={`Black ${bPct}%`}
                            >
                              {bPct >= 18 ? `${bPct}%` : ''}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {explorerData?.topGames && explorerData.topGames.length > 0 && (
                <div className="border-t border-zinc-200/80 dark:border-white/[0.06] px-2.5 py-1.5 bg-zinc-100/50 dark:bg-white/[0.02] shrink-0">
                  <div className="text-[9px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                    {language === 'ru' ? 'Топ-партии в этой позиции' : 'Top Reference Games'}
                  </div>
                  <div className="space-y-1 max-h-[76px] overflow-y-auto pr-0.5">
                    {explorerData.topGames.slice(0, 4).map((g) => (
                      <a
                        key={g.id}
                        href={`https://lichess.org/${g.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 text-[10px] hover:text-[#5B4FE0] dark:hover:text-[#CBB7FF] transition"
                      >
                        <span className="truncate text-zinc-700 dark:text-zinc-300">
                          {g.whiteName} ({g.whiteRating}) – {g.blackName} ({g.blackRating})
                        </span>
                        <span className="font-mono font-bold text-[9px] shrink-0 px-1 rounded bg-zinc-200/80 dark:bg-white/[0.08] text-zinc-700 dark:text-zinc-300">
                          {g.winner === 'white'
                            ? '1-0'
                            : g.winner === 'black'
                            ? '0-1'
                            : '½-½'}
                          {g.year ? ` · ${g.year}` : ''}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Compact Current Line Strip + Step Controls */}
            <div className="rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50/40 dark:bg-black/25 overflow-hidden shrink-0">
              <div className="px-2.5 py-1.5 flex items-center gap-1 overflow-x-auto text-xs font-mono min-h-[32px]">
                {movePairs.length === 0 ? (
                  <span className="text-[11px] font-sans text-zinc-400">
                    {language === 'ru'
                      ? 'Кликайте ходы из базы или двигайте фигуры на доске'
                      : 'Click moves from the database or play on the board'}
                  </span>
                ) : (
                  movePairs.map((pair) => (
                    <React.Fragment key={pair.num}>
                      <span className="text-zinc-400 text-[10px]">{pair.num}.</span>
                      <button
                        type="button"
                        onClick={() => onStepToPly(pair.white.ply)}
                        className={`px-1 rounded ${
                          activePly === pair.white.ply
                            ? 'bg-[#5B4FE0] text-white dark:bg-[#CBB7FF] dark:text-[#07070A]'
                            : 'hover:bg-zinc-200 dark:hover:bg-white/10'
                        }`}
                      >
                        {pair.white.san}
                      </button>
                      {pair.black && (
                        <button
                          type="button"
                          onClick={() => onStepToPly(pair.black!.ply)}
                          className={`px-1 rounded ${
                            activePly === pair.black.ply
                              ? 'bg-[#5B4FE0] text-white dark:bg-[#CBB7FF] dark:text-[#07070A]'
                              : 'hover:bg-zinc-200 dark:hover:bg-white/10'
                          }`}
                        >
                          {pair.black.san}
                        </button>
                      )}
                    </React.Fragment>
                  ))
                )}
              </div>
              <div className="grid grid-cols-5 gap-1 px-2 py-1 border-t border-zinc-200/70 dark:border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => onStepToPly(0)}
                  disabled={activePly === 0}
                  className="flex items-center justify-center py-1 rounded-md hover:bg-zinc-200/70 dark:hover:bg-white/10 disabled:opacity-30"
                >
                  <ChevronFirst className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onStepToPly(Math.max(0, activePly - 1))}
                  disabled={activePly === 0}
                  className="flex items-center justify-center py-1 rounded-md hover:bg-zinc-200/70 dark:hover:bg-white/10 disabled:opacity-30"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onStepToPly(Math.min(moveHistory.length, activePly + 1))}
                  disabled={activePly >= moveHistory.length}
                  className="flex items-center justify-center py-1 rounded-md hover:bg-zinc-200/70 dark:hover:bg-white/10 disabled:opacity-30"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onStepToPly(moveHistory.length)}
                  disabled={activePly >= moveHistory.length}
                  className="flex items-center justify-center py-1 rounded-md hover:bg-zinc-200/70 dark:hover:bg-white/10 disabled:opacity-30"
                >
                  <ChevronLast className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onResetLine}
                  title={language === 'ru' ? 'Сбросить' : 'Reset'}
                  className="flex items-center justify-center py-1 rounded-md hover:bg-zinc-200/70 dark:hover:bg-white/10"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="grid grid-cols-2 gap-2 shrink-0">
              <button
                type="button"
                onClick={onAnalyzeCurrentLine}
                className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-semibold border border-zinc-200 dark:border-white/[0.1] hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition"
              >
                <BarChart3 className="w-3.5 h-3.5 text-emerald-500" />
                <span className="truncate">Stockfish</span>
              </button>
              <button
                type="button"
                onClick={onPlayCurrentFromBot}
                className="btn-editorial-primary flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-semibold transition"
              >
                <Swords className="w-3.5 h-3.5" />
                <span className="truncate">
                  {language === 'ru' ? 'Сыграть с ботом' : 'Play vs Bot'}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* ================= SUBMODE 2: OPENING TRAINER & BRANCH DRILL ================= */}
        {subMode === 'trainer' && (
          <div className="flex-1 min-h-0 flex flex-col gap-3 overflow-y-auto pr-0.5">
            {trainerSession && activeTrainerFamily && activeTrainerBranch ? (
              /* ACTIVE DRILL SESSION */
              <div className="flex flex-col gap-3 flex-1">
                <div className="rounded-2xl border border-indigo-500/20 dark:border-white/[0.1] bg-[#EFEDFC]/70 dark:bg-white/[0.04] p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {(!trainerSession.isRandomPractice || trainerSession.completed) && (
                        <span className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-[#5B4FE0]/15 text-[#5B4FE0] dark:bg-[#CBB7FF]/15 dark:text-[#CBB7FF]">
                          {activeTrainerBranch.eco}
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          trainerSession.mode === 'study'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-[#5B4FE0]/15 text-[#5B4FE0] dark:bg-[#CBB7FF]/20 dark:text-[#CBB7FF]'
                        }`}
                      >
                        {trainerSession.mode === 'study'
                          ? language === 'ru'
                            ? 'Изучение • Стрелки'
                            : 'Study • Guided'
                          : trainerSession.isRandomPractice
                          ? language === 'ru'
                            ? 'Случайная практика'
                            : 'Random Practice'
                          : language === 'ru'
                          ? 'Практика'
                          : 'Practice'}
                      </span>
                      {trainerSession.isRandomPractice && trainerSession.practiceStreak > 0 && (
                        <span className="px-1.5 py-0.5 rounded font-mono text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300">
                          {language === 'ru'
                            ? `Серия: ${trainerSession.practiceStreak}`
                            : `Streak: ${trainerSession.practiceStreak}`}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={onExitDrill}
                      className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                    >
                      {language === 'ru' ? '← Все дебюты' : '← All Openings'}
                    </button>
                  </div>
                  <div>
                    <div className="text-sm font-bold">
                      {activeTrainerFamily.name[language]}
                    </div>
                    <div className="text-xs font-semibold text-[#5B4FE0] dark:text-[#CBB7FF]">
                      {trainerSession.isRandomPractice && !trainerSession.completed
                        ? language === 'ru'
                          ? 'Случайная ветка — распознайте вариант по ходам!'
                          : 'Random branch — recognize the line from the moves!'
                        : activeTrainerBranch.name[language]}
                    </div>
                  </div>
                  {(!trainerSession.isRandomPractice || trainerSession.completed) && (
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {activeTrainerBranch.idea[language]}
                    </p>
                  )}

                  {/* Full Guided Combination Strip in Study Mode */}
                  {trainerSession.mode === 'study' && (
                    <div className="rounded-xl bg-white/80 dark:bg-black/30 border border-indigo-500/15 dark:border-white/[0.08] p-2.5 space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                        {language === 'ru' ? 'Схема ходов (зелёная стрелка на доске)' : 'Guided Line (follow green arrow)'}
                      </div>
                      <div className="flex flex-wrap gap-1 text-[11px] font-mono">
                        {trainerSession.targetMoves.map((san, idx) => {
                          const isPlayed = idx < trainerSession.currentPly;
                          const isCurrent = idx === trainerSession.currentPly && !trainerSession.completed;
                          return (
                            <span
                              key={`${san}-${idx}`}
                              className={`px-1.5 py-0.5 rounded ${
                                isCurrent
                                  ? 'bg-emerald-500 text-white font-bold shadow-xs'
                                  : isPlayed
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  : 'text-zinc-500 dark:text-zinc-400'
                              }`}
                            >
                              {idx % 2 === 0 ? `${idx / 2 + 1}.` : ''}
                              {san}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-500 dark:text-zinc-400">
                      {language === 'ru' ? 'Прогресс ветки' : 'Branch progress'}
                    </span>
                    <span className="font-mono font-bold">
                      {trainerSession.currentPly} / {trainerSession.targetMoves.length}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-zinc-200 dark:bg-white/[0.08] overflow-hidden">
                    <div
                      className="h-full bg-[#5B4FE0] dark:bg-[#CBB7FF] transition-all duration-300"
                      style={{
                        width: `${Math.round(
                          (trainerSession.currentPly /
                            Math.max(1, trainerSession.targetMoves.length)) *
                            100
                        )}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Feedback Banner */}
                {trainerSession.completed ? (
                  <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-3">
                    <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                      <span>
                        {language === 'ru' ? 'Ветка пройдена!' : 'Branch Mastered!'}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-300">
                      {language === 'ru'
                        ? `Ошибок: ${trainerSession.mistakes}. Вы можете доиграть эту позицию с ботом или перейти к следующей ветке.`
                        : `Mistakes: ${trainerSession.mistakes}. Play out this position vs a bot or move to the next branch.`}
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {trainerSession.isRandomPractice ? (
                        <button
                          type="button"
                          onClick={() => onStartRandomPractice(activeTrainerFamily)}
                          className="btn-editorial-primary w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold"
                        >
                          <Shuffle className="w-3.5 h-3.5" />
                          <span>
                            {language === 'ru'
                              ? 'Следующая случайная ветка'
                              : 'Next Random Branch'}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      ) : nextBranchInFamily ? (
                        <button
                          type="button"
                          onClick={() =>
                            onStartDrill(
                              activeTrainerFamily,
                              nextBranchInFamily,
                              trainerSession.mode
                            )
                          }
                          className="btn-editorial-primary w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold"
                        >
                          <span>
                            {language === 'ru' ? 'Следующая ветка' : 'Next Branch'}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      ) : null}
                      {trainerSession.mode === 'study' && (
                        <button
                          type="button"
                          onClick={() => onStartRandomPractice(activeTrainerFamily)}
                          className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold bg-[#5B4FE0]/15 text-[#5B4FE0] dark:bg-[#CBB7FF]/15 dark:text-[#CBB7FF] border border-[#5B4FE0]/30 dark:border-[#CBB7FF]/30 hover:bg-[#5B4FE0]/25 transition"
                        >
                          <Shuffle className="w-3.5 h-3.5" />
                          <span>
                            {language === 'ru'
                              ? 'Проверить себя: Случайная практика'
                              : 'Test Yourself: Random Practice'}
                          </span>
                        </button>
                      )}
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={onRestartDrill}
                          className="py-2 rounded-xl text-xs font-semibold border border-zinc-300 dark:border-white/[0.12] hover:bg-white/60 dark:hover:bg-white/[0.06]"
                        >
                          {language === 'ru' ? 'Повторить' : 'Retry'}
                        </button>
                        <button
                          type="button"
                          onClick={onPlayCurrentFromBot}
                          className="py-2 rounded-xl text-xs font-semibold bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                        >
                          {language === 'ru' ? 'Доиграть с ботом' : 'Play vs Bot'}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : trainerSession.wrongMoveFlash ? (
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-300 leading-relaxed">
                    {language === 'ru'
                      ? `Ход ${trainerSession.wrongMoveFlash} не по этой ветке. Попробуйте другой ход или нажмите «Подсказка».`
                      : `${trainerSession.wrongMoveFlash} is not the book move for this branch. Try again or use Hint.`}
                  </div>
                ) : (
                  <div className="rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-white/[0.03] p-3 text-xs text-zinc-600 dark:text-zinc-300">
                    {language === 'ru'
                      ? `Сделайте следующий ход за ${
                          trainerSession.side === 'w' ? 'белых' : 'чёрных'
                        } прямо на доске.`
                      : `Play the next book move for ${
                          trainerSession.side === 'w' ? 'White' : 'Black'
                        } on the board.`}
                  </div>
                )}

                {/* Hint / Step + Restart Controls */}
                {!trainerSession.completed && (
                  <div className="grid grid-cols-2 gap-2 mt-auto pt-2">
                    {trainerSession.mode === 'study' ? (
                      <button
                        type="button"
                        onClick={onStepStudyMove}
                        className="btn-editorial-primary flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition"
                      >
                        <span>{language === 'ru' ? 'Показать ход' : 'Play Step'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onRequestHint}
                        className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 transition"
                      >
                        <Lightbulb className="w-3.5 h-3.5" />
                        <span>{language === 'ru' ? 'Подсказка' : 'Show Hint'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onRestartDrill}
                      className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold border border-zinc-200 dark:border-white/[0.1] hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{language === 'ru' ? 'Сначала' : 'Restart'}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* OPENING & BRANCH CATALOG PICKER */
              <>
                {/* Side Filter: White vs Black */}
                <div className="grid grid-cols-2 gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setSideFilter('w');
                      const first = OPENING_CATALOG.find((f) => f.side === 'w');
                      if (first) setSelectedFamilyId(first.id);
                    }}
                    className={`py-2 rounded-xl text-xs font-semibold border transition ${
                      sideFilter === 'w'
                        ? 'border-[#5B4FE0] dark:border-[#CBB7FF] bg-[#EFEDFC] dark:bg-white/[0.08] text-zinc-900 dark:text-white'
                        : 'border-zinc-200 dark:border-white/[0.08] text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {language === 'ru' ? 'За белых' : 'For White'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSideFilter('b');
                      const first = OPENING_CATALOG.find((f) => f.side === 'b');
                      if (first) setSelectedFamilyId(first.id);
                    }}
                    className={`py-2 rounded-xl text-xs font-semibold border transition ${
                      sideFilter === 'b'
                        ? 'border-[#5B4FE0] dark:border-[#CBB7FF] bg-[#EFEDFC] dark:bg-white/[0.08] text-zinc-900 dark:text-white'
                        : 'border-zinc-200 dark:border-white/[0.08] text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {language === 'ru' ? 'За чёрных' : 'For Black'}
                  </button>
                </div>

                {/* Opening Family Pills */}
                <div className="flex flex-wrap gap-1.5 shrink-0">
                  {familiesForSide.map((fam) => {
                    const active = selectedFamily?.id === fam.id;
                    const masteredCount = fam.branches.filter((b) =>
                      masteredBranchIds.includes(b.id)
                    ).length;
                    return (
                      <button
                        key={fam.id}
                        type="button"
                        onClick={() => setSelectedFamilyId(fam.id)}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition inline-flex items-center gap-1.5 ${
                          active
                            ? 'bg-[#5B4FE0] text-white dark:bg-[#CBB7FF] dark:text-[#07070A]'
                            : 'bg-zinc-100 dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-white/[0.12]'
                        }`}
                      >
                        <span>{fam.name[language]}</span>
                        <span className="text-[10px] font-mono opacity-80">
                          {masteredCount}/{fam.branches.length}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Branches List for Selected Opening */}
                {selectedFamily && (
                  <div className="space-y-2.5">
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                      {selectedFamily.summary[language]}
                    </p>

                    {/* 2 Primary Trainer Modes: 1) Study (Guided Arrows) & 2) Random Branch Practice */}
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const firstUnmastered =
                            selectedFamily.branches.find(
                              (b) => !masteredBranchIds.includes(b.id)
                            ) || selectedFamily.branches[0];
                          if (firstUnmastered) {
                            onStartDrill(selectedFamily, firstUnmastered, 'study');
                          }
                        }}
                        className="flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35 hover:bg-emerald-500/25 transition"
                      >
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        <span>{language === 'ru' ? 'Изучение' : 'Study Mode'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartRandomPractice(selectedFamily)}
                        className="btn-editorial-primary flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold transition"
                      >
                        <Shuffle className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {language === 'ru' ? 'Случайная практика' : 'Random Practice'}
                        </span>
                      </button>
                    </div>

                    {selectedFamily.branches.map((branch) => {
                      const mastered = masteredBranchIds.includes(branch.id);
                      return (
                        <div
                          key={branch.id}
                          className="rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-white/80 dark:bg-black/25 p-3.5 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="px-1.5 py-0.5 rounded font-mono text-[10px] font-bold bg-[#5B4FE0]/12 text-[#5B4FE0] dark:bg-[#CBB7FF]/15 dark:text-[#CBB7FF]">
                                  {branch.eco}
                                </span>
                                <span className="text-xs sm:text-sm font-bold truncate">
                                  {branch.name[language]}
                                </span>
                              </div>
                            </div>
                            {mastered && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0">
                                <CheckCircle2 className="w-3 h-3" />
                                {language === 'ru' ? 'Пройдено' : 'Done'}
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                            {branch.idea[language]}
                          </p>

                          <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 bg-zinc-100/80 dark:bg-white/[0.04] px-2.5 py-1.5 rounded-lg truncate">
                            {branch.moves
                              .map((m, idx) =>
                                idx % 2 === 0 ? `${idx / 2 + 1}.${m}` : m
                              )
                              .join(' ')}
                          </div>

                          <div className="grid grid-cols-[1fr_1fr_auto] gap-1.5 pt-1">
                            <button
                              type="button"
                              onClick={() => onStartDrill(selectedFamily, branch, 'study')}
                              className="flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-semibold bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20 transition"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              <span>{language === 'ru' ? 'Изучить' : 'Study'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onStartDrill(selectedFamily, branch, 'practice')}
                              className="btn-editorial-primary flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-semibold transition"
                            >
                              <GraduationCap className="w-3.5 h-3.5" />
                              <span>{language === 'ru' ? 'Практика' : 'Practice'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onLoadBranchInExplorer(selectedFamily, branch)
                              }
                              title={language === 'ru' ? 'Открыть в базе партий' : 'Open in Database'}
                              className="flex items-center justify-center px-2.5 py-2 rounded-xl text-xs font-semibold border border-zinc-200 dark:border-white/[0.1] hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition"
                            >
                              <BarChart3 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
