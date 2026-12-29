import { Chess } from 'chess.js';
import { Language, PieceColor } from '../types/chess';
import { StockfishEngine } from './stockfishClient';

export type CoachVerdict = 'best' | 'good' | 'inaccuracy' | 'mistake' | 'blunder';

export interface CoachFeedback {
  ply: number;
  playedSan: string;
  verdict: CoachVerdict;
  cpLoss: number;
  bestMoveSan: string | null;
  bestMoveFrom: string | null;
  bestMoveTo: string | null;
  comment: Record<Language, string>;
  plan: Record<Language, string>;
}

/**
 * Generates a concrete strategic plan based on the current position's phase,
 * king safety, development, and pawn structure.
 */
export function buildStrategicPlan(
  fen: string,
  side: PieceColor
): Record<Language, string> {
  try {
    const g = new Chess(fen);
    const board = g.board();
    let totalPieces = 0;
    let minorOnBackRank = 0;
    let hasCastledOrMovedKing = true;
    let centerPawns = 0;

    const backRankIdx = side === 'w' ? 7 : 0;
    const centerSquares = new Set(['d4', 'e4', 'd5', 'e5', 'c4', 'c5']);

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const cell = board[r][c];
        if (!cell) continue;
        if (cell.type !== 'k' && cell.type !== 'p') totalPieces++;
        if (cell.color === side) {
          if (r === backRankIdx && (cell.type === 'n' || cell.type === 'b')) {
            minorOnBackRank++;
          }
          if (cell.type === 'p' && centerSquares.has(cell.square)) {
            centerPawns++;
          }
          if (cell.type === 'k' && cell.square === (side === 'w' ? 'e1' : 'e8')) {
            hasCastledOrMovedKing = false;
          }
        }
      }
    }

    if (g.inCheck()) {
      return {
        ru: 'План: ваш король под шахом — сначала обеспечьте безопасность короля (уход, закрытие или взятие атакующей фигуры).',
        en: 'Plan: your King is in check — prioritize King safety first by moving, blocking, or capturing the attacker.',
      };
    }

    // Endgame (<= 6 non-pawn pieces total)
    if (totalPieces <= 6) {
      return {
        ru: 'План в эндшпиле: активизируйте короля к центру доски, толкайте проходные пешки и не оставляйте ладью пассивной.',
        en: 'Endgame plan: centralize your King actively, push passed pawns, and keep your Rooks active.',
      };
    }

    // Opening / Early Middlegame
    if (minorOnBackRank >= 2) {
      return {
        ru: 'План в дебюте: выводите оставшихся коней и слонов с начальной линии, боритесь за центр и готовьте рокировку.',
        en: 'Opening plan: develop your remaining Knights and Bishops off the back rank, fight for the center, and prepare to castle.',
      };
    }

    if (!hasCastledOrMovedKing && totalPieces >= 10) {
      return {
        ru: 'План: пора увести короля в рокировку, чтобы соединить ладьи и вывести их на открытые вертикали.',
        en: 'Plan: castle your King to safety soon so your Rooks connect and can claim open files.',
      };
    }

    if (centerPawns === 0) {
      return {
        ru: 'План в миттельшпиле: подрывайте центр соперника пешками (c4/d4/e4 или c5/d5/e5) и переводите фигуры на активные поля.',
        en: 'Middlegame plan: challenge the opponent’s center with pawn breaks and improve your least active piece.',
      };
    }

    return {
      ru: 'План в миттельшпиле: улучшайте самую пассивную фигуру, занимайте открытые линии ладьями и следите за тактическими слабостями короля соперника.',
      en: 'Middlegame plan: improve your worst-placed piece, put Rooks on open files, and watch for tactical targets around the enemy King.',
    };
  } catch {
    return {
      ru: 'План: развивайте фигуры к центру, защищайте короля и проверяйте все шахи и взятия.',
      en: 'Plan: develop toward the center, safeguard your King, and check forcing captures and checks.',
    };
  }
}

