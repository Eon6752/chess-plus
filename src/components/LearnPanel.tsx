import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Lightbulb,
  Puzzle,
  RotateCcw,
} from 'lucide-react';
import {
  CHESS_LESSONS,
  CHESS_PUZZLES,
  ChessLesson,
  ChessPuzzle,
  LEARN_THEMES,
  LearnDifficulty,
  LearnThemeKey,
} from '../constants/learnCatalog';
import { Language, PieceColor } from '../types/chess';

export interface LearnSessionState {
  kind: 'puzzle' | 'lesson';
  itemId: string;
  fen: string;
  side: PieceColor;
  solution: string[];
  currentPly: number;
  mistakes: number;
  wrongMoveFlash: string | null;
  showHintArrow: boolean;
  completed: boolean;
}

interface LearnPanelProps {
  language: Language;
  subMode: 'puzzles' | 'lessons';
  puzzles?: ChessPuzzle[];
  onChangeSubMode: (mode: 'puzzles' | 'lessons') => void;
  session: LearnSessionState | null;
  solvedIds: string[];
  onStartPuzzle: (puzzle: ChessPuzzle) => void;
  onStartLesson: (lesson: ChessLesson) => void;
  onRequestHint: () => void;
  onRestartSession: () => void;
  onExitLesson: () => void;
  onAnalyzeCurrentPosition: () => void;
}

const DIFF_LABELS: Record<LearnDifficulty, Record<Language, string>> = {
  basic: { ru: 'Базовый', en: 'Basic' },
  intermediate: { ru: 'Средний', en: 'Intermediate' },
  advanced: { ru: 'Сложный', en: 'Advanced' },
};

const DIFF_BADGE_CLASS: Record<LearnDifficulty, string> = {
  basic: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  intermediate: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
  advanced: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
};

