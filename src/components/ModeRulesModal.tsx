import React, { useEffect } from 'react';
import {
  ArrowRight,
  Crown,
  EyeOff,
  Flame,
  Layers,
  Shuffle,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { GAME_MODES } from '../constants/catalog';
import { TranslationDict } from '../i18n/translations';
import { GameModeDefinition, GameModeId, Language } from '../types/chess';

interface ModeRulesModalProps {
  modeId: GameModeId | null;
  language: Language;
  t: TranslationDict;
  canQuickPlay?: boolean;
  onClose: () => void;
  onPlayMode?: (modeId: GameModeId) => void;
}

function renderModeIcon(iconName: GameModeDefinition['iconName']) {
  const cls = 'w-5 h-5';
  switch (iconName) {
    case 'crown':
      return <Crown className={cls} />;
    case 'eye-off':
      return <EyeOff className={cls} />;
    case 'sparkles':
      return <Sparkles className={cls} />;
    case 'flame':
      return <Flame className={cls} />;
    case 'shuffle':
      return <Shuffle className={cls} />;
    default:
      return <Layers className={cls} />;
  }
}

export const ModeRulesModal: React.FC<ModeRulesModalProps> = ({
  modeId,
  language,
  t,
  canQuickPlay = true,
  onClose,
  onPlayMode,
}) => {
  useEffect(() => {
    if (!modeId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modeId, onClose]);

  if (!modeId) return null;

  const mode = GAME_MODES.find((m) => m.id === modeId);
  if (!mode) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-black/55 dark:bg-black/75 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="mode-rules-title"
    >
      <div
        className="w-full max-w-md rounded-[24px] bg-white dark:bg-[#0D0E14] border border-indigo-500/20 dark:border-white/[0.1] shadow-2xl overflow-hidden text-zinc-900 dark:text-zinc-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Header */}
        <div className="relative p-5 pb-4 bg-[#EFEDFC] dark:bg-white/[0.03] border-b border-indigo-500/15 dark:border-white/[0.08]">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-[#5B4FE0] text-white dark:bg-[#CBB7FF]/15 dark:text-[#CBB7FF] dark:border dark:border-[#CBB7FF]/25 flex items-center justify-center shrink-0">
                {renderModeIcon(mode.iconName)}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#5B4FE0] dark:text-[#CBB7FF]">
                    {t.modesView.rulesHintTooltip}
                  </span>
                  {mode.badge && (
                    <span className="px-1.5 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase bg-[#D2F66A] text-[#111218] dark:bg-[#DE8B5C]/20 dark:text-[#DE8B5C]">
                      {mode.badge[language]}
                    </span>
                  )}
                </div>
                <h3
                  id="mode-rules-title"
                  className="font-display text-base sm:text-lg font-bold tracking-tight mt-0.5 truncate"
                >
                  {mode.name[language]}
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.modesView.gotIt}
              className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-white/80 dark:hover:bg-white/[0.08] transition shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Win Condition Highlight */}
          <div className="rounded-2xl p-3.5 bg-[#5B4FE0]/[0.07] dark:bg-[#CBB7FF]/[0.07] border border-[#5B4FE0]/20 dark:border-[#CBB7FF]/20 flex items-start gap-2.5">
            <div className="w-7 h-7 rounded-full bg-[#D2F66A] text-[#111218] dark:bg-[#DE8B5C]/20 dark:text-[#DE8B5C] flex items-center justify-center shrink-0 mt-0.5">
              <Trophy className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#5B4FE0] dark:text-[#CBB7FF]">
                {t.modesView.winConditionLabel}
              </div>
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5 leading-snug">
                {mode.winCondition[language]}
              </div>
            </div>
          </div>

          {/* Concise Bullet Points */}
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400 mb-2">
              {t.modesView.keyRulesLabel}
            </div>
            <ul className="space-y-2">
              {mode.rules[language].map((rule, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs sm:text-[13px] text-zinc-700 dark:text-zinc-300 leading-relaxed"
                >
                  <span className="w-5 h-5 rounded-full bg-[#EFEDFC] dark:bg-white/[0.07] text-[#5B4FE0] dark:text-[#CBB7FF] text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-indigo-500/10 dark:border-white/[0.07]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.07] transition"
            >
              {t.modesView.gotIt}
            </button>
            {canQuickPlay && onPlayMode && (
              <button
                type="button"
                onClick={() => {
                  onPlayMode(mode.id);
                  onClose();
                }}
                className="btn-editorial-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition"
              >
                <span>{t.modesView.playThisMode}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
