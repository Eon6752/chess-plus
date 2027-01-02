import React, { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Bot,
  ChevronRight,
  Coins,
  Globe,
  GraduationCap,
  Home,
  Palette,
  SlidersHorizontal,
  Swords,
  User,
  Users,
} from 'lucide-react';
import { TranslationDict } from '../i18n/translations';
import { AvatarId, BoardThemeId, Language, ThemeMode, WorkspaceTab } from '../types/chess';
import { UserAvatar } from './UserAvatar';

interface NavSharedProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  language?: Language;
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
  onOpenConstructorMode?: (mode: 'bot' | 'friend' | 'coach') => void;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  activeTab,
  onSelectTab,
  language,
  t,
  onlineCount = 0,
  hasIncomingChallenge = false,
  username = null,
  avatarId = null,
  chessiks = null,
  onOpenConstructorMode,
}) => {
  const [playMenuOpen, setPlayMenuOpen] = useState(false);
  const flyoutRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!playMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (flyoutRef.current && !flyoutRef.current.contains(e.target as Node)) {
        setPlayMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [playMenuOpen]);

  const isPlayGroupActive =
    activeTab === 'play' ||
    activeTab === 'bots' ||
    activeTab === 'modes' ||
    activeTab === 'online' ||
    activeTab === 'analysis' ||
    activeTab === 'openings' ||
    activeTab === 'learn' ||
    activeTab === 'editor';

  const playSubItems: {
    key: string;
    id: WorkspaceTab;
    constructorMode?: 'bot' | 'friend' | 'coach';
    label: string;
    desc: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      key: 'bot',
      id: 'bots',
      constructorMode: 'bot',
      label: language === 'ru' ? 'С ботом' : 'Play Bots',
      desc: language === 'ru' ? 'Выбор бота, режима и цвета' : 'Pick bot, mode & color',
      icon: <Bot className="w-4 h-4" />,
    },
    {
      key: 'coach',
      id: 'bots',
      constructorMode: 'coach',
      label: language === 'ru' ? 'С тренером (Evil Levy)' : 'Play Coach (Evil Levy)',
      desc: language === 'ru' ? 'Выбор ELO + разбор каждого хода' : 'Pick ELO + live move feedback',
      icon: <GraduationCap className="w-4 h-4" />,
    },
    {
      key: 'friend',
      id: 'bots',
      constructorMode: 'friend',
      label: language === 'ru' ? 'С другом (2 игрока)' : 'Play a Friend (2P)',
      desc: language === 'ru' ? 'На одном экране + автоповорот' : 'Pass & Play + auto-flip',
      icon: <Users className="w-4 h-4" />,
    },
    {
      key: 'online',
      id: 'online',
      label: t.nav.online,
      desc: language === 'ru' ? 'Игроки в сети и ссылки' : 'Online players & links',
      icon: <Globe className="w-4 h-4" />,
      badge: onlineCount > 0 ? onlineCount : undefined,
    },
    {
      key: 'analysis',
      id: 'analysis',
      label: t.nav.analysis,
      desc: language === 'ru' ? 'Теория и лучшие ходы' : 'Theory & best lines',
      icon: <BarChart3 className="w-4 h-4" />,
    },
    {
      key: 'openings',
      id: 'openings',
      label: language === 'ru' ? 'База и дебюты' : 'Opening Explorer',
      desc: language === 'ru' ? 'База партий и тренажёр веток' : 'Database & branch trainer',
      icon: <BookOpen className="w-4 h-4" />,
    },
    {
      key: 'learn',
      id: 'learn',
      label: language === 'ru' ? 'Уроки и пазлы' : 'Lessons & Puzzles',
      desc: language === 'ru' ? 'Книги, тактика и эндшпиль' : 'Books, tactics & endgames',
      icon: <GraduationCap className="w-4 h-4" />,
    },
    {
      key: 'editor',
      id: 'editor',
      label: t.nav.editor,
      desc: language === 'ru' ? 'Своя расстановка фигур' : 'Custom board setup',
      icon: <SlidersHorizontal className="w-4 h-4" />,
    },
  ];

  const handleSubSelect = (tab: WorkspaceTab, mode?: 'bot' | 'friend' | 'coach') => {
    if (mode && onOpenConstructorMode) {
      onOpenConstructorMode(mode);
    } else {
      onSelectTab(tab);
    }
    setPlayMenuOpen(false);
  };

  return (
    <>
      {/* ================= MOBILE TOP APP HEADER (< lg) ================= */}
      <header className="flex lg:hidden items-center justify-between px-3 h-12 shrink-0 border-b border-indigo-500/15 dark:border-white/[0.08] bg-white/95 dark:bg-[#0A0B0F]/95 backdrop-blur-md pt-safe z-30 relative">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex items-center gap-2 focus:outline-none"
        >
          <img
            src="./icons/logo.jpg"
            alt={t.appName}
            className="w-7 h-7 rounded-lg object-cover ring-1 ring-black/15 dark:ring-white/15 shrink-0"
          />
          <span className="font-display text-xs font-bold tracking-tight">
            {t.appName}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('online')}
          className="flex items-center gap-1.5 px-2.5 h-8 rounded-lg bg-zinc-100 dark:bg-white/[0.06] text-xs font-semibold text-zinc-700 dark:text-zinc-200 max-w-[175px]"
        >
          {username ? (
            <UserAvatar avatarId={avatarId} username={username} size="xs" />
          ) : (
            <User className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          )}
          <span className="truncate">{username || t.chessiks.openAccountBtn}</span>
          {chessiks !== null && (
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#D2F66A] text-[#111218] dark:bg-[#DE8B5C]/25 dark:text-[#F4B084] shrink-0">
              <Coins className="w-2.5 h-2.5" />
              {chessiks}
            </span>
          )}
        </button>
      </header>

      {/* ================= DESKTOP LEFT SIDEBAR (lg+) ================= */}
      <aside className="hidden lg:flex lg:w-[208px] shrink-0 border-r border-indigo-500/15 dark:border-white/[0.08] bg-white/95 dark:bg-[#0A0B0F]/95 backdrop-blur-md flex-col justify-between p-4 z-40 relative">
        <div className="flex flex-col items-stretch gap-6 w-full">
          <button
            type="button"
            onClick={() => {
              onSelectTab('home');
              setPlayMenuOpen(false);
            }}
            className="flex items-center gap-2.5 px-2 py-1 text-left focus:outline-none group"
          >
            <img
              src="./icons/logo.jpg"
              alt={t.appName}
              className="w-8 h-8 rounded-xl object-cover ring-1 ring-black/15 dark:ring-white/15 group-hover:scale-105 transition-transform shrink-0"
            />
            <span className="font-display text-sm font-bold tracking-tight">
              {t.appName}
            </span>
          </button>

          <nav className="flex flex-col items-stretch gap-1.5">
            {/* 1. Home */}
            <button
              type="button"
              onClick={() => {
                onSelectTab('home');
                setPlayMenuOpen(false);
              }}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                activeTab === 'home'
                  ? 'bg-[#5B4FE0] text-white dark:bg-[#CBB7FF]/15 dark:text-[#CBB7FF] dark:border dark:border-[#CBB7FF]/25'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-[#EFEDFC] dark:hover:bg-white/[0.05] hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <Home className="w-4 h-4 shrink-0" />
              <span>{t.nav.home}</span>
            </button>

            {/* 2. Play (Expandable Chess.com-style Flyout Submenu) */}
            <div
              ref={flyoutRef}
              className="relative"
              onMouseEnter={() => setPlayMenuOpen(true)}
              onMouseLeave={() => setPlayMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => setPlayMenuOpen((v) => !v)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  isPlayGroupActive || playMenuOpen
                    ? 'bg-[#5B4FE0] text-white dark:bg-[#CBB7FF]/15 dark:text-[#CBB7FF] dark:border dark:border-[#CBB7FF]/25'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-[#EFEDFC] dark:hover:bg-white/[0.05] hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Swords className="w-4 h-4 shrink-0" />
                  <span>{t.nav.play}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  {hasIncomingChallenge && (
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                  )}
                  <ChevronRight
                    className={`w-3.5 h-3.5 transition-transform ${
                      playMenuOpen ? 'translate-x-0.5' : 'opacity-70'
                    }`}
                  />
                </span>
              </button>

              {/* Floating Flyout Drawer (Origin-Linked Glass Surface) */}
              {playMenuOpen && (
                <div className="absolute left-full top-0 pl-2 z-50">
                  <div className="flyout-enter glass-surface w-64 rounded-2xl p-2 space-y-1">
                    {playSubItems.map((sub) => {
                      const subActive =
                        activeTab === sub.id && !sub.constructorMode;
                      return (
                        <button
                          key={sub.key}
                          type="button"
                          onClick={() => handleSubSelect(sub.id, sub.constructorMode)}
                          className={`tactile-press w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-left transition ${
                            subActive
                              ? 'bg-[#EFEDFC] text-[#5B4FE0] dark:bg-[#CBB7FF]/15 dark:text-[#CBB7FF]'
                              : 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.06]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-white/[0.06] flex items-center justify-center shrink-0">
                              {sub.icon}
                            </span>
                            <span className="min-w-0">
                              <span className="block text-xs font-semibold truncate">
                                {sub.label}
                              </span>
                              <span className="block text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                                {sub.desc}
                              </span>
                            </span>
                          </span>
                          {sub.badge !== undefined && (
                            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0">
                              {sub.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 3. Appearance / Personalization */}
            <button
              type="button"
              onClick={() => {
                onSelectTab('personalize');
                setPlayMenuOpen(false);
              }}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                activeTab === 'personalize'
                  ? 'bg-[#5B4FE0] text-white dark:bg-[#CBB7FF]/15 dark:text-[#CBB7FF] dark:border dark:border-[#CBB7FF]/25'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-[#EFEDFC] dark:hover:bg-white/[0.05] hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <Palette className="w-4 h-4 shrink-0" />
              <span>{t.nav.personalize}</span>
            </button>
          </nav>
        </div>

        {/* Account Footer */}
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
  language,
  onlineCount = 0,
  hasIncomingChallenge = false,
}) => {
  const navItems: { id: WorkspaceTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: t.nav.home, icon: <Home className="w-4 h-4" /> },
    { id: 'bots', label: t.nav.play, icon: <Swords className="w-4 h-4" /> },
    {
      id: 'learn',
      label: language === 'ru' ? 'Пазлы' : 'Puzzles',
      icon: <GraduationCap className="w-4 h-4" />,
    },
    {
      id: 'openings',
      label: language === 'ru' ? 'Дебюты' : 'Openings',
      icon: <BookOpen className="w-4 h-4" />,
    },
    { id: 'personalize', label: t.nav.personalize, icon: <Palette className="w-4 h-4" /> },
  ];

  return (
    <nav className="flex lg:hidden items-center justify-around border-t border-indigo-500/15 dark:border-white/[0.08] bg-white/92 dark:bg-[#0A0B0F]/92 backdrop-blur-xl pb-safe shrink-0 z-30">
      {navItems.map((item) => {
        const active =
          activeTab === item.id ||
          (item.id === 'bots' && (activeTab === 'play' || activeTab === 'modes' || activeTab === 'analysis' || activeTab === 'editor'));
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTab(item.id)}
            className={`tactile-press relative flex-1 min-h-[52px] flex flex-col items-center justify-center py-1.5 gap-0.5 text-[10px] font-medium transition ${
              active
                ? 'text-[#5B4FE0] dark:text-[#CBB7FF] font-semibold'
                : 'text-zinc-500 dark:text-zinc-500'
            }`}
          >
            {active && (
              <span className="absolute top-0 left-1/2 -translate-x-1/2 w-7 h-0.5 rounded-full bg-[#5B4FE0] dark:bg-[#CBB7FF]" />
            )}
            <div className="relative">
              {item.icon}
              {item.id === 'home' && hasIncomingChallenge && (
                <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              )}
              {item.id === 'home' && !hasIncomingChallenge && onlineCount > 0 && (
                <span className="absolute -top-1 -right-2 px-1 rounded-full text-[8px] font-mono font-bold bg-emerald-500 text-white">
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
