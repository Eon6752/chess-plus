import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Coins,
  Loader2,
  Lock,
  Moon,
  Sparkles,
  Sun,
  Swords,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AVATAR_CATALOG,
  avatarToItemId,
} from '../constants/avatars';
import {
  BOARD_THEMES,
  boardThemeToItemId,
  FREE_BOARD_THEMES,
  PREMIUM_BOARD_THEMES,
} from '../constants/boardThemes';
import { PIECE_THEMES, PieceThemeId } from '../constants/pieceThemes';
import { TranslationDict } from '../i18n/translations';
import {
  AvatarId,
  BoardThemeId,
  Language,
  ThemeMode,
  UserProfile,
  WorkspaceTab,
} from '../types/chess';
import { PieceSvg } from './ChessPieces';
import { UserAvatar } from './UserAvatar';

interface PersonalizationHubProps {
  language: Language;
  theme: ThemeMode;
  onSelectTheme: (mode: ThemeMode) => void;
  boardTheme: BoardThemeId;
  onSelectBoardTheme: (id: BoardThemeId) => void;
  pieceTheme: PieceThemeId;
  onSelectPieceTheme: (id: PieceThemeId) => void;
  avatarId: AvatarId;
  onSelectAvatar: (id: AvatarId) => void;
  unlockedItems: string[];
  onPurchaseBoardTheme: (id: BoardThemeId) => Promise<void>;
  onPurchaseAvatar: (id: AvatarId) => Promise<void>;
  soundEnabled: boolean;
  onToggleSound: () => void;
  editVfxEnabled: boolean;
  onToggleEditVfx: () => void;
  onToggleLanguage: () => void;
  profile: UserProfile | null;
  t: TranslationDict;
  onNavigate: (tab: WorkspaceTab) => void;
  onChallengeBot?: (botId: string) => void;
}

const MINI_PIECES: Record<string, { color: 'w' | 'b'; type: 'k' | 'q' | 'r' | 'n' }> = {
  '0-0': { color: 'b', type: 'r' },
  '0-2': { color: 'b', type: 'k' },
  '2-1': { color: 'w', type: 'n' },
  '3-3': { color: 'w', type: 'q' },
};

