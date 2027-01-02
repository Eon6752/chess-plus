import React from 'react';
import {
  Crosshair,
  Crown,
  DoorOpen,
  Eye,
  Flame,
  PlusCircle,
  Repeat,
  Shield,
  Snowflake,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { Language, PieceColor } from '../types/chess';
import {
  SPELL_CATALOG,
  SpellChessState,
  SpellCutInEvent,
  SpellId,
} from '../utils/spellEngine';

const SPELL_ICON: Record<SpellId, React.ReactNode> = {
  interrogate: <Eye className="w-3.5 h-3.5" />,
  shield: <Shield className="w-3.5 h-3.5" />,
  'extra-square': <DoorOpen className="w-3.5 h-3.5" />,
  bombardment: <Crosshair className="w-3.5 h-3.5" />,
  freeze: <Snowflake className="w-3.5 h-3.5" />,
  'summon-pawn': <PlusCircle className="w-3.5 h-3.5" />,
  teleport: <Repeat className="w-3.5 h-3.5" />,
  'peter-gambit': <Crown className="w-3.5 h-3.5" />,
  'genghis-horde': <Flame className="w-3.5 h-3.5" />,
};

interface SpellBarProps {
  language: Language;
  spellState: SpellChessState;
  activeColor: PieceColor;
  canAct: boolean;
  canCastExtraSquare: boolean;
  activeSpellId: SpellId | null;
  teleportFirstSquare: string | null;
  onSelectSpell: (spellId: SpellId) => void;
  onCancelSpell: () => void;
  onReturnPocketKing: () => void;
  canReturnPocketKing: boolean;
}

export const SpellBar: React.FC<SpellBarProps> = ({
  language,
  spellState,
  activeColor,
  canAct,
  canCastExtraSquare,
  activeSpellId,
  teleportFirstSquare,
  onSelectSpell,
  onCancelSpell,
  onReturnPocketKing,
  canReturnPocketKing,
}) => {
  const myMana = spellState.mana[activeColor];
  const enemyColor: PieceColor = activeColor === 'w' ? 'b' : 'w';
  const enemyMana = spellState.mana[enemyColor];
  const activeSpellDef = activeSpellId
    ? SPELL_CATALOG.find((s) => s.id === activeSpellId) || null
    : null;
  const myPocket = spellState.kingPocket[activeColor];
  const myDisguise = spellState.peterDisguiseTurns[activeColor];

  return (
    <div className="mx-1.5 sm:mx-0 rounded-xl sm:rounded-2xl border border-indigo-500/20 dark:border-white/[0.1] bg-[#F5F4FC]/95 dark:bg-[#101118]/95 px-2.5 py-2 shadow-sm space-y-1.5">
      {/* Top Status Row: Mana + Disguise/Pocket status */}
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono font-bold bg-[#5B4FE0] text-white dark:bg-[#CBB7FF] dark:text-[#07070A]">
            <Zap className="w-3 h-3 fill-current" />
            <span>
              {language === 'ru' ? 'Мана' : 'Mana'}: {myMana}
            </span>
          </span>
          <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
            {language === 'ru' ? 'Соперник' : 'Enemy'}: {enemyMana}
          </span>
          {myDisguise > 0 && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-600 dark:text-rose-300">
              <Crown className="w-3 h-3" />
              {language === 'ru'
                ? `Пётр I (${myDisguise} ход.)`
                : `Peter I (${myDisguise}t)`}
            </span>
          )}
        </div>

        {myPocket && canAct && (
          <button
            type="button"
            disabled={!canReturnPocketKing}
            onClick={onReturnPocketKing}
            className="tactile-press px-2 py-0.5 rounded-lg text-[10px] font-bold bg-emerald-500 text-white disabled:opacity-40"
          >
            {language === 'ru'
              ? `Вернуть короля (${myPocket.anchorSquare})`
              : `Return King (${myPocket.anchorSquare})`}
          </button>
        )}
      </div>

      {/* Active Targeting Prompt */}
      {activeSpellDef && (
        <div className="flex items-center justify-between gap-2 rounded-lg bg-[#5B4FE0]/12 dark:bg-[#CBB7FF]/12 border border-[#5B4FE0]/30 dark:border-[#CBB7FF]/30 px-2.5 py-1 text-[11px]">
          <span className="font-semibold text-[#5B4FE0] dark:text-[#CBB7FF] truncate">
            {activeSpellDef.id === 'teleport' && teleportFirstSquare
              ? language === 'ru'
                ? `Выбрана ${teleportFirstSquare} — выберите 2-ю фигуру`
                : `Picked ${teleportFirstSquare} — pick 2nd piece`
              : activeSpellDef.targetPrompt[language]}
          </span>
          <button
            type="button"
            onClick={onCancelSpell}
            className="p-0.5 rounded text-zinc-500 hover:text-zinc-900 dark:hover:text-white shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Horizontal Scrollable 7-Spell Deck */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {SPELL_CATALOG.map((sp) => {
          const isSelected = activeSpellId === sp.id;
          const quickLocked =
            sp.category === 'quick' && spellState.quickSpellUsedThisTurn;
          const extraLocked = sp.id === 'extra-square' && !canCastExtraSquare;
          const peterLocked =
            sp.id === 'peter-gambit' &&
            (spellState.peterDisguiseTurns[activeColor] > 0 ||
              Boolean(spellState.kingPocket[activeColor]));
          const disabled =
            !canAct ||
            myMana < sp.cost ||
            quickLocked ||
            extraLocked ||
            peterLocked;

          return (
            <button
              key={sp.id}
              type="button"
              disabled={disabled && !isSelected}
              onClick={() =>
                isSelected ? onCancelSpell() : onSelectSpell(sp.id)
              }
              title={sp.description[language]}
              className={`tactile-press shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold transition ${
                isSelected
                  ? 'bg-[#5B4FE0] text-white border-[#5B4FE0] dark:bg-[#CBB7FF] dark:text-[#07070A] dark:border-[#CBB7FF] shadow-sm'
                  : disabled
                  ? 'opacity-40 cursor-not-allowed bg-zinc-100 dark:bg-white/[0.04] border-zinc-200 dark:border-white/[0.06] text-zinc-500'
                  : `${sp.accentClass} hover:brightness-105`
              }`}
            >
              {SPELL_ICON[sp.id]}
              <span className="whitespace-nowrap">{sp.shortName[language]}</span>
              <span className="px-1 py-0.2 rounded font-mono text-[10px] font-bold bg-black/15 dark:bg-black/35">
                {sp.cost}
              </span>
              {sp.category === 'ultimate' && (
                <Sparkles className="w-2.5 h-2.5 opacity-80" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

interface SpellCutInOverlayProps {
  event: SpellCutInEvent | null;
  language: Language;
}

const SPELL_CUTIN_IMAGE: Record<SpellId, string> = {
  'peter-gambit': './icons/spell-peter1.jpg',
  interrogate: './icons/spell-interrogate.jpg',
  freeze: './icons/spell-freeze.jpg',
  shield: './icons/spell-shield.jpg',
  'extra-square': './icons/spell-extra-square.jpg',
  'summon-pawn': './icons/spell-summon-pawn.jpg',
  teleport: './icons/spell-teleport.jpg',
  bombardment: './icons/spell-bombardment.jpg',
  'genghis-horde': './icons/spell-genghis.jpg',
};

const SPELL_CUTIN_ACCENT: Record<SpellId, { border: string; badge: string; title: string }> = {
  'peter-gambit': {
    border: 'border-amber-400/75',
    badge: 'bg-amber-400 text-black',
    title: 'text-amber-300',
  },
  interrogate: {
    border: 'border-sky-400/75',
    badge: 'bg-sky-400 text-black',
    title: 'text-sky-300',
  },
  freeze: {
    border: 'border-cyan-400/75',
    badge: 'bg-cyan-400 text-black',
    title: 'text-cyan-200',
  },
  shield: {
    border: 'border-amber-300/75',
    badge: 'bg-amber-300 text-black',
    title: 'text-amber-200',
  },
  'extra-square': {
    border: 'border-emerald-400/75',
    badge: 'bg-emerald-400 text-black',
    title: 'text-emerald-300',
  },
  'summon-pawn': {
    border: 'border-lime-400/75',
    badge: 'bg-lime-400 text-black',
    title: 'text-lime-300',
  },
  teleport: {
    border: 'border-violet-400/75',
    badge: 'bg-violet-400 text-black',
    title: 'text-violet-200',
  },
  bombardment: {
    border: 'border-orange-500/80',
    badge: 'bg-orange-500 text-black',
    title: 'text-orange-300',
  },
  'genghis-horde': {
    border: 'border-yellow-400/85',
    badge: 'bg-yellow-400 text-black',
    title: 'text-yellow-300',
  },
};

export const SpellCutInOverlay: React.FC<SpellCutInOverlayProps> = ({
  event,
  language,
}) => {
  if (!event) return null;
  const imgSrc = event.image || SPELL_CUTIN_IMAGE[event.spellId];
  const accent = SPELL_CUTIN_ACCENT[event.spellId];
  const def = SPELL_CATALOG.find((s) => s.id === event.spellId);

  return (
    <div
      key={event.id}
      className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center p-4"
      aria-hidden="true"
    >
      <div
        className={`spell-cutin-anim relative overflow-hidden rounded-3xl border-2 shadow-2xl max-w-[min(92vw,440px)] w-full bg-[#0b0a10] ${accent.border}`}
      >
        <div className="relative">
          <img
            src={imgSrc}
            alt={event.title[language]}
            className="w-full h-44 sm:h-52 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/35 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 text-left space-y-0.5">
            <div
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${accent.badge}`}
            >
              {SPELL_ICON[event.spellId]}
              <span>
                {def?.category === 'ultimate'
                  ? language === 'ru'
                    ? 'Ультимейт'
                    : 'Ultimate'
                  : language === 'ru'
                  ? 'Быстрый навык'
                  : 'Quick Skill'}
              </span>
            </div>
            <div className={`font-display text-xl sm:text-2xl font-extrabold drop-shadow ${accent.title}`}>
              {event.title[language]}
            </div>
            <div className="text-xs text-zinc-100 font-medium leading-snug">
              {event.subtitle[language]}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
