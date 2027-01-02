import React from 'react';
import { Language, PieceColor } from '../types/chess';

export type BoardVfxKind =
  | 'capture'
  | 'queen-capture'
  | 'check'
  | 'castle'
  | 'promotion'
  | 'checkmate';

export interface BoardVfxEvent {
  id: number;
  kind: BoardVfxKind;
  square: string;
}

interface BoardVfxOverlayProps {
  event: BoardVfxEvent | null;
  orientation: PieceColor;
  language: Language;
}

function squareToPercentCenter(square: string, orientation: PieceColor): { x: number; y: number } {
  const fileIdx = square.charCodeAt(0) - 97; // 0..7 ('a'..'h')
  const rankNum = Number(square[1]); // 1..8
  const col = orientation === 'w' ? fileIdx : 7 - fileIdx;
  const row = orientation === 'w' ? 8 - rankNum : rankNum - 1;
  return {
    x: (col + 0.5) * 12.5,
    y: (row + 0.5) * 12.5,
  };
}

const PALETTE: Record<
  BoardVfxKind,
  {
    ring: string;
    glow: string;
    sparks: string[];
    vignette?: string;
    banner?: Record<Language, string>;
    bannerClass?: string;
    sparkCount: number;
  }
> = {
  capture: {
    ring: 'rgba(251, 146, 60, 0.95)',
    glow: 'rgba(251, 146, 60, 0.45)',
    sparks: ['#fb923c', '#fde047', '#ffffff'],
    sparkCount: 8,
  },
  'queen-capture': {
    ring: 'rgba(192, 132, 252, 0.98)',
    glow: 'rgba(56, 189, 248, 0.5)',
    sparks: ['#c084fc', '#38bdf8', '#f472b6', '#ffffff'],
    vignette: 'radial-gradient(circle, transparent 48%, rgba(168, 85, 247, 0.34) 100%)',
    banner: { ru: 'ФЕРЗЬ ПАЛ!', en: 'QUEEN DOWN!' },
    bannerClass: 'from-fuchsia-400 via-violet-300 to-cyan-300',
    sparkCount: 14,
  },
  check: {
    ring: 'rgba(244, 63, 94, 0.98)',
    glow: 'rgba(244, 63, 94, 0.55)',
    sparks: ['#f43f5e', '#fb7185', '#fde047'],
    vignette: 'radial-gradient(circle, transparent 52%, rgba(244, 63, 94, 0.38) 100%)',
    banner: { ru: 'ШАХ!', en: 'CHECK!' },
    bannerClass: 'from-rose-400 via-red-400 to-amber-300',
    sparkCount: 10,
  },
  castle: {
    ring: 'rgba(129, 140, 248, 0.92)',
    glow: 'rgba(203, 183, 255, 0.45)',
    sparks: ['#818cf8', '#cbb7ff', '#fde047'],
    banner: { ru: 'РОКИРОВКА', en: 'CASTLED' },
    bannerClass: 'from-indigo-300 via-violet-200 to-amber-200',
    sparkCount: 8,
  },
  promotion: {
    ring: 'rgba(250, 204, 21, 0.98)',
    glow: 'rgba(250, 204, 21, 0.6)',
    sparks: ['#facc15', '#fef08a', '#ffffff', '#fb923c'],
    vignette: 'radial-gradient(circle, transparent 50%, rgba(250, 204, 21, 0.3) 100%)',
    banner: { ru: 'ПРЕВРАЩЕНИЕ!', en: 'PROMOTED!' },
    bannerClass: 'from-amber-300 via-yellow-200 to-white',
    sparkCount: 14,
  },
  checkmate: {
    ring: 'rgba(244, 63, 94, 1)',
    glow: 'rgba(250, 204, 21, 0.7)',
    sparks: ['#f43f5e', '#facc15', '#ffffff', '#c084fc', '#fb923c'],
    vignette: 'radial-gradient(circle, transparent 36%, rgba(244, 63, 94, 0.55) 100%)',
    banner: { ru: 'МАТ!', en: 'CHECKMATE!' },
    bannerClass: 'from-amber-300 via-rose-400 to-fuchsia-400',
    sparkCount: 18,
  },
};

