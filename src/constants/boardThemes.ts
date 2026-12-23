import { BoardThemeId } from '../types/chess';

export interface BoardThemePalette {
  id: BoardThemeId;
  lightSquare: string;
  darkSquare: string;
  coordOnLight: string;
  coordOnDark: string;
  lastMoveLight: string;
  lastMoveDark: string;
  selectedSquare: string;
  borderClass: string;
}

export const BOARD_THEMES: Record<BoardThemeId, BoardThemePalette> = {
  slate: {
    id: 'slate',
    lightSquare: '#e4e9f0',
    darkSquare: '#6b7c93',
    coordOnLight: '#526277',
    coordOnDark: '#dce3ec',
    lastMoveLight: 'rgba(99, 102, 241, 0.28)',
    lastMoveDark: 'rgba(129, 140, 248, 0.36)',
    selectedSquare: 'rgba(99, 102, 241, 0.42)',
    borderClass: 'ring-1 ring-zinc-300 dark:ring-zinc-800',
  },
  tournament: {
    id: 'tournament',
    lightSquare: '#ebecd0',
    darkSquare: '#739552',
    coordOnLight: '#5d7c3f',
    coordOnDark: '#ebecd0',
    lastMoveLight: 'rgba(245, 246, 130, 0.65)',
    lastMoveDark: 'rgba(185, 202, 67, 0.65)',
    selectedSquare: 'rgba(245, 246, 130, 0.78)',
    borderClass: 'ring-1 ring-zinc-300 dark:ring-zinc-800',
  },
  walnut: {
    id: 'walnut',
    lightSquare: '#f0d9b5',
    darkSquare: '#b58863',
    coordOnLight: '#946b49',
    coordOnDark: '#f0d9b5',
    lastMoveLight: 'rgba(205, 210, 106, 0.58)',
    lastMoveDark: 'rgba(170, 162, 58, 0.62)',
    selectedSquare: 'rgba(214, 195, 75, 0.68)',
    borderClass: 'ring-1 ring-amber-900/20 dark:ring-zinc-800',
  },
  stone: {
    id: 'stone',
    lightSquare: '#f1efe9',
    darkSquare: '#9c9689',
    coordOnLight: '#787266',
    coordOnDark: '#f1efe9',
    lastMoveLight: 'rgba(217, 164, 65, 0.34)',
    lastMoveDark: 'rgba(217, 164, 65, 0.42)',
    selectedSquare: 'rgba(217, 164, 65, 0.50)',
    borderClass: 'ring-1 ring-zinc-300 dark:ring-zinc-800',
  },
  'obsidian-gold': {
    id: 'obsidian-gold',
    lightSquare: '#d6c39e',
    darkSquare: '#2e2a36',
    coordOnLight: '#6b5530',
    coordOnDark: '#e4c98b',
    lastMoveLight: 'rgba(232, 185, 78, 0.46)',
    lastMoveDark: 'rgba(232, 185, 78, 0.42)',
    selectedSquare: 'rgba(244, 198, 92, 0.58)',
    borderClass: 'ring-1 ring-[#d8b46a]/45',
  },
  'cyber-lavender': {
    id: 'cyber-lavender',
    lightSquare: '#ece8ff',
    darkSquare: '#6d5ce7',
    coordOnLight: '#5b4fe0',
    coordOnDark: '#ece8ff',
    lastMoveLight: 'rgba(210, 246, 106, 0.54)',
    lastMoveDark: 'rgba(185, 232, 72, 0.52)',
    selectedSquare: 'rgba(210, 246, 106, 0.72)',
    borderClass: 'ring-1 ring-[#6d5ce7]/45',
  },
};

export const FREE_BOARD_THEMES: BoardThemeId[] = [
  'slate',
  'tournament',
  'walnut',
  'stone',
];

export const PREMIUM_BOARD_THEMES: { id: BoardThemeId; price: number }[] = [
  { id: 'obsidian-gold', price: 200 },
  { id: 'cyber-lavender', price: 350 },
];

export function boardThemeToItemId(id: BoardThemeId): string {
  return `board:${id}`;
}

export function isPremiumBoardTheme(id: BoardThemeId): boolean {
  return PREMIUM_BOARD_THEMES.some((b) => b.id === id);
}
