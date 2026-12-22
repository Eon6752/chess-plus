import { MoveClassification } from '../types/chess';

export const CLASSIFICATION_META: Record<
  MoveClassification,
  {
    symbol: string;
    pillClass: string;
    dotClass: string;
    boardBadgeBg: string;
  }
> = {
  brilliant: {
    symbol: '!!',
    pillClass: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 ring-1 ring-cyan-500/30',
    dotClass: 'text-cyan-500 dark:text-cyan-400',
    boardBadgeBg: '#06b6d4', // Cyan-500 like Chess.com Brilliant !!
  },
  tricky: {
    symbol: '!?',
    pillClass: 'bg-violet-500/15 text-violet-600 dark:text-violet-300 ring-1 ring-violet-500/30',
    dotClass: 'text-violet-500 dark:text-violet-400',
    boardBadgeBg: '#8b5cf6', // Violet-500 Tricky !?
  },
  best: {
    symbol: '★',
    pillClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
    dotClass: 'text-emerald-500',
    boardBadgeBg: '#10b981',
  },
  excellent: {
    symbol: '✓',
    pillClass: 'bg-teal-500/15 text-teal-600 dark:text-teal-400',
    dotClass: 'text-teal-500',
    boardBadgeBg: '#14b8a6',
  },
  good: {
    symbol: '✓',
    pillClass: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
    dotClass: 'text-sky-500',
    boardBadgeBg: '#0ea5e9',
  },
  inaccuracy: {
    symbol: '?!',
    pillClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
    dotClass: 'text-amber-500',
    boardBadgeBg: '#f59e0b',
  },
  mistake: {
    symbol: '?',
    pillClass: 'bg-orange-500/15 text-orange-600 dark:text-orange-400',
    dotClass: 'text-orange-500',
    boardBadgeBg: '#f97316',
  },
  blunder: {
    symbol: '??',
    pillClass: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
    dotClass: 'text-rose-500',
    boardBadgeBg: '#f43f5e',
  },
};

export function formatEvalScore(evalWhiteCp: number, mateIn: number | null): string {
  if (mateIn !== null) {
    return `M${Math.abs(mateIn)}`;
  }
  if (Math.abs(evalWhiteCp) >= 29000) {
    return 'M1';
  }
  const pawns = evalWhiteCp / 100;
  const sign = pawns > 0.04 ? '+' : '';
  return `${sign}${pawns.toFixed(1)}`;
}
