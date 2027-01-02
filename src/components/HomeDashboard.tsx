import React, { useMemo } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Bot,
  Globe,
  GraduationCap,
  HelpCircle,
  SlidersHorizontal,
  Swords,
} from 'lucide-react';
import { BOARD_THEMES } from '../constants/boardThemes';
import { BOT_PROFILES, GAME_MODES } from '../constants/catalog';
import { TranslationDict } from '../i18n/translations';
import { BoardThemeId, GameModeId, Language, WorkspaceTab } from '../types/chess';
import { FILES, parseFenToEditor, RANKS } from '../utils/fenEditor';
import { PieceSvg } from './ChessPieces';

interface HomeDashboardProps {
  language: Language;
  boardTheme: BoardThemeId;
  t: TranslationDict;
  selectedBotId: string;
  onNavigate: (tab: WorkspaceTab) => void;
  onQuickPlayWithBot: (botId: string) => void;
  onQuickPlayMode: (modeId: GameModeId) => void;
  onShowModeRules: (modeId: GameModeId) => void;
  onQuickLoadFen: (fen: string, targetTab: 'play' | 'analysis') => boolean;
}

const PREVIEW_FEN =
  'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQ1RK1 b kq - 0 5';

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  language,
  boardTheme,
  t,
  selectedBotId,
  onNavigate,
  onQuickPlayWithBot,
  onQuickPlayMode,
  onShowModeRules,
}) => {
  const palette = BOARD_THEMES[boardTheme];
  const previewPieces = useMemo(
    () => parseFenToEditor(PREVIEW_FEN)?.pieces ?? {},
    []
  );

  return (
    <main className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
      <div className="max-w-5xl mx-auto space-y-6 pb-8">
        {/* ================= CHESS.COM-STYLE MAIN PLAY HERO ================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Clean Interactive Board Preview */}
          <div className="lg:col-span-6 flex justify-center motion-enter stagger-1">
            <button
              type="button"
              onClick={() => onNavigate('play')}
              className="group relative w-full max-w-[380px] aspect-square rounded-2xl overflow-hidden grid grid-cols-8 grid-rows-8 shadow-2xl ring-1 ring-black/10 dark:ring-white/12 tactile-press hover:scale-[1.012]"
            >
              {RANKS.map((rank, rIdx) =>
                FILES.map((file, fIdx) => {
                  const sq = `${file}${rank}`;
                  const isLight = (rIdx + fIdx) % 2 === 0;
                  const piece = previewPieces[sq];
                  const isHighlight = sq === 'c4' || sq === 'f1';
                  return (
                    <div
                      key={sq}
                      className="relative flex items-center justify-center"
                      style={{
                        backgroundColor: isLight
                          ? palette.lightSquare
                          : palette.darkSquare,
                      }}
                    >
                      {isHighlight && (
                        <div
                          className="absolute inset-0"
                          style={{
                            backgroundColor: isLight
                              ? palette.lastMoveLight
                              : palette.lastMoveDark,
                          }}
                        />
                      )}
                      {piece && (
                        <PieceSvg
                          piece={piece}
                          className="relative z-10 w-[86%] h-[86%]"
                        />
                      )}
                    </div>
                  );
                })
              )}
            </button>
          </div>

          {/* Right: Direct Action Stack */}
          <div className="lg:col-span-6 space-y-4 motion-enter stagger-2">
            <div className="space-y-1.5">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight leading-[1.15]">
                {language === 'ru' ? 'Играйте в шахматы' : 'Play Chess'}
              </h1>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-[54ch] leading-relaxed">
                {language === 'ru'
                  ? 'Онлайн с друзьями, против ботов Stockfish 18, с тренером Evil Levy, 1 150 задач и 19 дебютов.'
                  : 'Play online with friends, challenge Stockfish 18 bots, train with Evil Levy, 1,150 puzzles, and 19 openings.'}
              </p>
            </div>

            <div className="space-y-2.5">
              {/* Primary CTA: Play Online */}
              <button
                type="button"
                onClick={() => onNavigate('online')}
                className="group btn-editorial-primary w-full flex items-center justify-between gap-3 px-5 py-3.5 rounded-2xl"
              >
                <span className="flex items-center gap-3 text-left">
                  <Globe className="w-5 h-5 shrink-0" />
                  <span>
                    <span className="block text-sm sm:text-base font-bold leading-tight">
                      {t.home.cards.onlineTitle}
                    </span>
                    <span className="block text-xs opacity-80 mt-0.5">
                      {language === 'ru'
                        ? 'Вызвать игрока в сети или по ссылке'
                        : 'Challenge online players or share a link'}
                    </span>
                  </span>
                </span>
                <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>

              {/* Secondary CTA: Play vs Bots / Evil Levy Coach */}
              <button
                type="button"
                onClick={() => onNavigate('bots')}
                className="group studio-card tactile-press w-full flex items-center justify-between gap-3 px-5 py-3.5 rounded-2xl hover:border-[#5B4FE0]/50 dark:hover:border-[#CBB7FF]/40"
              >
                <span className="flex items-center gap-3 text-left">
                  <Swords className="w-5 h-5 text-[#5B4FE0] dark:text-[#CBB7FF] shrink-0" />
                  <span>
                    <span className="block text-sm sm:text-base font-semibold leading-tight">
                      {t.home.playBotsBtn}
                    </span>
                    <span className="block text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {language === 'ru'
                        ? 'Боты 700–3100 ELO, тренер Evil Levy и игра вдвоём'
                        : 'Bots 700–3100 ELO, Evil Levy coach & Pass-and-Play'}
                    </span>
                  </span>
                </span>
                <ArrowRight className="w-4 h-4 text-zinc-400 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>

              {/* Compact Row: Puzzles/Lessons + Opening DB + Analysis + Editor */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 motion-enter stagger-3">
                <button
                  type="button"
                  onClick={() => onNavigate('learn')}
                  className="studio-card tactile-press flex items-center gap-2 px-3 py-3 rounded-2xl hover:border-[#5B4FE0]/50 dark:hover:border-[#CBB7FF]/40 text-left"
                >
                  <GraduationCap className="w-4 h-4 text-[#5B4FE0] dark:text-[#CBB7FF] shrink-0" />
                  <span className="text-xs font-semibold truncate">
                    {language === 'ru' ? 'Уроки и пазлы' : 'Learn'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('openings')}
                  className="studio-card tactile-press flex items-center gap-2 px-3 py-3 rounded-2xl hover:border-[#5B4FE0]/50 dark:hover:border-[#CBB7FF]/40 text-left"
                >
                  <BookOpen className="w-4 h-4 text-[#5B4FE0] dark:text-[#CBB7FF] shrink-0" />
                  <span className="text-xs font-semibold truncate">
                    {language === 'ru' ? 'Дебюты' : 'Openings'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('analysis')}
                  className="studio-card tactile-press flex items-center gap-2 px-3 py-3 rounded-2xl hover:border-[#5B4FE0]/50 dark:hover:border-[#CBB7FF]/40 text-left"
                >
                  <BarChart3 className="w-4 h-4 text-[#5B4FE0] dark:text-[#CBB7FF] shrink-0" />
                  <span className="text-xs font-semibold truncate">
                    {t.nav.analysis}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('editor')}
                  className="studio-card tactile-press flex items-center gap-2 px-3 py-3 rounded-2xl hover:border-[#5B4FE0]/50 dark:hover:border-[#CBB7FF]/40 text-left"
                >
                  <SlidersHorizontal className="w-4 h-4 text-[#5B4FE0] dark:text-[#CBB7FF] shrink-0" />
                  <span className="text-xs font-semibold truncate">
                    {t.nav.editor}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ================= MODES & BOTS QUICK PICKERS ================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 motion-enter stagger-4">
          {/* Game Modes */}
          <div className="studio-card lg:col-span-5 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">{t.modesView.title}</h2>
              <button
                type="button"
                onClick={() => onNavigate('modes')}
                className="text-xs font-medium text-[#5B4FE0] dark:text-[#CBB7FF] hover:underline"
              >
                {t.home.botsSectionAll}
              </button>
            </div>

            <div className="space-y-2">
              {GAME_MODES.filter((m) => m.id !== 'standard').map((mode) => (
                <div
                  key={mode.id}
                  className="flex items-center justify-between gap-2 pl-3.5 pr-2 py-2 rounded-xl bg-white/85 dark:bg-black/30 border border-indigo-500/10 dark:border-white/[0.07]"
                >
                  <button
                    type="button"
                    onClick={() => onQuickPlayMode(mode.id)}
                    className="flex-1 flex items-center gap-2 min-w-0 text-left"
                  >
                    <span className="text-xs sm:text-sm font-semibold truncate">
                      {mode.name[language]}
                    </span>
                    {mode.badge && (
                      <span className="px-1.5 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase bg-[#5B4FE0]/15 text-[#5B4FE0] dark:bg-[#DE8B5C]/20 dark:text-[#DE8B5C] shrink-0">
                        {mode.badge[language]}
                      </span>
                    )}
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onShowModeRules(mode.id)}
                      title={t.modesView.rulesHintTooltip}
                      className="w-7 h-7 rounded-full bg-[#EFEDFC] text-[#5B4FE0] hover:bg-[#5B4FE0] hover:text-white dark:bg-white/[0.07] dark:text-zinc-300 dark:hover:bg-[#CBB7FF]/20 dark:hover:text-[#CBB7FF] flex items-center justify-center transition"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickPlayMode(mode.id)}
                      className="w-7 h-7 rounded-full bg-[#D2F66A] dark:bg-[#CBB7FF]/15 text-[#111218] dark:text-[#CBB7FF] flex items-center justify-center transition"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bots Quick List */}
          <div className="studio-card lg:col-span-7 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <Bot className="w-4 h-4 text-[#5B4FE0] dark:text-[#CBB7FF]" />
                <span>{t.home.botsSectionTitle}</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('bots')}
                className="text-xs font-medium text-[#5B4FE0] dark:text-[#CBB7FF] hover:underline"
              >
                {t.home.botsSectionAll}
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2">
              {BOT_PROFILES.filter((b) => b.styleTag !== 'human').map((bot) => {
                const shortLabel = bot.name[language].split('•')[0].trim();
                const isSelected = bot.id === selectedBotId;
                return (
                  <button
                    key={bot.id}
                    type="button"
                    onClick={() => onQuickPlayWithBot(bot.id)}
                    title={`${bot.name[language]} (${bot.elo})`}
                    className={`aspect-square rounded-2xl border p-2 flex flex-col items-center justify-center gap-1.5 transition ${
                      isSelected
                        ? 'border-[#5B4FE0]/60 dark:border-[#CBB7FF]/50 bg-[#EFEDFC]/70 dark:bg-white/[0.06]'
                        : 'border-indigo-500/10 dark:border-white/[0.08] bg-white/85 dark:bg-black/30 hover:border-[#5B4FE0]/40 dark:hover:border-white/[0.2]'
                    }`}
                  >
                    {bot.avatarImage ? (
                      <img
                        src={bot.avatarImage}
                        alt={bot.name[language]}
                        className="w-11 h-11 rounded-xl object-cover ring-1 ring-black/10 dark:ring-white/15"
                      />
                    ) : (
                      <span
                        className={`w-9 h-9 rounded-xl ring-1 flex items-center justify-center font-mono font-bold text-xs ${bot.accentClass}`}
                      >
                        {bot.avatarText}
                      </span>
                    )}
                    <span className="text-[10px] font-semibold truncate max-w-full">
                      {shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};
