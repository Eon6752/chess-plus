import React from 'react';
import {
  BarChart3,
  Bot,
  Coins,
  Compass,
  Globe,
  Home,
  Palette,
  SlidersHorizontal,
  Swords,
  User,
} from 'lucide-react';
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
  t,
  onlineCount = 0,
  hasIncomingChallenge = false,
  username = null,
  avatarId = null,
  chessiks = null,
}) => {
  const navItems: { id: WorkspaceTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: t.nav.home, icon: <Home className="w-4 h-4" /> },
    { id: 'play', label: t.nav.play, icon: <Swords className="w-4 h-4" /> },
    { id: 'online', label: t.nav.online, icon: <Globe className="w-4 h-4" /> },
    { id: 'analysis', label: t.nav.analysis, icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'bots', label: t.nav.bots, icon: <Bot className="w-4 h-4" /> },
    { id: 'modes', label: t.nav.modes, icon: <Compass className="w-4 h-4" /> },
    { id: 'editor', label: t.nav.editor, icon: <SlidersHorizontal className="w-4 h-4" /> },
    { id: 'personalize', label: t.nav.personalize, icon: <Palette className="w-4 h-4" /> },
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
          <div className="w-7 h-7 rounded-full bg-[#5B4FE0] dark:bg-[#CBB7FF] text-white dark:text-[#0B0A10] flex items-center justify-center font-display font-bold text-[10px] tracking-tight">
            C+
          </div>
          <span className="font-display text-xs font-bold tracking-tight">
            {t.appName}
          </span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSelectTab('modes')}
            aria-label={t.nav.modes}
            className={`w-8 h-8 flex items-center justify-center rounded-lg transition ${
              activeTab === 'modes'
                ? 'bg-[#5B4FE0] text-white dark:bg-[#CBB7FF] dark:text-[#07070A]'
                : 'bg-zinc-100 dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-200'
            }`}
          >
            <Compass className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('personalize')}
            aria-label={t.nav.personalize}
            className={`w-8 h-8 flex items-center justify-center rounded-lg transition ${
              activeTab === 'personalize'
                ? 'bg-[#5B4FE0] text-white dark:bg-[#CBB7FF] dark:text-[#07070A]'
                : 'bg-zinc-100 dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-200'
            }`}
          >
            <Palette className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('online')}
            className="flex items-center gap-1.5 px-2 h-8 rounded-lg bg-zinc-100 dark:bg-white/[0.06] text-xs font-semibold text-zinc-700 dark:text-zinc-200 max-w-[155px]"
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
        </div>
      </header>

      {/* ================= DESKTOP LEFT SIDEBAR (lg+) ================= */}
      <aside className="hidden lg:flex lg:w-[216px] shrink-0 border-r border-indigo-500/15 dark:border-white/[0.08] bg-white/95 dark:bg-[#0A0B0F]/95 backdrop-blur-md flex-col justify-between p-4 z-30">
        <div className="flex flex-col items-stretch gap-5 w-full">
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="flex items-center gap-2.5 px-2 py-1 text-left focus:outline-none group"
          >
            <div className="w-8 h-8 rounded-full bg-[#5B4FE0] dark:bg-[#CBB7FF] text-white dark:text-[#0B0A10] flex items-center justify-center font-display font-bold text-xs tracking-tight group-hover:scale-105 transition-transform">
              C+
            </div>
            <span className="font-display text-sm font-bold tracking-tight">
              {t.appName}
            </span>
          </button>

          <nav className="flex flex-col items-stretch gap-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#5B4FE0] text-white dark:bg-[#CBB7FF]/15 dark:text-[#CBB7FF] dark:border dark:border-[#CBB7FF]/25'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-[#EFEDFC] dark:hover:bg-white/[0.05] hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>

                  {item.id === 'online' && hasIncomingChallenge && (
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping shrink-0" />
                  )}
                  {item.id === 'online' && !hasIncomingChallenge && onlineCount > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold shrink-0 ${
                        isActive
                          ? 'bg-white/20 text-white dark:bg-[#CBB7FF]/25 dark:text-[#CBB7FF]'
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

        <div className="pt-3 border-t border-indigo-500/10 dark:border-white/[0.08]">
          {username ? (
            <button
              type="button"
              onClick={() => onSelectTab('online')}
              className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold bg-zinc-100/90 dark:bg-white/[0.05] hover:bg-zinc-200/70 dark:hover:bg-white/[0.09] text-zinc-800 dark:text-zinc-100 transition"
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
          ) : (
            <button
              type="button"
              onClick={() => onSelectTab('online')}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold bg-[#EFEDFC] text-[#5B4FE0] hover:bg-[#5B4FE0] hover:text-white dark:bg-white/[0.06] dark:text-[#CBB7FF] dark:hover:bg-[#CBB7FF]/20 transition"
            >
              <User className="w-3.5 h-3.5" />
              <span>{t.chessiks.openAccountBtn}</span>
            </button>
          )}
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
    { id: 'play', label: t.nav.play, icon: <Swords className="w-4 h-4" /> },
    { id: 'online', label: t.nav.online, icon: <Globe className="w-4 h-4" /> },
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
            <div className="relative">
              {item.icon}
              {item.id === 'online' && hasIncomingChallenge && (
                <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              )}
              {item.id === 'online' && !hasIncomingChallenge && onlineCount > 0 && (
                <span className="absolute -top-1 -right-2 px-1 rounded-full text-[8px] font-bold bg-emerald-500 text-white">
                  {onlineCount}
                </span>
              )}
            </div>
            <span className="truncate max-w-full px-0.5">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