export const PersonalizationHub: React.FC<PersonalizationHubProps> = ({
  language,
  theme,
  onSelectTheme,
  boardTheme,
  onSelectBoardTheme,
  pieceTheme,
  onSelectPieceTheme,
  avatarId,
  onSelectAvatar,
  unlockedItems,
  onPurchaseBoardTheme,
  onPurchaseAvatar,
  soundEnabled,
  onToggleSound,
  editVfxEnabled,
  onToggleEditVfx,
  onToggleLanguage,
  profile,
  t,
  onNavigate,
  onChallengeBot,
}) => {
  const [buyingId, setBuyingId] = useState<string | null>(null);
  const [buyError, setBuyError] = useState<string | null>(null);

  const handleBuyBoard = async (id: BoardThemeId) => {
    setBuyError(null);
    setBuyingId(`board:${id}`);
    try {
      await onPurchaseBoardTheme(id);
    } catch {
      setBuyError(t.personalize.purchaseError);
    } finally {
      setBuyingId(null);
    }
  };

  const handleBuyAvatar = async (id: AvatarId) => {
    setBuyError(null);
    setBuyingId(`avatar:${id}`);
    try {
      await onPurchaseAvatar(id);
    } catch {
      setBuyError(t.personalize.purchaseError);
    } finally {
      setBuyingId(null);
    }
  };

  const renderMiniBoard = (id: BoardThemeId, locked = false) => {
    const pal = BOARD_THEMES[id];
    return (
      <div
        className={`relative w-16 h-16 rounded-xl overflow-hidden grid grid-cols-4 grid-rows-4 shrink-0 shadow-sm ${pal.borderClass}`}
      >
        {Array.from({ length: 16 }).map((_, idx) => {
          const r = Math.floor(idx / 4);
          const c = idx % 4;
          const isLight = (r + c) % 2 === 0;
          const piece = MINI_PIECES[`${r}-${c}`];
          return (
            <div
              key={idx}
              className="relative flex items-center justify-center"
              style={{
                backgroundColor: isLight ? pal.lightSquare : pal.darkSquare,
              }}
            >
              {piece && <PieceSvg piece={piece} className="w-[82%] h-[82%]" />}
            </div>
          );
        })}
        {locked && (
          <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/65 backdrop-blur-xs flex items-center justify-center">
            <Lock className="w-2.5 h-2.5 text-white" />
          </div>
        )}
      </div>
    );
  };

  return (
    <main className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-10 py-5 sm:py-8">
      <div className="max-w-6xl mx-auto space-y-6 pb-8">
        {/* ================= HEADER / WALLET BAR ================= */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-indigo-500/12 dark:border-white/[0.08]">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              {t.personalize.title}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              {t.personalize.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {profile ? (
              <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#EFEDFC] dark:bg-white/[0.06] border border-indigo-500/15 dark:border-white/[0.08]">
                <Coins className="w-4 h-4 text-[#5B4FE0] dark:text-[#F4B084]" />
                <span className="font-mono text-sm font-bold">{profile.chessiks}</span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  {t.chessiks.name}
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('online')}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#EFEDFC] text-[#5B4FE0] dark:bg-white/[0.06] dark:text-[#CBB7FF] transition"
              >
                {t.personalize.signInHint}
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigate('bots')}
              className="btn-editorial-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition"
            >
              <span>{t.personalize.earnMoreBtn}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* ================= BOARD THEMES ================= */}
        <section className="studio-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold tracking-tight">
              {t.personalize.boardsTitle}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {t.personalize.boardsSubtitle}
            </p>
          </div>

          {buyError && (
            <div className="rounded-xl px-3.5 py-2.5 text-xs font-medium bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400">
              {buyError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {/* Free Core Boards */}
            {FREE_BOARD_THEMES.map((id) => {
              const active = boardTheme === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectBoardTheme(id)}
                  className={`group text-left rounded-2xl p-3.5 border transition flex items-center gap-3.5 ${
                    active
                      ? 'bg-[#EFEDFC] dark:bg-[#CBB7FF]/[0.09] border-[#5B4FE0] dark:border-[#CBB7FF]/60 shadow-sm'
                      : 'bg-white/85 dark:bg-black/30 border-indigo-500/12 dark:border-white/[0.07] hover:border-[#5B4FE0]/50 dark:hover:border-white/[0.18]'
                  }`}
                >
                  {renderMiniBoard(id, false)}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold truncate">
                        {t.boardThemes[id]}
                      </span>
                      {active && (
                        <span className="w-5 h-5 rounded-full bg-[#5B4FE0] dark:bg-[#CBB7FF] text-white dark:text-[#07070A] flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                          active
                            ? 'bg-[#D2F66A] text-[#111218] dark:bg-[#CBB7FF]/20 dark:text-[#CBB7FF]'
                            : 'bg-zinc-100 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-400'
                        }`}
                      >
                        {active ? t.personalize.equippedBadge : t.personalize.freeBadge}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}

            {/* Unlockable Premium Boards (Purchasable with Chessiks) */}
            {PREMIUM_BOARD_THEMES.map(({ id, price }) => {
              const itemId = boardThemeToItemId(id);
              const isOwned = unlockedItems.includes(itemId);
              const active = isOwned && boardTheme === id;
              const isBuying = buyingId === `board:${id}`;
              const canAfford = Boolean(profile && profile.chessiks >= price);
              const missingAmount = profile ? Math.max(0, price - profile.chessiks) : price;

              if (isOwned) {
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectBoardTheme(id)}
                    className={`group text-left rounded-2xl p-3.5 border transition flex items-center gap-3.5 ${
                      active
                        ? 'bg-[#EFEDFC] dark:bg-[#CBB7FF]/[0.09] border-[#5B4FE0] dark:border-[#CBB7FF]/60 shadow-sm'
                        : 'bg-white/85 dark:bg-black/30 border-indigo-500/20 dark:border-[#DE8B5C]/25 hover:border-[#5B4FE0]/60 dark:hover:border-[#DE8B5C]/50'
                    }`}
                  >
                    {renderMiniBoard(id, false)}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold truncate">
                          {t.boardThemes[id]}
                        </span>
                        {active && (
                          <span className="w-5 h-5 rounded-full bg-[#5B4FE0] dark:bg-[#CBB7FF] text-white dark:text-[#07070A] flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                            active
                              ? 'bg-[#D2F66A] text-[#111218] dark:bg-[#CBB7FF]/20 dark:text-[#CBB7FF]'
                              : 'bg-[#5B4FE0]/12 text-[#5B4FE0] dark:bg-[#DE8B5C]/20 dark:text-[#F4B084]'
                          }`}
                        >
                          {active ? t.personalize.equippedBadge : t.personalize.ownedBadge}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              }

              return (
                <div
                  key={id}
                  className="rounded-2xl p-3.5 border border-indigo-500/20 dark:border-white/[0.1] bg-white/85 dark:bg-black/35 flex items-center gap-3.5"
                >
                  {renderMiniBoard(id, true)}

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold truncate">
                        {t.boardThemes[id]}
                      </span>
                      <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#D2F66A] text-[#111218] dark:bg-[#DE8B5C]/20 dark:text-[#F4B084] shrink-0">
                        <Coins className="w-2.5 h-2.5" />
                        {price}
                      </span>
                    </div>

                    {!profile ? (
                      <button
                        type="button"
                        onClick={() => onNavigate('online')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#EFEDFC] text-[#5B4FE0] hover:bg-[#5B4FE0] hover:text-white dark:bg-white/[0.08] dark:text-[#CBB7FF] dark:hover:bg-[#CBB7FF]/20 transition"
                      >
                        {t.personalize.signInToBuy}
                      </button>
                    ) : canAfford ? (
                      <button
                        type="button"
                        disabled={Boolean(buyingId)}
                        onClick={() => handleBuyBoard(id)}
                        className="btn-editorial-primary inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold disabled:opacity-60 transition"
                      >
                        {isBuying ? (
                          <>
                            <Loader2 className="w-3 h-3 animate-spin" />
                            <span>{t.personalize.buyingBtn}</span>
                          </>
                        ) : (
                          <>
                            <Coins className="w-3 h-3" />
                            <span>
                              {t.personalize.buyBtn} • {price}
                            </span>
                          </>
                        )}
                      </button>
                    ) : (
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">
                        {t.personalize.needMorePrefix}{' '}
                        <span className="font-mono font-bold text-zinc-700 dark:text-zinc-200">
                          {missingAmount}
                        </span>{' '}
                        {t.chessiks.short}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ================= PIECE SETS GALLERY ================= */}
        <section className="studio-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h2 className="text-base sm:text-lg font-bold tracking-tight">
                {language === 'ru' ? 'Наборы фигур' : 'Chess Piece Sets'}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {language === 'ru'
                  ? '10 стилей векторных фигур — от классики и Chess.com Neo до 3D, Pixel и Horsey'
                  : '10 crisp SVG piece sets — from Classic & Chess.com Neo to 3D, Pixel & Horsey'}
              </p>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-[#EFEDFC] text-[#5B4FE0] dark:bg-white/[0.07] dark:text-[#CBB7FF]">
              {PIECE_THEMES.length} {language === 'ru' ? 'стилей' : 'sets'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {PIECE_THEMES.map((pt) => {
              const active = pieceTheme === pt.id;
              const pal = BOARD_THEMES[boardTheme];
              return (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => onSelectPieceTheme(pt.id)}
                  className={`group text-left rounded-2xl p-3.5 border transition flex flex-col gap-2.5 ${
                    active
                      ? 'bg-[#EFEDFC] dark:bg-[#CBB7FF]/[0.09] border-[#5B4FE0] dark:border-[#CBB7FF]/60 shadow-sm'
                      : 'bg-white/85 dark:bg-black/30 border-indigo-500/15 dark:border-white/[0.08] hover:border-[#5B4FE0]/55 dark:hover:border-[#CBB7FF]/45'
                  }`}
                >
                  {/* 4-Square Live Preview on Current Board Colors */}
                  <div className={`grid grid-cols-4 rounded-xl overflow-hidden shadow-xs ${pal.borderClass}`}>
                    {(
                      [
                        { color: 'w', type: 'k' },
                        { color: 'w', type: 'q' },
                        { color: 'w', type: 'n' },
                        { color: 'b', type: 'n' },
                      ] as const
                    ).map((pc, i) => (
                      <div
                        key={i}
                        className={`aspect-square flex items-center justify-center p-1 ${
                          i % 2 === 0 ? pal.lightSquare : pal.darkSquare
                        }`}
                      >
                        <PieceSvg
                          piece={pc}
                          pieceTheme={pt.id}
                          className="w-full h-full drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-bold truncate">
                          {pt.name[language]}
                        </span>
                        {pt.badge && (
                          <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase bg-[#D2F66A] text-[#111218] dark:bg-[#DE8B5C]/25 dark:text-[#F4B084]">
                            {pt.badge[language]}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-snug">
                        {pt.subtitle[language]}
                      </p>
                    </div>
                    {active && (
                      <span className="w-5 h-5 rounded-full bg-[#5B4FE0] dark:bg-[#CBB7FF] text-white dark:text-[#07070A] flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ================= PROFILE AVATARS ================= */}
        <section className="studio-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold tracking-tight">
              {t.personalize.avatarsTitle}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {t.personalize.avatarsSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {AVATAR_CATALOG.map((av) => {
              const isBossUnlock = Boolean(av.unlockByBotId);
              const isPremium = Boolean(av.price && av.price > 0) || isBossUnlock;
              const itemId = avatarToItemId(av.id);
              const isOwned = !isPremium || unlockedItems.includes(itemId);
              const active = isOwned && avatarId === av.id;
              const isBuying = buyingId === itemId;
              const price = av.price || 0;
              const canAfford = Boolean(profile && profile.chessiks >= price);
              const missingAmount = profile ? Math.max(0, price - profile.chessiks) : price;

              if (isOwned) {
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => onSelectAvatar(av.id)}
                    className={`group text-left rounded-2xl p-3.5 border transition flex flex-col items-center text-center gap-2.5 ${
                      active
                        ? 'bg-[#EFEDFC] dark:bg-[#CBB7FF]/[0.09] border-[#5B4FE0] dark:border-[#CBB7FF]/60 shadow-sm'
                        : 'bg-white/85 dark:bg-black/30 border-indigo-500/12 dark:border-white/[0.07] hover:border-[#5B4FE0]/50 dark:hover:border-white/[0.18]'
                    }`}
                  >
                    <div className="relative">
                      <UserAvatar
                        avatarId={av.id}
                        username={profile?.username || 'C+'}
                        size="lg"
                      />
                      {active && (
                        <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#5B4FE0] dark:bg-[#CBB7FF] text-white dark:text-[#07070A] flex items-center justify-center shadow">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <div className="space-y-1 min-w-0 w-full">
                      <div className="text-xs font-semibold truncate">
                        {av.name[language]}
                      </div>
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase ${
                          active
                            ? 'bg-[#D2F66A] text-[#111218] dark:bg-[#CBB7FF]/20 dark:text-[#CBB7FF]'
                            : isPremium
                            ? 'bg-[#5B4FE0]/12 text-[#5B4FE0] dark:bg-[#DE8B5C]/20 dark:text-[#F4B084]'
                            : 'bg-zinc-100 dark:bg-white/[0.06] text-zinc-500 dark:text-zinc-400'
                        }`}
                      >
                        {active
                          ? t.personalize.equippedBadge
                          : isPremium
                          ? t.personalize.ownedBadge
                          : t.personalize.freeBadge}
                      </span>
                    </div>
                  </button>
                );
              }

              return (
                <div
                  key={av.id}
                  className="rounded-2xl p-3.5 border border-indigo-500/20 dark:border-white/[0.1] bg-white/85 dark:bg-black/35 flex flex-col items-center text-center gap-2.5"
                >
                  <div className="relative">
                    <UserAvatar
                      avatarId={av.id}
                      username={profile?.username || 'C+'}
                      size="lg"
                    />
                    <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center">
                      <Lock className="w-2.5 h-2.5" />
                    </span>
                  </div>

                  <div className="space-y-1.5 min-w-0 w-full">
                    <div className="text-xs font-semibold truncate">
                      {av.name[language]}
                    </div>

                    {isBossUnlock && av.unlockByBotId ? (
                      <button
                        type="button"
                        onClick={() =>
                          onChallengeBot
                            ? onChallengeBot(av.unlockByBotId!)
                            : onNavigate('bots')
                        }
                        className="w-full inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-rose-500/15 text-rose-600 hover:bg-rose-500 hover:text-white dark:bg-rose-500/20 dark:text-rose-300 dark:hover:bg-rose-500 dark:hover:text-white transition"
                      >
                        <Swords className="w-2.5 h-2.5 shrink-0" />
                        <span className="truncate">
                          {language === 'ru' ? 'Победить босса' : 'Beat Boss'}
                        </span>
                      </button>
                    ) : !profile ? (
                      <button
                        type="button"
                        onClick={() => onNavigate('online')}
                        className="w-full px-2 py-1 rounded-full text-[10px] font-semibold bg-[#EFEDFC] text-[#5B4FE0] hover:bg-[#5B4FE0] hover:text-white dark:bg-white/[0.08] dark:text-[#CBB7FF] transition"
                      >
                        {price} {t.chessiks.short}
                      </button>
                    ) : canAfford ? (
                      <button
                        type="button"
                        disabled={Boolean(buyingId)}
                        onClick={() => handleBuyAvatar(av.id)}
                        className="btn-editorial-primary w-full inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold disabled:opacity-60 transition"
                      >
                        {isBuying ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <>
                            <Coins className="w-2.5 h-2.5" />
                            <span>
                              {t.personalize.buyBtn} • {price}
                            </span>
                          </>
                        )}
                      </button>
                    ) : (
                      <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium">
                        {t.personalize.needMorePrefix}{' '}
                        <span className="font-mono font-bold text-zinc-700 dark:text-zinc-200">
                          {missingAmount}
                        </span>{' '}
                        {t.chessiks.short}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ================= INTERFACE THEME & AUDIO ================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="studio-card lg:col-span-7 rounded-2xl p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold tracking-tight">
                {t.personalize.uiTitle}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {t.personalize.uiSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onSelectTheme('light')}
                className={`text-left rounded-2xl p-4 border transition space-y-2.5 ${
                  theme === 'light'
                    ? 'bg-[#EFEDFC] border-[#5B4FE0] shadow-sm'
                    : 'bg-white/80 dark:bg-black/30 border-indigo-500/12 dark:border-white/[0.08] hover:border-[#5B4FE0]/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-white text-[#5B4FE0] border border-indigo-500/20 flex items-center justify-center shadow-xs">
                    <Sun className="w-4 h-4" />
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-3.5 h-3.5 rounded-full bg-white ring-1 ring-black/15" />
                    <span className="w-3.5 h-3.5 rounded-full bg-[#5B4FE0]" />
                    <span className="w-3.5 h-3.5 rounded-full bg-[#D2F66A]" />
                  </div>
                </div>
                <div>
                  <div className="text-sm font-semibold">{t.personalize.lightThemeTitle}</div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                    {t.personalize.lightThemeDesc}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onSelectTheme('dark')}
                className={`text-left rounded-2xl p-4 border transition space-y-2.5 ${
                  theme === 'dark'
                    ? 'bg-[#CBB7FF]/[0.09] border-[#CBB7FF]/60 shadow-sm'
                    : 'bg-white/80 dark:bg-black/30 border-indigo-500/12 dark:border-white/[0.08] hover:border-[#5B4FE0]/50 dark:hover:border-white/[0.18]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-[#07070A] text-[#CBB7FF] border border-white/15 flex items-center justify-center">
                    <Moon className="w-4 h-4" />
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-3.5 h-3.5 rounded-full bg-[#07070A] ring-1 ring-white/25" />
                    <span className="w-3.5 h-3.5 rounded-full bg-[#CBB7FF]" />
                    <span className="w-3.5 h-3.5 rounded-full bg-[#DE8B5C]" />
                  </div>
                </div>
                <div>
                  <div className="text-sm font-semibold">{t.personalize.darkThemeTitle}</div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                    {t.personalize.darkThemeDesc}
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Quick Preferences: Sound & Language */}
          <div className="studio-card lg:col-span-5 rounded-[24px] p-5 sm:p-6 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              {/* Chess Edit VFX Animations Toggle */}
              <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white/80 dark:bg-black/30 border border-indigo-500/10 dark:border-white/[0.07]">
                <div className="min-w-0">
                  <div className="text-sm font-semibold flex items-center gap-1.5">
                    <span>
                      {language === 'ru'
                        ? 'Эффекты эдитов (VFX)'
                        : 'Chess Edit Animations (VFX)'}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {language === 'ru'
                      ? 'Вспышки, частицы и удары при взятиях, шахах, рокировке и мате'
                      : 'Sparks, shockwaves & hit-shake on captures, checks, castling & mate'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onToggleEditVfx}
                  aria-pressed={editVfxEnabled}
                  className={`tactile-press w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition ${
                    editVfxEnabled
                      ? 'bg-[#D2F66A] text-[#111218] dark:bg-[#CBB7FF]/20 dark:text-[#CBB7FF]'
                      : 'bg-zinc-200/80 text-zinc-500 dark:bg-white/[0.06] dark:text-zinc-400'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white/80 dark:bg-black/30 border border-indigo-500/10 dark:border-white/[0.07]">
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{t.personalize.soundLabel}</div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {t.personalize.soundDesc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onToggleSound}
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition ${
                    soundEnabled
                      ? 'bg-[#D2F66A] text-[#111218] dark:bg-[#CBB7FF]/20 dark:text-[#CBB7FF]'
                      : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white/80 dark:bg-black/30 border border-indigo-500/10 dark:border-white/[0.07]">
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{t.personalize.languageLabel}</div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {t.personalize.languageDesc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onToggleLanguage}
                  className="px-3.5 h-10 rounded-full font-mono text-xs font-bold bg-[#EFEDFC] text-[#5B4FE0] hover:bg-[#5B4FE0] hover:text-white dark:bg-white/[0.08] dark:text-[#CBB7FF] dark:hover:bg-[#CBB7FF]/20 transition shrink-0"
                >
                  {language.toUpperCase()}
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};
