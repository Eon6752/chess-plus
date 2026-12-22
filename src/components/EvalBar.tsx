import React from 'react';
import { PieceColor } from '../types/chess';
import { formatEvalScore } from '../utils/analysisEngine';

interface EvalBarProps {
  evalWhiteCp: number;
  mateIn: number | null;
  orientation: PieceColor;
}

export const EvalBar: React.FC<EvalBarProps> = ({
  evalWhiteCp,
  mateIn,
  orientation,
}) => {
  // Calculate White's visual percentage (0..100)
  let whitePercent = 50;
  if (mateIn !== null) {
    whitePercent = mateIn > 0 ? 98 : 2;
  } else if (evalWhiteCp >= 29000) {
    whitePercent = 98;
  } else if (evalWhiteCp <= -29000) {
    whitePercent = 2;
  } else {
    const sigmoid = 1 / (1 + Math.exp(-0.0038 * evalWhiteCp));
    whitePercent = Math.max(5, Math.min(95, sigmoid * 100));
  }

  const label = formatEvalScore(evalWhiteCp, mateIn);
  const whiteAhead = mateIn !== null ? mateIn > 0 : evalWhiteCp >= 0;

  // If orientation === 'w', White is at the bottom, Black is at the top.
  // If orientation === 'b', Black is at the bottom, White is at the top.
  const isWhiteBottom = orientation === 'w';

  return (
    <div
      className="relative w-6 sm:w-7 shrink-0 rounded-lg overflow-hidden bg-zinc-800 dark:bg-zinc-900 ring-1 ring-zinc-300 dark:ring-zinc-800 select-none flex flex-col shadow-md"
      title={`Eval: ${label}`}
    >
      {isWhiteBottom ? (
        <>
          {/* Black top portion */}
          <div
            className="w-full bg-zinc-800 dark:bg-zinc-900 transition-all duration-300 ease-out"
            style={{ height: `${100 - whitePercent}%` }}
          />
          {/* White bottom portion */}
          <div
            className="w-full bg-zinc-100 transition-all duration-300 ease-out"
            style={{ height: `${whitePercent}%` }}
          />
        </>
      ) : (
        <>
          {/* White top portion */}
          <div
            className="w-full bg-zinc-100 transition-all duration-300 ease-out"
            style={{ height: `${whitePercent}%` }}
          />
          {/* Black bottom portion */}
          <div
            className="w-full bg-zinc-800 dark:bg-zinc-900 transition-all duration-300 ease-out"
            style={{ height: `${100 - whitePercent}%` }}
          />
        </>
      )}

      {/* Score Label positioned on the winning side's end */}
      <span
        className={`absolute left-0 right-0 text-center font-mono font-bold text-[9px] sm:text-[10px] leading-none tracking-tighter px-0.5 pointer-events-none ${
          whiteAhead
            ? isWhiteBottom
              ? 'bottom-1.5 text-zinc-900'
              : 'top-1.5 text-zinc-900'
            : isWhiteBottom
            ? 'top-1.5 text-zinc-100'
            : 'bottom-1.5 text-zinc-100'
        }`}
      >
        {label.replace(/^\+/, '')}
      </span>
    </div>
  );
};
