import React, { useState } from 'react';
import {
  BarChart3,
  Bot,
  Coins,
  Compass,
  Globe,
  Home,
  Moon,
  Palette,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Swords,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  BOARD_THEMES,
  boardThemeToItemId,
  FREE_BOARD_THEMES,
  PREMIUM_BOARD_THEMES,
} from '../constants/boardThemes';
import { TranslationDict } from '../i18n/translations';
import { AvatarId, BoardThemeId, Language, ThemeMode, WorkspaceTab } from '../types/chess';
import { UserAvatar } from './UserAvatar';

interface NavSharedProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  t: TranslationDict;
  onlineCount?: number;
  hasIncomingChallenge?: boolean;
  username?: string | null;
  avatarId?: AvatarId | null;
  chessiks?: number | null;
}

interface LeftSidebarProps extends NavSharedProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  language: Language;
  onToggleLanguage: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  boardTheme: BoardThemeId;
  onSelectBoardTheme: (id: BoardThemeId) => void;
  unlockedItems?: string[];
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  activeTab,
  onSelectTab,
  theme,
  onToggleTheme,
  language,
  onToggleLanguage,
  soundEnabled,
  onToggleSound,
  boardTheme,
  onSelectBoardTheme,
  unlockedItems = [],
  t,
  onlineCount = 0,
  hasIncomingChallenge = false,
  username = null,
  avatarId = null,
  chessiks = null,
}) => {
  const [showPaletteMenu, setShowPaletteMenu] = useState(false);
  const [showMobilePalette, setShowMobilePalette] = useState(false);

  const navItems: { id: WorkspaceTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: t.nav.home, icon: <Home className="w-4 h-4" /> },
    { id: 'online', label: t.nav.online, icon: <Globe className="w-4 h-4" /> },
    { id: 'play', label: t.nav.play, icon: <Swords className="w-4 h-4" /> },
    { id: 'analysis', label: t.nav.analysis, icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'editor', label: t.nav.editor, icon: <SlidersHorizontal className="w-4 h-4" /> },
    { id: 'bots', label: t.nav.bots, icon: <Bot className="w-4 h-4" /> },
    { id: 'modes', label: t.nav.modes, icon: <Compass className="w-4 h-4" /> },
    { id: 'personalize', label: t.nav.personalize, icon: <Sparkles className="w-4 h-4" /> },
  ];

  const boardThemeList: BoardThemeId[] = [
    ...FREE_BOARD_THEMES,
    ...PREMIUM_BOARD_THEMES.filter((b) =>
      unlockedItems.includes(boardThemeToItemId(b.id))
    ).map((b) => b.id),
  ];

  return (
    <>
      {/* ================= MOBILE TOP APP HEADER (< lg) ================= */}
      <header className="flex lg:hidden items-center justify-between px-3 h-12 shrink-0 border-b border-indigo-500/15 dark:border-white/[0.08] bg-white/95 dark:bg-[#0A0B0F]/95 backdrop-blur-md pt-safe z-30 relative">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex items-center gap-2 focus:outline-none"
        >
          <div className="w-7 h-7 rounded-full bg-[#5B4FE0] dark:bg-[#CBB7FF] text-white dark:text-[#0B0A10] flex items-center justify-center font-display font-bold text-[10px] tracking-tight shadow-sm">
            C+
          </div>
          <span className="font-display text-xs font-bold tracking-tight uppercase">
            {t.appName}
          </span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onSelectTab('personalize')}
            aria-label={t.nav.personalize}
            className={`w-8 h-8 flex items-center justify-center rounded-lg ${
              activeTab === 'personalize'
                ? 'bg-[#5B4FE0] text-white dark:bg-[#CBB7FF] dark:text-[#07070A]'
                : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-200'
            }`}
          >
            <Sparkles className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('modes')}
            aria-label={t.nav.modes}
            className={`w-8 h-8 flex items-center justify-center rounded-lg ${
              activeTab === 'modes'
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-200'
            }`}
          >
            <Compass className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('online')}
            className="flex items-center gap-1.5 px-2 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800/80 text-xs font-semibold text-zinc-700 dark:text-zinc-200 max-w-[145px]"
          >
            {username ? (
              <UserAvatar avatarId={avatarId} username={username} size="xs" />
            ) : (
              <User className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            )}
            <span className="truncate">{username || t.nav.online}</span>
            {chessiks !== null && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#D2F66A] text-[#111218] dark:bg-[#DE8B5C]/25 dark:text-[#F4B084] shrink-0">
                <Coins className="w-2.5 h-2.5" />
                {chessiks}
              </span>
            )}
          </button>

          {/* Board Theme Swatch Picker */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowMobilePalette((v) => !v)}
              aria-label={t.controls.boardTheme}
              className="flex items-center gap-1 px-2 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/70"
            >
              <Palette className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
              <span className="flex items-center rounded-sm overflow-hidden ring-1 ring-black/10">
                <span
                  className="w-2.5 h-2.5"
                  style={{ backgroundColor: BOARD_THEMES[boardTheme].lightSquare }}
                />
                <span
                  className="w-2.5 h-2.5"
                  style={{ backgroundColor: BOARD_THEMES[boardTheme].darkSquare }}
                />
              </span>
            </button>

            {showMobilePalette && (
              <div className="absolute right-0 top-full mt-1.5 w-44 p-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl z-50 space-y-1">
                {boardThemeList.map((id) => {
                  const pal = BOARD_THEMES[id];
                  const selected = boardTheme === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        onSelectBoardTheme(id);
                        setShowMobilePalette(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium ${
                        selected
                          ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400'
                          : 'text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      <span>{t.boardThemes[id]}</span>
                      <span className="flex items-center rounded overflow-hidden ring-1 ring-black/10">
                        <span
                          className="w-3.5 h-3.5"
                          style={{ backgroundColor: pal.lightSquare }}
                        />
                        <span
                          className="w-3.5 h-3.5"
                          style={{ backgroundColor: pal.darkSquare }}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleLanguage}
            className="h-8 px-2.5 rounded-lg text-xs font-bold bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-200"
          >
            {language.toUpperCase()}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-200"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className={`w-8 h-8 flex items-center justify-center rounded-lg ${
              soundEnabled
                ? 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-200'
                : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* ================= DESKTOP LEFT SIDEBAR (lg+) ================= */}
      <aside className="hidden lg:flex lg:w-[220px] shrink-0 border-r border-indigo-500/15 dark:border-white/[0.08] bg-white/95 dark:bg-[#0A0B0F]/95 backdrop-blur-md flex-col justify-between p-4 z-30">
        <div className="flex flex-col items-stretch gap-6 w-full">
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="flex items-center gap-2.5 px-1 text-left focus:outline-none group"
          >
            <div className="w-8 h-8 rounded-full bg-[#5B4FE0] dark:bg-[#CBB7FF] text-white dark:text-[#0B0A10] flex items-center justify-center font-display font-bold text-xs tracking-tight shadow-sm group-hover:scale-105 transition-transform">
              C+
            </div>
            <div>
              <div className="font-display text-xs font-bold uppercase tracking-wider leading-none">
                {t.appName}
              </div>
              <div className="text-[10px] font-mono text-zinc-500 dark:text-zinc-500 mt-1 leading-tight">
                STUDIO EDITION
              </div>
            </div>
          </button>

          <nav className="flex flex-col items-stretch gap-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-full text-xs sm:text-[13px] font-medium transition-all ${
                    isActive
                      ? 'bg-[#5B4FE0] text-white dark:bg-[#CBB7FF] dark:text-[#0B0A10] font-semibold shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-[#EFEDFC] dark:hover:bg-white/[0.05]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'online' && (onlineCount > 0 || hasIncomingChallenge) && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                        hasIncomingChallenge
                          ? 'bg-rose-500 text-white animate-pulse'
                          : isActive
                          ? 'bg-emerald-500 text-white'
                          : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {onlineCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-2 pt-4 border-t border-zinc-200 dark:border-zinc-800/80 relative">
          {username && (
            <button
              type="button"
              onClick={() => onSelectTab('online')}
              className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 hover:bg-emerald-500/15 transition"
            >
              <span className="flex items-center gap-2 min-w-0">
                <UserAvatar avatarId={avatarId} username={username} size="sm" />
                <span className="truncate">{username}</span>
              </span>
              {chessiks !== null && (
                <span
                  title={t.chessiks.name}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#D2F66A] text-[#111218] dark:bg-[#DE8B5C]/25 dark:text-[#F4B084] shrink-0"
                >
                  <Coins className="w-3 h-3" />
                  {chessiks}
                </span>
              )}
            </button>
          )}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowPaletteMenu((v) => !v)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100/80 dark:bg-zinc-800/60 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 transition"
            >
              <span className="flex items-center gap-2">
                <Palette className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                <span>{t.boardThemes[boardTheme]}</span>
              </span>
              <span className="flex items-center gap-0.5">
                <span
                  className="w-3 h-3 rounded-l-sm border border-black/10"
                  style={{ backgroundColor: BOARD_THEMES[boardTheme].lightSquare }}
                />
                <span
                  className="w-3 h-3 rounded-r-sm border border-black/10"
                  style={{ backgroundColor: BOARD_THEMES[boardTheme].darkSquare }}
                />
              </span>
            </button>

            {showPaletteMenu && (
              <div className="absolute bottom-full left-0 right-0 mb-2 p-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl z-40 space-y-1">
                <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  {t.controls.boardTheme}
                </div>
                {boardThemeList.map((id) => {
                  const pal = BOARD_THEMES[id];
                  const selected = boardTheme === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        onSelectBoardTheme(id);
                        setShowPaletteMenu(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                        selected
                          ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                          : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                      }`}
                    >
                      <span>{t.boardThemes[id]}</span>
                      <span className="flex items-center rounded overflow-hidden ring-1 ring-black/10 dark:ring-white/10">
                        <span
                          className="w-3.5 h-3.5"
                          style={{ backgroundColor: pal.lightSquare }}
                        />
                        <span
                          className="w-3.5 h-3.5"
                          style={{ backgroundColor: pal.darkSquare }}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={onToggleLanguage}
              title={t.controls.language}
              className="flex items-center justify-center h-9 rounded-lg text-xs font-semibold tracking-wide bg-zinc-100/80 dark:bg-zinc-800/60 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 transition"
            >
              {language.toUpperCase()}
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? t.controls.themeLight : t.controls.themeDark}
              className="flex items-center justify-center h-9 rounded-lg bg-zinc-100/80 dark:bg-zinc-800/60 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 transition"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              title={soundEnabled ? t.controls.soundOn : t.controls.soundOff}
              className={`flex items-center justify-center h-9 rounded-lg transition ${
                soundEnabled
                  ? 'bg-zinc-100/80 dark:bg-zinc-800/60 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200'
                  : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export const MobileBottomNav: React.FC<NavSharedProps> = ({
  activeTab,
  onSelectTab,
  t,
  onlineCount = 0,
  hasIncomingChallenge = false,
}) => {
  const navItems: { id: WorkspaceTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: t.nav.home, icon: <Home className="w-4 h-4" /> },
    { id: 'online', label: t.nav.online, icon: <Globe className="w-4 h-4" /> },
    { id: 'play', label: t.nav.play, icon: <Swords className="w-4 h-4" /> },
    { id: 'analysis', label: t.nav.analysis, icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'editor', label: t.nav.editor, icon: <SlidersHorizontal className="w-4 h-4" /> },
    { id: 'bots', label: t.nav.bots, icon: <Bot className="w-4 h-4" /> },
  ];

  return (
    <nav className="flex lg:hidden items-center justify-around border-t border-indigo-500/15 dark:border-white/[0.08] bg-white/95 dark:bg-[#0A0B0F]/95 backdrop-blur-md pb-safe shrink-0 z-30">
      {navItems.map((item) => {
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTab(item.id)}
            className={`relative flex-1 flex flex-col items-center justify-center py-2 gap-0.5 text-[10px] font-medium transition ${
              active
                ? 'text-[#5B4FE0] dark:text-[#CBB7FF] font-semibold'
                : 'text-zinc-500 dark:text-zinc-500'
            }`}
          >
            <div
              className={`relative px-2.5 py-0.5 rounded-full transition ${
                active ? 'bg-[#EFEDFC] dark:bg-[#CBB7FF]/15' : ''
              }`}
            >
              {item.icon}
              {item.id === 'online' && (onlineCount > 0 || hasIncomingChallenge) && (
                <span
                  className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full ${
                    hasIncomingChallenge ? 'bg-rose-500 animate-ping' : 'bg-emerald-500'
                  }`}
                />
              )}
            </div>
            <span className="truncate max-w-[54px]">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
