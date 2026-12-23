import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Bot,
  Compass,
  EyeOff,
  Flame,
  Globe,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Swords,
} from 'lucide-react';
import { BOARD_THEMES } from '../constants/boardThemes';
import { BOT_PROFILES, GAME_MODES } from '../constants/catalog';
import { TranslationDict } from '../i18n/translations';
import { BoardThemeId, GameModeId, Language, WorkspaceTab } from '../types/chess';
import { FILES, isPlayableStandardFen, parseFenToEditor, RANKS } from '../utils/fenEditor';
import { PieceSvg } from './ChessPieces';

interface HomeDashboardProps {
  language: Language;
  boardTheme: BoardThemeId;
  t: TranslationDict;
  selectedBotId: string;
  onNavigate: (tab: WorkspaceTab) => void;
  onQuickPlayWithBot: (botId: string) => void;
  onQuickPlayMode: (modeId: GameModeId) => void;
  onQuickLoadFen: (fen: string, targetTab: 'play' | 'analysis') => boolean;
}

const HERO_PREVIEW_FEN =
  'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQ1RK1 b kq - 0 5';

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  language,
  boardTheme,
  t,
  selectedBotId,
  onNavigate,
  onQuickPlayWithBot,
  onQuickPlayMode,
  onQuickLoadFen,
}) => {
  const palette = BOARD_THEMES[boardTheme];
  const previewPieces = useMemo(
    () => parseFenToEditor(HERO_PREVIEW_FEN)?.pieces || {},
    []
  );

  const [quickFen, setQuickFen] = useState('');
  const [quickFenError, setQuickFenError] = useState(false);

  const handleFenLaunch = (target: 'play' | 'analysis') => {
    const trimmed = quickFen.trim();
    if (!trimmed || !isPlayableStandardFen(trimmed)) {
      setQuickFenError(true);
      return;
    }
    const ok = onQuickLoadFen(trimmed, target);
    if (!ok) setQuickFenError(true);
  };

  return (
    <div className="flex-1 h-full overflow-y-auto px-3.5 py-4 sm:px-8 sm:py-8">
      <div className="max-w-5xl mx-auto space-y-4 sm:space-y-6 pb-4">
        {/* ================= HERO BANNER ================= */}
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/90 p-4 sm:p-7 shadow-sm flex flex-col md:flex-row items-center gap-4 sm:gap-8">
          {/* Interactive Decorative Mini-Board (compact on mobile, larger on desktop) */}
          <button
            type="button"
            onClick={() => onNavigate('play')}
            className="group relative w-36 sm:w-56 md:w-60 aspect-square shrink-0 rounded-xl overflow-hidden shadow-lg ring-1 ring-zinc-300 dark:ring-zinc-800 transition-transform duration-200 hover:scale-[1.015] focus:outline-none"
            title={t.home.quickStartBtn}
          >
            <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
              {RANKS.map((rank, rIdx) =>
                FILES.map((file, cIdx) => {
                  const sq = `${file}${rank}`;
                  const isLight = (rIdx + cIdx) % 2 === 0;
                  const piece = previewPieces[sq];
                  const isHighlight = sq === 'c4' || sq === 'f7';
                  return (
                    <div
                      key={sq}
                      style={{
                        backgroundColor: isLight
                          ? palette.lightSquare
                          : palette.darkSquare,
                      }}
                      className="relative flex items-center justify-center"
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
                        <div className="w-[84%] h-[84%] drop-shadow-[0_1px_1px_rgba(0,0,0,0.22)]">
                          <PieceSvg piece={piece} />
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <svg
              viewBox="0 0 800 800"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              <defs>
                <marker
                  id="hero-arrow"
                  markerWidth="4"
                  markerHeight="4"
                  refX="2.4"
                  refY="2"
                  orient="auto"
                >
                  <polygon points="0 0, 4 2, 0 4" fill="rgba(16, 185, 129, 0.88)" />
                </marker>
              </defs>
              <line
                x1="250"
                y1="450"
                x2="525"
                y2="175"
                stroke="rgba(16, 185, 129, 0.88)"
                strokeWidth="20"
                strokeLinecap="round"
                markerEnd="url(#hero-arrow)"
              />
            </svg>

            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition flex items-end justify-end p-2">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-zinc-900/90 text-white backdrop-blur-sm shadow">
                +0.4 ★
              </span>
            </div>
          </button>

          {/* Hero Copy & Primary Buttons */}
          <div className="flex-1 text-center md:text-left space-y-3 sm:space-y-4">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] sm:text-xs font-medium bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>{t.home.badge}</span>
            </div>

            <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 leading-snug sm:leading-tight">
              {t.home.heroTitle}
            </h1>

            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-xl leading-relaxed">
              {t.home.heroSubtitle}
            </p>

            <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center justify-center md:justify-start gap-2 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('online')}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-500 transition shadow-sm"
              >
                <Globe className="w-4 h-4" />
                <span>{t.home.quickStartBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('play')}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white transition shadow-sm"
              >
                <Swords className="w-4 h-4" />
                <span>{t.home.playBotsBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('editor')}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/70 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 transition"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>{t.home.openEditorBtn}</span>
              </button>
            </div>
          </div>
        </div>

        {/* ================= 4 MAIN FEATURE TILES (2x2 Grid on Mobile!) ================= */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
          <button
            type="button"
            onClick={() => onNavigate('online')}
            className="group text-left rounded-2xl border border-emerald-500/30 bg-white dark:bg-zinc-900/80 active:scale-[0.99] hover:border-emerald-500 p-3.5 sm:p-4 transition flex flex-col justify-between gap-3 shadow-sm"
          >
            <div className="space-y-2">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Globe className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <h2 className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {t.home.cards.onlineTitle}
              </h2>
              <p className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 leading-snug sm:leading-relaxed line-clamp-3">
                {t.home.cards.onlineDesc}
              </p>
            </div>
            <div className="flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <span>{t.home.cards.onlineAction}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('play')}
            className="group text-left rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/80 active:scale-[0.99] hover:border-zinc-400 dark:hover:border-zinc-700 p-3.5 sm:p-4 transition flex flex-col justify-between gap-3 shadow-sm"
          >
            <div className="space-y-2">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Swords className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <h2 className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {t.home.cards.playTitle}
              </h2>
              <p className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 leading-snug sm:leading-relaxed line-clamp-3">
                {t.home.cards.playDesc}
              </p>
            </div>
            <div className="flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              <span>{t.home.cards.playAction}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('analysis')}
            className="group text-left rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/80 active:scale-[0.99] hover:border-zinc-400 dark:hover:border-zinc-700 p-3.5 sm:p-4 transition flex flex-col justify-between gap-3 shadow-sm"
          >
            <div className="space-y-2">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
                <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <h2 className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {t.home.cards.analysisTitle}
              </h2>
              <p className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 leading-snug sm:leading-relaxed line-clamp-3">
                {t.home.cards.analysisDesc}
              </p>
            </div>
            <div className="flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-cyan-600 dark:text-cyan-400">
              <span>{t.home.cards.analysisAction}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('editor')}
            className="group text-left rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/80 active:scale-[0.99] hover:border-zinc-400 dark:hover:border-zinc-700 p-3.5 sm:p-4 transition flex flex-col justify-between gap-3 shadow-sm"
          >
            <div className="space-y-2">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <SlidersHorizontal className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <h2 className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {t.home.cards.editorTitle}
              </h2>
              <p className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 leading-snug sm:leading-relaxed line-clamp-3">
                {t.home.cards.editorDesc}
              </p>
            </div>
            <div className="flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-amber-600 dark:text-amber-400">
              <span>{t.home.cards.editorAction}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>
        </div>

        {/* ================= CUSTOM GAME MODES SHOWCASE (Fog of War, KOTH, 3-Check, 960) ================= */}
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/80 p-4 sm:p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-rose-500" />
              <h3 className="text-xs sm:text-sm font-semibold">
                {t.modesView.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('modes')}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              {t.nav.modes} →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {GAME_MODES.filter((m) => m.id !== 'standard').map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => onQuickPlayMode(mode.id)}
                className="text-left rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 hover:border-zinc-400 dark:hover:border-zinc-700 p-3 transition flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-900 dark:text-zinc-100">
                      {mode.id === 'fog-of-war' && <EyeOff className="w-3.5 h-3.5 text-rose-500" />}
                      {mode.id === 'king-of-the-hill' && <Sparkles className="w-3.5 h-3.5 text-amber-500" />}
                      {mode.id === 'three-check' && <Flame className="w-3.5 h-3.5 text-orange-500" />}
                      {mode.id === 'chess960' && <Shuffle className="w-3.5 h-3.5 text-indigo-500" />}
                      {mode.name[language]}
                    </span>
                    {mode.badge && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase bg-rose-500/15 text-rose-600 dark:text-rose-400">
                        {mode.badge[language]}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-snug line-clamp-2">
                    {mode.description[language]}
                  </p>
                </div>

                <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                  {t.home.playVsThisBot} →
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ================= QUICK BOT LINEUP & FEN LAUNCHER ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 sm:gap-4">
          <div className="lg:col-span-2 rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/80 p-4 sm:p-5 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                <h3 className="text-xs sm:text-sm font-semibold">
                  {t.home.botsSectionTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('bots')}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                {t.home.botsSectionAll}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {BOT_PROFILES.slice(0, 4).map((bot) => {
                const isCurrent = bot.id === selectedBotId;
                return (
                  <div
                    key={bot.id}
                    className={`rounded-xl border p-2.5 sm:p-3 flex items-center justify-between gap-2.5 ${
                      bot.available
                        ? 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-950/40'
                        : 'border-dashed border-zinc-200 dark:border-zinc-800 opacity-75'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl ring-1 flex items-center justify-center font-mono font-bold text-xs shrink-0 ${bot.accentClass}`}
                      >
                        {bot.avatarText}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold truncate">
                            {bot.name[language]}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                            {bot.elo}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                          {bot.subtitle[language]}
                        </p>
                      </div>
                    </div>

                    {bot.available ? (
                      <button
                        type="button"
                        onClick={() => onQuickPlayWithBot(bot.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
                          isCurrent
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                            : 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200'
                        }`}
                      >
                        {t.home.playVsThisBot}
                      </button>
                    ) : (
                      <span className="text-[10px] font-medium px-2 py-1 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 shrink-0">
                        {t.botsView.comingSoon}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/80 p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-sm">
            <div className="space-y-2">
              <h3 className="text-xs sm:text-sm font-semibold">{t.home.fenQuickTitle}</h3>
              <textarea
                rows={2}
                value={quickFen}
                onChange={(e) => {
                  setQuickFen(e.target.value);
                  setQuickFenError(false);
                }}
                placeholder={t.home.fenQuickPlaceholder}
                className={`w-full resize-none rounded-xl p-2.5 font-mono text-[11px] bg-zinc-50 dark:bg-zinc-950 border focus:outline-none ${
                  quickFenError
                    ? 'border-rose-500 text-rose-600 dark:text-rose-400'
                    : 'border-zinc-200 dark:border-zinc-800 focus:border-indigo-500'
                }`}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleFenLaunch('analysis')}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition"
              >
                {t.home.fenQuickLoadAnalysis}
              </button>
              <button
                type="button"
                onClick={() => handleFenLaunch('play')}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white transition"
              >
                {t.home.fenQuickLoadPlay}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