export const BoardVfxOverlay: React.FC<BoardVfxOverlayProps> = ({
  event,
  orientation,
  language,
}) => {
  if (!event) return null;
  const cfg = PALETTE[event.kind];
  const center = squareToPercentCenter(event.square, orientation);

  const particles = Array.from({ length: cfg.sparkCount }, (_, idx) => {
    const angle = (Math.PI * 2 * idx) / cfg.sparkCount + (event.id % 5) * 0.22;
    const dist =
      event.kind === 'checkmate'
        ? 44 + (idx % 3) * 18
        : event.kind === 'queen-capture' || event.kind === 'promotion'
        ? 36 + (idx % 3) * 14
        : 26 + (idx % 2) * 12;
    return {
      tx: `${Math.round(Math.cos(angle) * dist)}px`,
      ty: `${Math.round(Math.sin(angle) * dist)}px`,
      color: cfg.sparks[idx % cfg.sparks.length],
      size: event.kind === 'checkmate' ? 7 : 5.5,
      delay: `${(idx % 4) * 18}ms`,
    };
  });

  return (
    <div
      key={event.id}
      className="absolute inset-0 z-40 pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      {/* Edge Chromatic Vignette Flash */}
      {cfg.vignette && (
        <div
          className="vfx-vignette-flash absolute inset-0"
          style={{ background: cfg.vignette }}
        />
      )}

      {/* Castling Speed Beam */}
      {event.kind === 'castle' && (
        <div
          className="vfx-castle-beam absolute left-0 right-0 h-[12.5%] -translate-y-1/2"
          style={{
            top: `${center.y}%`,
            background:
              'linear-gradient(90deg, transparent 0%, rgba(129,140,248,0.45) 30%, rgba(250,204,21,0.6) 50%, rgba(129,140,248,0.45) 70%, transparent 100%)',
          }}
        />
      )}

      {/* Primary Shockwave Ring */}
      <div
        className="vfx-shockwave absolute w-[15%] h-[15%] rounded-full"
        style={{
          left: `${center.x}%`,
          top: `${center.y}%`,
          border: `3px solid ${cfg.ring}`,
          boxShadow: `0 0 22px ${cfg.glow}, inset 0 0 12px ${cfg.glow}`,
        }}
      />

      {/* Secondary Delayed Shockwave on Big Moments */}
      {(event.kind === 'checkmate' ||
        event.kind === 'queen-capture' ||
        event.kind === 'promotion') && (
        <div
          className="vfx-shockwave absolute w-[16%] h-[16%] rounded-full"
          style={{
            left: `${center.x}%`,
            top: `${center.y}%`,
            animationDelay: '100ms',
            border: `2px solid #facc15`,
            boxShadow: `0 0 26px rgba(250, 204, 21, 0.7)`,
          }}
        />
      )}

      {/* Radial Spark Burst */}
      {particles.map((p, i) => (
        <span
          key={i}
          className="vfx-spark absolute rounded-full"
          style={{
            left: `${center.x}%`,
            top: `${center.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: p.color,
            boxShadow: `0 0 10px ${p.color}`,
            animationDelay: p.delay,
            ['--vfx-tx' as string]: p.tx,
            ['--vfx-ty' as string]: p.ty,
          }}
        />
      ))}

      {/* Kinetic Edit Slam Text Banner */}
      {cfg.banner && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className={`vfx-banner-slam font-display font-extrabold tracking-tight uppercase drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)] bg-gradient-to-r bg-clip-text text-transparent ${
              cfg.bannerClass
            } ${
              event.kind === 'checkmate'
                ? 'text-4xl sm:text-5xl'
                : 'text-2xl sm:text-3xl'
            }`}
          >
            {cfg.banner[language]}
          </div>
        </div>
      )}
    </div>
  );
};