export const LearnPanel: React.FC<LearnPanelProps> = ({
  language,
  subMode,
  puzzles = CHESS_PUZZLES,
  onChangeSubMode,
  session,
  solvedIds,
  onStartPuzzle,
  onStartLesson,
  onRequestHint,
  onRestartSession,
  onExitLesson,
  onAnalyzeCurrentPosition,
}) => {
  const [diffFilter, setDiffFilter] = useState<'all' | LearnDifficulty>('all');
  const [themeFilter, setThemeFilter] = useState<'all' | LearnThemeKey>('all');
  const [autoAdvance, setAutoAdvance] = useState<boolean>(true);
  const [visibleCount, setVisibleCount] = useState<number>(40);

  const filteredPuzzles = useMemo(
    () =>
      puzzles.filter((p) => {
        if (diffFilter !== 'all' && p.difficulty !== diffFilter) return false;
        if (themeFilter !== 'all' && p.themeKey !== themeFilter) return false;
        return true;
      }),
    [puzzles, diffFilter, themeFilter]
  );

  const handlePracticeLessonTheme = (themeKey: LearnThemeKey) => {
    setDiffFilter('all');
    setThemeFilter(themeKey);
    setVisibleCount(40);
    onChangeSubMode('puzzles');
    const first =
      puzzles.find((p) => p.themeKey === themeKey && !solvedIds.includes(p.id)) ||
      puzzles.find((p) => p.themeKey === themeKey);
    if (first) onStartPuzzle(first);
  };

  const filteredLessons = useMemo(
    () =>
      diffFilter === 'all'
        ? CHESS_LESSONS
        : CHESS_LESSONS.filter((l) => l.difficulty === diffFilter),
    [diffFilter]
  );

  const activePuzzle =
    session?.kind === 'puzzle'
      ? puzzles.find((p) => p.id === session.itemId) || null
      : null;

  const activeLesson =
    session?.kind === 'lesson'
      ? CHESS_LESSONS.find((l) => l.id === session.itemId) || null
      : null;

  const nextPuzzle = useMemo(() => {
    const pool = filteredPuzzles.length > 0 ? filteredPuzzles : puzzles;
    if (!activePuzzle) {
      return pool.find((p) => !solvedIds.includes(p.id)) || pool[0];
    }
    const idx = pool.findIndex((p) => p.id === activePuzzle.id);
    // Prefer next unsolved puzzle after current index, wrapping around
    for (let step = 1; step <= pool.length; step++) {
      const candidate = pool[(Math.max(0, idx) + step) % pool.length];
      if (candidate.id !== activePuzzle.id && !solvedIds.includes(candidate.id)) {
        return candidate;
      }
    }
    return pool[(Math.max(0, idx) + 1) % pool.length] || pool[0];
  }, [activePuzzle, filteredPuzzles, puzzles, solvedIds]);

  // Auto-advance immediately to the next puzzle when solved correctly!
  useEffect(() => {
    if (
      !autoAdvance ||
      subMode !== 'puzzles' ||
      !session ||
      session.kind !== 'puzzle' ||
      !session.completed ||
      !nextPuzzle ||
      nextPuzzle.id === session.itemId
    ) {
      return;
    }
    const timer = window.setTimeout(() => {
      onStartPuzzle(nextPuzzle);
    }, 850);
    return () => window.clearTimeout(timer);
  }, [autoAdvance, subMode, session, nextPuzzle, onStartPuzzle]);

  const nextLesson = useMemo(() => {
    if (!activeLesson) return null;
    const idx = CHESS_LESSONS.findIndex((l) => l.id === activeLesson.id);
    if (idx >= 0 && idx + 1 < CHESS_LESSONS.length) {
      return CHESS_LESSONS[idx + 1];
    }
    return null;
  }, [activeLesson]);

  const solvedPuzzlesCount = useMemo(
    () => puzzles.filter((p) => solvedIds.includes(p.id)).length,
    [puzzles, solvedIds]
  );
  const solvedLessonsCount = CHESS_LESSONS.filter((l) =>
    solvedIds.includes(l.id)
  ).length;

  const themeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of puzzles) {
      counts[p.themeKey] = (counts[p.themeKey] || 0) + 1;
    }
    return counts;
  }, [puzzles]);

  return (
    <section className="flex w-full max-h-[38dvh] lg:max-h-none lg:flex-none lg:w-[395px] xl:w-[425px] lg:shrink-0 border-t lg:border-t-0 lg:border-l border-indigo-500/15 dark:border-white/[0.08] bg-white/95 dark:bg-[#0A0B0F]/95 flex-col lg:h-full overflow-hidden">
      <div className="flex flex-col h-full p-4 gap-3 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 shrink-0">
          <div>
            <h2 className="text-sm font-bold tracking-tight flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-[#5B4FE0] dark:text-[#CBB7FF]" />
              <span>
                {language === 'ru' ? 'Уроки и пазлы' : 'Lessons & Puzzles'}
              </span>
            </h2>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {language === 'ru'
                ? 'Классические учебники: от вилок до цугцванга'
                : 'Classic chess books: from forks to Zugzwang'}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {subMode === 'puzzles' && (
              <button
                type="button"
                onClick={() => setAutoAdvance((v) => !v)}
                title={
                  language === 'ru'
                    ? 'Автоматически переходить к следующей задаче после решения'
                    : 'Automatically advance to the next puzzle on solve'
                }
                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border transition ${
                  autoAdvance
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35'
                    : 'bg-zinc-100 dark:bg-white/[0.05] text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-white/[0.08]'
                }`}
              >
                {language === 'ru' ? 'Авто →' : 'Auto →'}
              </button>
            )}
            <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-[#EFEDFC] text-[#5B4FE0] dark:bg-white/[0.07] dark:text-[#CBB7FF]">
              {subMode === 'puzzles'
                ? `${solvedPuzzlesCount}/${puzzles.length}`
                : `${solvedLessonsCount}/${CHESS_LESSONS.length}`}
            </span>
          </div>
        </div>

        {/* 2-Tab Switcher: Puzzles vs Lessons */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-white/[0.05] shrink-0">
          <button
            type="button"
            onClick={() => onChangeSubMode('puzzles')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              subMode === 'puzzles'
                ? 'bg-white dark:bg-[#161822] text-zinc-900 dark:text-zinc-100 shadow-xs'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <Puzzle className="w-3.5 h-3.5" />
            <span>{language === 'ru' ? 'Пазлы' : 'Puzzles'}</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeSubMode('lessons')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              subMode === 'lessons'
                ? 'bg-white dark:bg-[#161822] text-zinc-900 dark:text-zinc-100 shadow-xs'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{language === 'ru' ? 'Уроки' : 'Lessons'}</span>
          </button>
        </div>

        {/* Difficulty + Theme Filter Pills */}
        {!(subMode === 'lessons' && activeLesson) && (
          <div className="space-y-1.5 shrink-0">
            <div className="flex items-center gap-1 flex-wrap">
              {(['all', 'basic', 'intermediate', 'advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDiffFilter(lvl)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                    diffFilter === lvl
                      ? 'bg-[#5B4FE0] text-white dark:bg-[#CBB7FF] dark:text-[#07070A]'
                      : 'bg-zinc-100 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-white/[0.12]'
                  }`}
                >
                  {lvl === 'all'
                    ? language === 'ru'
                      ? 'Все'
                      : 'All'
                    : DIFF_LABELS[lvl][language]}
                </button>
              ))}
            </div>

            {subMode === 'puzzles' && (
              <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setThemeFilter('all');
                    setVisibleCount(40);
                  }}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-semibold whitespace-nowrap transition ${
                    themeFilter === 'all'
                      ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                      : 'bg-zinc-100 dark:bg-white/[0.05] text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-white/[0.1]'
                  }`}
                >
                  {language === 'ru' ? `Все темы (${puzzles.length})` : `All Themes (${puzzles.length})`}
                </button>
                {LEARN_THEMES.map((t) => {
                  const cnt = themeCounts[t.key] || 0;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => {
                        setThemeFilter(t.key);
                        setVisibleCount(40);
                      }}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold whitespace-nowrap transition ${
                        themeFilter === t.key
                          ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                          : 'bg-zinc-100 dark:bg-white/[0.05] text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-white/[0.1]'
                      }`}
                    >
                      {t.label[language]} ({cnt})
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= PUZZLES VIEW ================= */}
        {subMode === 'puzzles' && (
          <div className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
            {/* Active Puzzle Workspace Card */}
            {activePuzzle && session && (
              <div className="rounded-2xl border border-indigo-500/20 dark:border-white/[0.1] bg-[#EFEDFC]/65 dark:bg-white/[0.04] p-3.5 space-y-2.5 shrink-0">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        DIFF_BADGE_CLASS[activePuzzle.difficulty]
                      }`}
                    >
                      {DIFF_LABELS[activePuzzle.difficulty][language]}
                    </span>
                    <span className="px-1.5 py-0.5 rounded font-mono text-[10px] font-bold bg-white/80 dark:bg-black/40 text-zinc-700 dark:text-zinc-300">
                      {activePuzzle.rating}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-[#5B4FE0] dark:text-[#CBB7FF]">
                    {activePuzzle.theme[language]}
                  </span>
                </div>

                <div>
                  <div className="text-sm font-bold">
                    {activePuzzle.title[language]}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {activePuzzle.bookSource[language]}
                  </div>
                </div>

                {session.completed ? (
                  <div className="rounded-xl bg-emerald-500/12 border border-emerald-500/30 p-2.5 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        {language === 'ru' ? 'Задача решена!' : 'Puzzle Solved!'}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      {activePuzzle.explanation[language]}
                    </p>
                  </div>
                ) : session.wrongMoveFlash ? (
                  <div className="rounded-xl bg-rose-500/12 border border-rose-500/30 p-2.5 space-y-1 text-xs text-rose-600 dark:text-rose-300">
                    <div>
                      {language === 'ru'
                        ? `Ход ${session.wrongMoveFlash} не решает задачу.`
                        : `${session.wrongMoveFlash} is not the winning move.`}
                    </div>
                    <div className="text-[11px] opacity-90">
                      {language === 'ru'
                        ? `Совет тренера: проверьте форсированные ходы (шахи, взятия) по теме «${activePuzzle.theme.ru}».`
                        : `Coach tip: look for forcing moves (checks, captures) around "${activePuzzle.theme.en}".`}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <p className="text-xs text-zinc-700 dark:text-zinc-300 font-medium">
                      {activePuzzle.prompt[language]}
                    </p>
                    <p className="text-[11px] text-[#5B4FE0] dark:text-[#CBB7FF] leading-snug">
                      {language === 'ru'
                        ? `План тренера: ищите идею «${activePuzzle.theme.ru}» — начните с проверки всех шахов и нападений.`
                        : `Coach plan: look for the "${activePuzzle.theme.en}" motif — check forcing checks and attacks first.`}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                  {session.completed ? (
                    <button
                      type="button"
                      onClick={() => onStartPuzzle(nextPuzzle)}
                      className="btn-editorial-primary col-span-2 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold"
                    >
                      <span>{language === 'ru' ? 'Следующий' : 'Next Puzzle'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onRequestHint}
                      className="col-span-2 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 transition"
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      <span>{language === 'ru' ? 'Подсказка' : 'Hint'}</span>
                    </button>
                  )}

                  <div className="grid grid-cols-2 gap-1">
                    <button
                      type="button"
                      onClick={onRestartSession}
                      title={language === 'ru' ? 'Сначала' : 'Retry'}
                      className="flex items-center justify-center py-2 rounded-xl border border-zinc-200 dark:border-white/[0.1] hover:bg-white/70 dark:hover:bg-white/[0.08]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={onAnalyzeCurrentPosition}
                      title="Stockfish"
                      className="flex items-center justify-center py-2 rounded-xl border border-zinc-200 dark:border-white/[0.1] hover:bg-white/70 dark:hover:bg-white/[0.08]"
                    >
                      <BarChart3 className="w-3.5 h-3.5 text-emerald-500" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Scrollable Puzzle List (paginated for 1,150+ items) */}
            <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 pr-0.5">
              {filteredPuzzles.slice(0, visibleCount).map((puz) => {
                const isActive = activePuzzle?.id === puz.id;
                const isSolved = solvedIds.includes(puz.id);
                return (
                  <button
                    key={puz.id}
                    type="button"
                    onClick={() => onStartPuzzle(puz)}
                    className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl border text-left transition ${
                      isActive
                        ? 'border-[#5B4FE0]/65 dark:border-[#CBB7FF]/50 bg-[#EFEDFC]/70 dark:bg-white/[0.07]'
                        : 'border-zinc-200 dark:border-white/[0.07] bg-white/80 dark:bg-black/25 hover:border-[#5B4FE0]/40 dark:hover:border-white/[0.18]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[11px] font-bold text-[#5B4FE0] dark:text-[#CBB7FF]">
                          {puz.rating}
                        </span>
                        <span className="text-xs font-semibold truncate">
                          {puz.title[language]}
                        </span>
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                        {puz.theme[language]}
                      </div>
                    </div>

                    {isSolved ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${
                          DIFF_BADGE_CLASS[puz.difficulty]
                        }`}
                      >
                        {DIFF_LABELS[puz.difficulty][language]}
                      </span>
                    )}
                  </button>
                );
              })}
              {filteredPuzzles.length > visibleCount && (
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + 50)}
                  className="w-full py-2 rounded-xl text-xs font-semibold border border-zinc-200 dark:border-white/[0.1] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition"
                >
                  {language === 'ru'
                    ? `Показать ещё (${filteredPuzzles.length - visibleCount} осталось)`
                    : `Load more (${filteredPuzzles.length - visibleCount} left)`}
                </button>
              )}
            </div>
          </div>
        )}

        {/* ================= LESSONS VIEW ================= */}
        {subMode === 'lessons' && (
          <div className="flex-1 min-h-0 overflow-y-auto space-y-2.5 pr-0.5">
            {activeLesson && session ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                      DIFF_BADGE_CLASS[activeLesson.difficulty]
                    }`}
                  >
                    {DIFF_LABELS[activeLesson.difficulty][language]}
                  </span>
                  <button
                    type="button"
                    onClick={onExitLesson}
                    className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                  >
                    {language === 'ru' ? '← Все уроки' : '← All Lessons'}
                  </button>
                </div>

                <div className="rounded-2xl border border-indigo-500/20 dark:border-white/[0.1] bg-[#EFEDFC]/65 dark:bg-white/[0.04] p-3.5 space-y-2">
                  <div className="text-[11px] font-medium text-[#5B4FE0] dark:text-[#CBB7FF]">
                    {activeLesson.bookSource[language]}
                  </div>
                  <h3 className="text-sm font-bold">{activeLesson.title[language]}</h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {activeLesson.summary[language]}
                  </p>
                </div>

                {/* Key Theory Points */}
                <ul className="space-y-1.5">
                  {activeLesson.keyPoints[language].map((pt, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed bg-zinc-50/70 dark:bg-white/[0.03] p-2.5 rounded-xl border border-zinc-200/70 dark:border-white/[0.06]"
                    >
                      <span className="w-4 h-4 rounded-full bg-[#5B4FE0]/15 text-[#5B4FE0] dark:bg-[#CBB7FF]/15 dark:text-[#CBB7FF] text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                {/* Interactive Practice Card */}
                {session.completed ? (
                  <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 space-y-2.5">
                    <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {language === 'ru'
                          ? 'Урок успешно пройден!'
                          : 'Lesson Completed!'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handlePracticeLessonTheme(activeLesson.themeKey)}
                        className="col-span-2 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold bg-[#5B4FE0]/15 text-[#5B4FE0] dark:bg-[#CBB7FF]/15 dark:text-[#CBB7FF] border border-[#5B4FE0]/30 dark:border-[#CBB7FF]/30 hover:bg-[#5B4FE0]/25 transition"
                      >
                        <Puzzle className="w-3.5 h-3.5" />
                        <span>
                          {language === 'ru'
                            ? `Решать задачи по теме (${themeCounts[activeLesson.themeKey] || 0})`
                            : `Practice Theme Puzzles (${themeCounts[activeLesson.themeKey] || 0})`}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      {nextLesson && (
                        <button
                          type="button"
                          onClick={() => onStartLesson(nextLesson)}
                          className="btn-editorial-primary col-span-2 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold"
                        >
                          <span>
                            {language === 'ru' ? 'Следующий урок' : 'Next Lesson'}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={onRestartSession}
                        className="py-2 rounded-xl text-xs font-semibold border border-zinc-300 dark:border-white/[0.12]"
                      >
                        {language === 'ru' ? 'Повторить' : 'Repeat'}
                      </button>
                      <button
                        type="button"
                        onClick={onAnalyzeCurrentPosition}
                        className="py-2 rounded-xl text-xs font-semibold border border-zinc-300 dark:border-white/[0.12]"
                      >
                        Stockfish
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-zinc-200 dark:border-white/[0.1] bg-white/80 dark:bg-black/30 p-3.5 space-y-2.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      {language === 'ru' ? 'Практика на доске' : 'Board Practice'}
                    </div>
                    <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                      {activeLesson.practicePrompt[language]}
                    </p>
                    {session.wrongMoveFlash && (
                      <div className="text-xs text-rose-500 font-medium space-y-0.5">
                        <div>
                          {language === 'ru'
                            ? `Ход ${session.wrongMoveFlash} не подходит — попробуйте ещё раз.`
                            : `${session.wrongMoveFlash} is not right — try again.`}
                        </div>
                        <div className="text-[11px] opacity-90">
                          {language === 'ru'
                            ? 'Тренер: перечитайте пункты 1–3 выше и найдите форсированное продолжение.'
                            : 'Coach: review key points 1–3 above and look for the forcing move.'}
                        </div>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={onRequestHint}
                        className="flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30"
                      >
                        <Lightbulb className="w-3.5 h-3.5" />
                        <span>{language === 'ru' ? 'Подсказка' : 'Hint'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={onRestartSession}
                        className="flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border border-zinc-200 dark:border-white/[0.1]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{language === 'ru' ? 'Сначала' : 'Reset'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Lessons Catalog List */
              filteredLessons.map((lesson) => {
                const isDone = solvedIds.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => onStartLesson(lesson)}
                    className="w-full text-left rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-white/80 dark:bg-black/25 hover:border-[#5B4FE0]/50 dark:hover:border-[#CBB7FF]/40 p-3.5 space-y-1.5 transition"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          DIFF_BADGE_CLASS[lesson.difficulty]
                        }`}
                      >
                        {DIFF_LABELS[lesson.difficulty][language]}
                      </span>
                      {isDone && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {language === 'ru' ? 'Пройдено' : 'Done'}
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-bold">{lesson.title[language]}</div>
                    <div className="text-[11px] text-[#5B4FE0] dark:text-[#CBB7FF]">
                      {lesson.bookSource[language]}
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                      {lesson.summary[language]}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>
    </section>
  );
};
