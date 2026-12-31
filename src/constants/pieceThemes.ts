import { Language } from '../types/chess';

export type PieceThemeId =
  | 'default'
  | 'caliente'
  | 'merida'
  | 'maestro'
  | 'alpha'
  | 'cardinal'
  | 'staunty'
  | 'kosal'
  | 'pixel'
  | 'horsey';

export interface PieceThemeDefinition {
  id: PieceThemeId;
  name: Record<Language, string>;
  subtitle: Record<Language, string>;
  badge?: Record<Language, string>;
}

export const PIECE_THEMES: PieceThemeDefinition[] = [
  {
    id: 'caliente',
    name: { ru: 'Neo (как на Chess.com)', en: 'Neo (Chess.com style)' },
    subtitle: {
      ru: 'Мягкие округлые фигуры с графитовыми чёрными',
      en: 'Rounded modern pieces with charcoal blacks',
    },
    badge: { ru: 'Хит', en: 'Popular' },
  },
  {
    id: 'default',
    name: { ru: 'Chess+ Классика', en: 'Chess+ Classic' },
    subtitle: {
      ru: 'Базовый векторный набор Chess+',
      en: 'Built-in Chess+ vector pieces',
    },
  },
  {
    id: 'merida',
    name: { ru: 'Merida', en: 'Merida' },
    subtitle: {
      ru: 'Классический турнирный Стаунтон',
      en: 'Classic tournament Staunton',
    },
  },
  {
    id: 'maestro',
    name: { ru: 'Maestro', en: 'Maestro' },
    subtitle: {
      ru: 'Современный объёмный стиль с бликами',
      en: 'Modern shaded tournament style',
    },
  },
  {
    id: 'alpha',
    name: { ru: 'Alpha', en: 'Alpha' },
    subtitle: {
      ru: 'Чистый контрастный минимализм для блица',
      en: 'Crisp high-contrast blitz minimalism',
    },
  },
  {
    id: 'cardinal',
    name: { ru: 'Cardinal', en: 'Cardinal' },
    subtitle: {
      ru: 'Утончённый премиум-контур',
      en: 'Refined editorial contours',
    },
  },
  {
    id: 'staunty',
    name: { ru: 'Staunty 3D', en: 'Staunty 3D' },
    subtitle: {
      ru: 'Объёмный 3D-эффект деревянных фигур',
      en: 'Sculpted 3D wooden Staunton feel',
    },
  },
  {
    id: 'kosal',
    name: { ru: 'Kosal', en: 'Kosal' },
    subtitle: {
      ru: 'Строгий геометрический модерн',
      en: 'Sharp geometric modern style',
    },
  },
  {
    id: 'pixel',
    name: { ru: 'Pixel 8-bit', en: 'Pixel 8-bit' },
    subtitle: {
      ru: 'Ретро пиксель-арт стиль',
      en: 'Retro 8-bit pixel art',
    },
  },
  {
    id: 'horsey',
    name: { ru: 'Horsey', en: 'Horsey' },
    subtitle: {
      ru: 'Культовый мемный набор Lichess',
      en: 'Iconic meme piece set',
    },
  },
];

export const DEFAULT_PIECE_THEME_ID: PieceThemeId = 'default';

export function isValidPieceThemeId(val: unknown): val is PieceThemeId {
  return PIECE_THEMES.some((t) => t.id === val);
}
