import React, { useState } from 'react';
import {
  BarChart3,
  Bot,
  Compass,
  Grid,
  Home,
  Moon,
  Palette,
  SlidersHorizontal,
  Sun,
  Swords,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BOARD_THEMES } from '../constants/boardThemes';
import { TranslationDict } from '../i18n/translations';
import { BoardThemeId, Language, ThemeMode, WorkspaceTab } from '../types/chess';

interface LeftSidebarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  language: Language;
  onToggleLanguage: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  boardTheme: BoardThemeId;
  onSelectBoardTheme: (id: BoardThemeId) => void;
  t: TranslationDict;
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
  t,
}) => {
  const [showPaletteMenu, setShowPaletteMenu] = useState(false);

  const navItems: { id: WorkspaceTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: t.nav.home, icon: <Home className="w-4 h-4" /> },
    { id: 'play', label: t.nav.play, icon: <Swords className="w-4 h-4" /> },
    { id: 'analysis', label: t.nav.analysis, icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'editor', label: t.nav.editor, icon: <SlidersHorizontal className="w-4 h-4" /> },
    { id: 'bots', label: t.nav.bots, icon: <Bot className="w-4 h-4" /> },
    { id: 'modes', label: t.nav.modes, icon: <Compass className="w-4 h-4" /> },
  ];

  const boardThemeList: BoardThemeId[] = ['slate', 'tournament', 'walnut', 'stone'];

  return (
    <aside className="w-full lg:w-[210px] shrink-0 border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-zinc-800/90 bg-white/90 dark:bg-zinc-900/80 backdrop-blur-md flex lg:flex-col justify-between px-3 py-2 lg:p-4 z-30">
      {/* Brand + Main Nav */}
      <div className="flex lg:flex-col items-center lg:items-stretch gap-2 lg:gap-6 w-full overflow-x-auto lg:overflow-visible">
        {/* Clickable Logo -> Home */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex items-center gap-2.5 px-1 text-left shrink-0 focus:outline-none group"
        >
          <div className="w-8 h-8 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 flex items-center justify-center font-bold text-sm tracking-tight shadow-sm group-hover:scale-105 transition-transform">
            C+
          </div>
          <div className="hidden sm:block">
            <div className="text-sm font-semibold tracking-tight leading-none">
              {t.appName}
            </div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 hidden lg:block leading-tight">
              {t.appTagline}
            </div>
          </div>
        </button>

        {/* Navigation Links */}
        <nav className="flex lg:flex-col items-center lg:items-stretch gap-1 ml-auto lg:ml-0">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center gap-2 px-2.5 lg:px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all shrink-0 ${
                  isActive
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/70'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Preferences Area (Desktop) */}
      <div className="hidden lg:flex flex-col gap-2 pt-4 border-t border-zinc-200 dark:border-zinc-800/80 relative">
        {/* Board Theme Picker */}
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

        {/* Compact Switch Row: Language | Theme | Sound */}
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
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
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
            {soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Compact Toggles */}
      <div className="flex lg:hidden items-center gap-0.5 ml-1 shrink-0">
        <button
          type="button"
          onClick={() => {
            const idx = boardThemeList.indexOf(boardTheme);
            onSelectBoardTheme(boardThemeList[(idx + 1) % boardThemeList.length]);
          }}
          title={t.controls.boardTheme}
          className="p-1.5 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <Grid className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onToggleLanguage}
          className="px-1.5 py-1 rounded-lg text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          {language.toUpperCase()}
        </button>
        <button
          type="button"
          onClick={onToggleTheme}
          className="p-1.5 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={onToggleSound}
          className="p-1.5 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
};