/**
 * Evaluates a player's move with Stockfish WASM (before vs after) and returns
 * structured Coach commentary + recommended plan.
 */
export async function evaluateMoveWithCoach(
  engine: StockfishEngine,
  fenBefore: string,
  fenAfter: string,
  playedSan: string,
  playerColor: PieceColor,
  ply: number
): Promise<CoachFeedback> {
  const beforeEval = await engine.evaluatePosition(fenBefore, 10, 2);
  const afterEval = await engine.evaluatePosition(fenAfter, 10, 1);

  const sign = playerColor === 'w' ? 1 : -1;
  const scoreBefore = beforeEval.evalWhiteCp * sign;
  const scoreAfter = afterEval.evalWhiteCp * sign;
  const cpLoss = Math.max(0, scoreBefore - scoreAfter);

  const matchedBest =
    beforeEval.bestMoveSan !== null && beforeEval.bestMoveSan === playedSan;

  let verdict: CoachVerdict = 'good';
  if (matchedBest || cpLoss <= 25) verdict = 'best';
  else if (cpLoss <= 70) verdict = 'good';
  else if (cpLoss <= 140) verdict = 'inaccuracy';
  else if (cpLoss <= 280) verdict = 'mistake';
  else verdict = 'blunder';

  const bestSan = beforeEval.bestMoveSan;
  const lossPawns = (cpLoss / 100).toFixed(1);

  let comment: Record<Language, string>;
  if (verdict === 'best') {
    comment = {
      ru: `Отличный ход ${playedSan}! Вы нашли сильнейшее продолжение и держите позицию под полным контролем.`,
      en: `Excellent move ${playedSan}! You found the strongest continuation and kept full control.`,
    };
  } else if (verdict === 'good') {
    comment = {
      ru: `Хороший, надёжный ход ${playedSan}.${
        bestSan && bestSan !== playedSan
          ? ` Чуть точнее было ${bestSan}, но позиция остаётся крепкой.`
          : ''
      }`,
      en: `Solid move ${playedSan}.${
        bestSan && bestSan !== playedSan
          ? ` ${bestSan} was slightly sharper, but your position remains strong.`
          : ''
      }`,
    };
  } else if (verdict === 'inaccuracy') {
    comment = {
      ru: `Неточность (${playedSan}, −${lossPawns}).${
        bestSan
          ? ` Стоило рассмотреть ${bestSan} — этот ход сохранял инициативу и точнее решал задачи позиции.`
          : ''
      }`,
      en: `Inaccuracy (${playedSan}, −${lossPawns}).${
        bestSan
          ? ` Consider ${bestSan} instead — it kept better initiative and piece activity.`
          : ''
      }`,
    };
  } else if (verdict === 'mistake') {
    comment = {
      ru: `Ошибка (${playedSan}, −${lossPawns}). Вы уступили инициативу сопернику.${
        bestSan
          ? ` Сильнейшим ответом было ${bestSan}.`
          : ''
      }`,
      en: `Mistake (${playedSan}, −${lossPawns}). This gives away initiative.${
        bestSan ? ` The stronger continuation was ${bestSan}.` : ''
      }`,
    };
  } else {
    comment = {
      ru: `Серьёзный зевок (${playedSan}, −${lossPawns})! Проверьте незащищённые фигуры и угрозы соперника.${
        bestSan
          ? ` Спасающим и лучшим ходом было ${bestSan}.`
          : ''
      }`,
      en: `Blunder (${playedSan}, −${lossPawns})! Watch for hanging pieces and enemy tactics.${
        bestSan ? ` The critical best move was ${bestSan}.` : ''
      }`,
    };
  }

  const plan = buildStrategicPlan(fenAfter, playerColor);

  return {
    ply,
    playedSan,
    verdict,
    cpLoss,
    bestMoveSan: bestSan,
    bestMoveFrom: beforeEval.bestMoveFrom,
    bestMoveTo: beforeEval.bestMoveTo,
    comment,
    plan,
  };
}
