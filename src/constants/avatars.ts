import { AvatarId, BoardPiece, Language } from '../types/chess';

export interface AvatarDefinition {
  id: AvatarId;
  name: Record<Language, string>;
  piece?: BoardPiece;
  image?: string;
  bgClass: string;
  ringClass: string;
  price?: number;
  unlockByBotId?: string;
}

export const AVATAR_CATALOG: AvatarDefinition[] = [
  {
    id: 'piece-knight',
    name: { ru: 'Белый Конь', en: 'White Knight' },
    piece: { color: 'w', type: 'n' },
    bgClass: 'bg-[#EFEDFC] dark:bg-[#5B4FE0]/25',
    ringClass: 'ring-[#5B4FE0]/30 dark:ring-[#CBB7FF]/35',
  },
  {
    id: 'piece-queen',
    name: { ru: 'Белый Ферзь', en: 'White Queen' },
    piece: { color: 'w', type: 'q' },
    bgClass: 'bg-violet-100 dark:bg-violet-500/25',
    ringClass: 'ring-violet-500/35 dark:ring-violet-400/40',
  },
  {
    id: 'piece-king',
    name: { ru: 'Белый Король', en: 'White King' },
    piece: { color: 'w', type: 'k' },
    bgClass: 'bg-amber-100/90 dark:bg-amber-500/20',
    ringClass: 'ring-amber-500/35 dark:ring-amber-400/35',
  },
  {
    id: 'piece-rook',
    name: { ru: 'Чёрная Ладья', en: 'Black Rook' },
    piece: { color: 'b', type: 'r' },
    bgClass: 'bg-slate-200/90 dark:bg-slate-700/60',
    ringClass: 'ring-slate-400/40 dark:ring-slate-400/30',
  },
  {
    id: 'piece-bishop',
    name: { ru: 'Чёрный Слон', en: 'Black Bishop' },
    piece: { color: 'b', type: 'b' },
    bgClass: 'bg-emerald-100/90 dark:bg-emerald-500/20',
    ringClass: 'ring-emerald-500/35 dark:ring-emerald-400/35',
  },
  {
    id: 'piece-pawn',
    name: { ru: 'Белая Пешка', en: 'White Pawn' },
    piece: { color: 'w', type: 'p' },
    bgClass: 'bg-[#E9F9B8] dark:bg-lime-500/20',
    ringClass: 'ring-lime-600/30 dark:ring-lime-400/35',
  },
  {
    id: 'initials',
    name: { ru: 'Инициалы', en: 'Initials' },
    bgClass: 'bg-indigo-500/15 dark:bg-[#CBB7FF]/15',
    ringClass: 'ring-indigo-500/30 dark:ring-[#CBB7FF]/35',
  },
  {
    id: 'piece-gold-king',
    name: { ru: 'Золотой Король', en: 'Golden King' },
    piece: { color: 'w', type: 'k' },
    bgClass: 'bg-gradient-to-br from-[#2E2A36] via-[#1C1922] to-[#6B5530]',
    ringClass: 'ring-2 ring-[#E4C98B]/80',
    price: 150,
  },
  {
    id: 'piece-cyber-queen',
    name: { ru: 'Кибер-Ферзь', en: 'Cyber Queen' },
    piece: { color: 'w', type: 'q' },
    bgClass: 'bg-gradient-to-br from-[#5B4FE0] via-[#7E6CF5] to-[#1A1436]',
    ringClass: 'ring-2 ring-[#D2F66A]/90',
    price: 250,
  },
  {
    id: 'boss-queen',
    name: { ru: 'Sydney Sweeney', en: 'Sydney Sweeney' },
    image: './icons/bot-queen-boss.jpg',
    bgClass: 'bg-zinc-900',
    ringClass: 'ring-2 ring-rose-400/80',
    unlockByBotId: 'queen-boss',
  },
];

export const DEFAULT_AVATAR_ID: AvatarId = 'piece-knight';

export function getAvatarDef(id?: string | null): AvatarDefinition {
  return (
    AVATAR_CATALOG.find((a) => a.id === id) ||
    AVATAR_CATALOG[0]
  );
}

export function avatarToItemId(id: AvatarId): string {
  return `avatar:${id}`;
}

export function isPremiumAvatar(id: AvatarId): boolean {
  const def = AVATAR_CATALOG.find((a) => a.id === id);
  return Boolean((def?.price && def.price > 0) || def?.unlockByBotId);
}
