import React, { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Coins, HelpCircle } from 'lucide-react';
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
  onShowModeRules: (modeId: GameModeId) => void;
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
  onShowModeRules,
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
      <div className="max-w-6xl mx-auto space-y-5 sm:space-y-7 pb-8">
        {/* ================= EDITORIAL HERO (Ref 1+2 Dark / Ref 3 Light) ================= */}
        <section className="hero-editorial relative rounded-[26px] sm:rounded-[32px] p-5 sm:p-9 lg:p-10 overflow-hidden shadow-xl shadow-indigo-950/10 dark:shadow-black/50">
          {/* Subtle architectural grid texture */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.07] dark:opacity-[0.06]"
            style={{
              backgroundImage:
                'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
              backgroundSize: '44px 44px',
            }}
          />

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-10">
            <div className="flex-1 text-center md:text-left space-y-4 sm:space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.18em] bg-white/15 dark:bg-white/[0.06] text-white/90 dark:text-[#CBB7FF] border border-white/20 dark:border-white/10">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D2F66A] dark:bg-[#DE8B5C]" />
                <span>{t.home.badge} • 2026</span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl lg:text-[42px] font-bold tracking-[-0.03em] leading-[1.08] uppercase">
                <span className="block text-white">
                  {language === 'ru' ? 'ШАХМАТЫ' : 'CHESS'}
                </span>
                <span className="block text-[#D2F66A] dark:text-[#CBB7FF]">
                  {language === 'ru' ? 'БЕЗ ГРАНИЦ' : 'REIMAGINED'}
                </span>
              </h1>

              <p className="text-xs sm:text-sm text-white/80 dark:text-zinc-400 max-w-lg mx-auto md:mx-0 leading-relaxed">
                {t.home.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('online')}
                  className="btn-editorial-primary px-5 py-2.5 text-xs sm:text-sm"
                >
                  <span>{t.home.quickStartBtn}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('play')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium text-white/95 hover:text-white bg-white/12 hover:bg-white/20 dark:bg-white/[0.06] dark:hover:bg-white/[0.11] border border-white/20 dark:border-white/10 transition"
                >
                  <span>{t.home.playBotsBtn}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('editor')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full text-xs sm:text-sm font-medium text-white/80 hover:text-white transition"
                >
                  <span>{t.home.openEditorBtn}</span>
                  <span>→</span>
                </button>
              </div>
            </div>

            {/* Interactive Framed Preview Board */}
            <button
              type="button"
              onClick={() => onNavigate('play')}
              className="group relative w-44 sm:w-56 lg:w-64 aspect-square shrink-0 rounded-2xl overflow-hidden shadow-2xl shadow-black/35 ring-1 ring-white/25 dark:ring-white/15 transition-transform duration-300 hover:-translate-y-1 focus:outline-none"
              title={t.home.playBotsBtn}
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
                          <div className="w-[84%] h-[84%] drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.28)]">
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
                    id="hero-arrow-ed"
                    markerWidth="4"
                    markerHeight="4"
                    refX="2.4"
                    refY="2"
                    orient="auto"
                  >
                    <polygon points="0 0, 4 2, 0 4" fill="rgba(210, 246, 106, 0.92)" />
                  </marker>
                </defs>
                <line
                  x1="250"
                  y1="450"
                  x2="525"
                  y2="175"
                  stroke="rgba(210, 246, 106, 0.92)"
                  strokeWidth="20"
                  strokeLinecap="round"
                  markerEnd="url(#hero-arrow-ed)"
                />
              </svg>

              <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-black/75 text-[#D2F66A] dark:text-[#CBB7FF] backdrop-blur-md border border-white/15">
                SF 3100 • +0.4
              </div>
            </button>
          </div>
        </section>

        {/* ================= ASYMMETRIC BENTO CAPABILITIES GRID ================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Card 1 (Wide): Live Multiplayer Online Lobby */}
          <button
            type="button"
            onClick={() => onNavigate('online')}
            className="studio-card group lg:col-span-7 text-left rounded-[24px] p-5 sm:p-6 transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between gap-6 relative overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2 relative z-10">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold uppercase tracking-[0.14em] bg-white dark:bg-white/[0.06] text-[#4E42C9] dark:text-[#CBB7FF] border border-indigo-500/15 dark:border-white/10">
                REALTIME • LIVE
              </span>
              <span className="w-8 h-8 rounded-full bg-[#D2F66A] dark:bg-white/[0.08] text-[#111218] dark:text-[#CBB7FF] flex items-center justify-center group-hover:scale-105 transition-transform">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 items-end relative z-10">
              <div className="sm:col-span-3 space-y-2">
                <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-zinc-950 dark:text-white">
                  {t.home.cards.onlineTitle}
                </h2>
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {t.home.cards.onlineDesc}
                </p>
              </div>

              {/* Clean architectural network node SVG graphic */}
              <div className="sm:col-span-2 h-24 rounded-2xl bg-white/80 dark:bg-black/40 border border-indigo-500/10 dark:border-white/[0.07] p-3 flex items-center justify-center overflow-hidden">
                <svg viewBox="0 0 180 76" className="w-full h-full">
                  <line x1="28" y1="50" x2="90" y2="26" stroke="currentColor" className="text-indigo-400/50 dark:text-[#CBB7FF]/35" strokeWidth="1.5" strokeDasharray="3 3" />
                  <line x1="90" y1="26" x2="152" y2="48" stroke="currentColor" className="text-indigo-400/50 dark:text-[#DE8B5C]/45" strokeWidth="1.5" />
                  <line x1="28" y1="50" x2="152" y2="48" stroke="currentColor" className="text-indigo-300/35 dark:text-white/15" strokeWidth="1" />
                  <circle cx="28" cy="50" r="6" className="fill-[#5B4FE0] dark:fill-[#CBB7FF]" />
                  <circle cx="90" cy="26" r="8" className="fill-[#D2F66A] dark:fill-[#DE8B5C]" />
                  <circle cx="152" cy="48" r="6" className="fill-[#5B4FE0] dark:fill-[#CBB7FF]" />
                  <circle cx="90" cy="26" r="15" className="fill-none stroke-[#5B4FE0]/25 dark:stroke-[#DE8B5C]/30" strokeWidth="1.5" />
                </svg>
              </div>
            </div>
          </button>

          {/* Card 2: Stockfish Evaluation Wave Card (Ref 2 glowing curve aesthetic!) */}
          <button
            type="button"
            onClick={() => onNavigate('analysis')}
            className="studio-card group lg:col-span-5 text-left rounded-[24px] p-5 sm:p-6 transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between gap-4 relative overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2 relative z-10">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold uppercase tracking-[0.14em] bg-white dark:bg-white/[0.06] text-[#4E42C9] dark:text-[#DE8B5C] border border-indigo-500/15 dark:border-white/10">
                STOCKFISH • !! / !?
              </span>
              <span className="w-8 h-8 rounded-full bg-[#D2F66A] dark:bg-white/[0.08] text-[#111218] dark:text-[#DE8B5C] flex items-center justify-center group-hover:scale-105 transition-transform">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>

            <div className="space-y-1.5 relative z-10">
              <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-zinc-950 dark:text-white">
                {t.home.cards.analysisTitle}
              </h2>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {t.home.cards.analysisDesc}
              </p>
            </div>

            {/* Glowing Eval Curve Graphic (inspired by Ref 2) */}
            <div className="h-16 w-full rounded-xl bg-white/80 dark:bg-black/45 border border-indigo-500/10 dark:border-white/[0.06] overflow-hidden relative">
              <svg viewBox="0 0 260 64" preserveAspectRatio="none" className="w-full h-full">
                <defs>
                  <linearGradient id="evalWaveFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#DE8B5C" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#DE8B5C" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,44 C35,44 45,28 75,30 C105,32 115,48 145,22 C175,-2 195,34 220,16 C235,6 248,10 260,8 L260,64 L0,64 Z"
                  fill="url(#evalWaveFill)"
                />
                <path
                  d="M0,44 C35,44 45,28 75,30 C105,32 115,48 145,22 C175,-2 195,34 220,16 C235,6 248,10 260,8"
                  fill="none"
                  className="stroke-[#5B4FE0] dark:stroke-[#DE8B5C]"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </button>

          {/* Card 3: Position Modeling / FEN Studio */}
          <button
            type="button"
            onClick={() => onNavigate('editor')}
            className="studio-card group lg:col-span-5 text-left rounded-[24px] p-5 sm:p-6 transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold uppercase tracking-[0.14em] bg-white dark:bg-white/[0.06] text-[#4E42C9] dark:text-[#CBB7FF] border border-indigo-500/15 dark:border-white/10">
                FEN • SANDBOX
              </span>
              <span className="w-8 h-8 rounded-full bg-[#D2F66A] dark:bg-white/[0.08] text-[#111218] dark:text-[#CBB7FF] flex items-center justify-center group-hover:scale-105 transition-transform">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-zinc-950 dark:text-white">
                {t.home.cards.editorTitle}
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {t.home.cards.editorDesc}
              </p>
            </div>

            <div className="px-3 py-2 rounded-xl bg-white/85 dark:bg-black/45 border border-indigo-500/10 dark:border-white/[0.06] font-mono text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
              rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1
            </div>
          </button>

          {/* Card 4 (Wide): Custom Game Modes Pill Showcase (Ref 3 purple block with pill rows!) */}
          <div className="lg:col-span-7 rounded-[24px] p-5 sm:p-6 bg-[#5B4FE0] dark:bg-[#101118] text-white border border-transparent dark:border-white/[0.085] flex flex-col justify-between gap-5 relative overflow-hidden">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-white/70 dark:text-[#CBB7FF]">
                  MODULAR ENGINE
                </span>
                <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight mt-0.5">
                  {t.modesView.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('modes')}
                className="text-xs font-medium text-white/85 hover:text-white dark:text-zinc-400 dark:hover:text-white transition"
              >
                {t.nav.modes} →
              </button>
            </div>

            {/* Pill Action Buttons with Rules Hint (?) and Circular Arrow Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {GAME_MODES.filter((m) => m.id !== 'standard').map((mode) => (
                <div
                  key={mode.id}
                  className="group flex items-center justify-between gap-2 pl-4 pr-2 py-1.5 rounded-full bg-white text-[#111218] hover:bg-[#F7F6FE] dark:bg-white/[0.06] dark:text-zinc-100 dark:hover:bg-white/[0.11] dark:border dark:border-white/[0.08] transition shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => onQuickPlayMode(mode.id)}
                    className="flex-1 flex items-center gap-2 min-w-0 py-0.5 text-left"
                  >
                    <span className="text-xs sm:text-[13px] font-semibold truncate">
                      {mode.name[language]}
                    </span>
                    {mode.badge && (
                      <span className="px-1.5 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase bg-[#5B4FE0]/15 text-[#5B4FE0] dark:bg-[#DE8B5C]/20 dark:text-[#DE8B5C] shrink-0">
                        {mode.badge[language]}
                      </span>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onShowModeRules(mode.id);
                      }}
                      title={t.modesView.rulesHintTooltip}
                      aria-label={`${t.modesView.rulesHintTooltip}: ${mode.name[language]}`}
                      className="w-7 h-7 rounded-full bg-[#EFEDFC] hover:bg-[#5B4FE0] text-[#5B4FE0] hover:text-white dark:bg-white/[0.08] dark:hover:bg-[#CBB7FF]/25 dark:text-zinc-300 dark:hover:text-[#CBB7FF] flex items-center justify-center transition"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickPlayMode(mode.id)}
                      aria-label={mode.name[language]}
                      className="w-7 h-7 rounded-full bg-[#D2F66A] dark:bg-[#CBB7FF]/15 text-[#111218] dark:text-[#CBB7FF] flex items-center justify-center group-hover:translate-x-0.5 transition-transform"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= BOTS ROSTER & QUICK FEN LAUNCHER ================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="studio-card lg:col-span-8 rounded-[24px] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-zinc-500 dark:text-[#CBB7FF]">
                  WASM ENGINES
                </span>
                <h3 className="font-display text-base sm:text-lg font-bold tracking-tight mt-0.5">
                  {t.home.botsSectionTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('bots')}
                className="text-xs font-semibold text-[#5B4FE0] dark:text-[#CBB7FF] hover:underline"
              >
                {t.home.botsSectionAll} →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {BOT_PROFILES.slice(0, 4).map((bot) => {
                const isCurrent = bot.id === selectedBotId;
                return (
                  <div
                    key={bot.id}
                    className="rounded-2xl bg-white/85 dark:bg-black/35 border border-indigo-500/10 dark:border-white/[0.07] p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold text-[#5B4FE0] dark:text-[#DE8B5C]">
                          {bot.elo}
                        </span>
                        <span className="text-xs sm:text-sm font-semibold truncate">
                          {bot.name[language]}
                        </span>
                        {bot.chessiksReward && (
                          <span
                            title={`${t.chessiks.name}`}
                            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#D2F66A] text-[#111218] dark:bg-[#DE8B5C]/20 dark:text-[#F4B084] shrink-0"
                          >
                            <Coins className="w-2.5 h-2.5" />
                            +{bot.chessiksReward}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                        {bot.subtitle[language]}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onQuickPlayWithBot(bot.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 transition ${
                        isCurrent
                          ? 'bg-[#111218] text-white dark:bg-[#CBB7FF] dark:text-[#0B0A10]'
                          : 'bg-[#EFEDFC] text-[#111218] hover:bg-[#D2F66A] dark:bg-white/[0.08] dark:text-zinc-100 dark:hover:bg-[#DE8B5C] dark:hover:text-[#0B0A0D]'
                      }`}
                    >
                      {t.home.playVsThisBot}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="studio-card lg:col-span-4 rounded-[24px] p-5 sm:p-6 flex flex-col justify-between gap-3.5">
            <div className="space-y-2.5">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-zinc-500 dark:text-[#DE8B5C]">
                  QUICK IMPORT
                </span>
                <h3 className="font-display text-base font-bold tracking-tight mt-0.5">
                  {t.home.fenQuickTitle}
                </h3>
              </div>
              <textarea
                rows={3}
                value={quickFen}
                onChange={(e) => {
                  setQuickFen(e.target.value);
                  setQuickFenError(false);
                }}
                placeholder={t.home.fenQuickPlaceholder}
                className={`w-full resize-none rounded-2xl p-3 font-mono text-[11px] bg-white dark:bg-black/45 border focus:outline-none ${
                  quickFenError
                    ? 'border-rose-500 text-rose-600 dark:text-rose-400'
                    : 'border-indigo-500/15 dark:border-white/10 focus:border-[#5B4FE0] dark:focus:border-[#CBB7FF]'
                }`}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleFenLaunch('analysis')}
                className="btn-editorial-secondary py-2 px-3 text-xs"
              >
                {t.home.fenQuickLoadAnalysis}
              </button>
              <button
                type="button"
                onClick={() => handleFenLaunch('play')}
                className="btn-editorial-primary py-2 px-3 text-xs"
              >
                {t.home.fenQuickLoadPlay}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
