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
  const beforeEval = await engine.evaluatePosition(fenBefore, 8, 2);
  const afterEval = await engine.evaluatePosition(fenAfter, 8, 1);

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
  const pick = <T,>(arr: T[]): T => arr[ply % arr.length];
  const isRookMove = playedSan.startsWith('R');

  let comment: Record<Language, string>;
  if (verdict === 'best') {
    if (isRookMove && (playedSan.includes('x') || playedSan.includes('+'))) {
      comment = {
        ru: `ОН ЖЕРТВУЕТ ЛАДЬЮЮЮ!! Ход ${playedSan} — чистая магия в духе GothamChess! Stockfish стоя аплодирует.`,
        en: `AND HE SACRIFICES... THE ROOOOK!! ${playedSan} is pure GothamChess brilliance!`,
      };
    } else {
      comment = pick([
        {
          ru: `БУМ! ${playedSan} — сильнейший ход по первой линии! Ты сегодня явно заряжен на 2800.`,
          en: `BOOM! ${playedSan} is the top engine move! Pure grandmaster energy today.`,
        },
        {
          ru: `Вот это красота — ${playedSan}! Ни шанса сопернику, идеальный контроль доски.`,
          en: `Chef’s kiss — ${playedSan}! Zero counterplay, total board domination.`,
        },
        {
          ru: `Ход ${playedSan} — абсолютная точность! Даже мой внутренний Stockfish кивает с уважением.`,
          en: `${playedSan} is clinically accurate! Even my inner Stockfish approves.`,
        },
        {
          ru: `УРОВЕНЬ ОПАСНОСТИ — МАКСИМУМ! ${playedSan} давит точно туда, куда нужно.`,
          en: `DANGER LEVELS! ${playedSan} hits the exact weak spot in the position.`,
        },
      ]);
    }
  } else if (verdict === 'good') {
    comment = pick([
      {
        ru: `Нормально, ${playedSan} — крепкий рабочий ход.${
          bestSan && bestSan !== playedSan
            ? ` Правда, я бы присмотрелся к ${bestSan} — было бы ещё острее.`
            : ''
        }`,
        en: `Respectable! ${playedSan} keeps things solid.${
          bestSan && bestSan !== playedSan
            ? ` ${bestSan} had a bit more bite, though.`
            : ''
        }`,
      },
      {
        ru: `${playedSan} пойдёт! Без паники, держим строй.${
          bestSan && bestSan !== playedSan
            ? ` Хотя ${bestSan} давало чуть больше давления.`
            : ''
        }`,
        en: `${playedSan} works! Calm and collected.${
          bestSan && bestSan !== playedSan
            ? ` ${bestSan} was a touch sharper.`
            : ''
        }`,
      },
    ]);
  } else if (verdict === 'inaccuracy') {
    comment = pick([
      {
        ru: `Эй, аккуратнее с ${playedSan} (−${lossPawns})! Немного выпустил хватку.${
          bestSan ? ` Ход ${bestSan} сразу ставил сопернику серьёзные проблемы!` : ''
        }`,
        en: `Whoa, easy there with ${playedSan} (−${lossPawns})! Slightly loose.${
          bestSan ? ` ${bestSan} would’ve kept way more pressure!` : ''
        }`,
      },
      {
        ru: `Хм, ${playedSan} (−${lossPawns}) — слегка пассивно.${
          bestSan ? ` Зачем скромничать, когда на доске было мощное ${bestSan}?` : ''
        }`,
        en: `Hmm, ${playedSan} (−${lossPawns}) is a bit sleepy.${
          bestSan ? ` Why play shy when ${bestSan} was right there?` : ''
        }`,
      },
    ]);
  } else if (verdict === 'mistake') {
    comment = pick([
      {
        ru: `ОЙ-ОЙ! ${playedSan} (−${lossPawns}) — это уже ошибка, ты отдаёшь инициативу!${
          bestSan ? ` Надо было бить по делу ходом ${bestSan}.` : ''
        }`,
        en: `YIKES! ${playedSan} (−${lossPawns}) is a real mistake—you’re handing over the initiative!${
          bestSan ? ` ${bestSan} was the move you needed.` : ''
        }`,
      },
      {
        ru: `Погоди, что это за ${playedSan} (−${lossPawns})?! Соперник уже потирает руки!${
          bestSan ? ` Гораздо сильнее было ${bestSan}.` : ''
        }`,
        en: `Hold on, what was ${playedSan} (−${lossPawns})?! Your opponent is grinning right now.${
          bestSan ? ` ${bestSan} kept you in the driver’s seat.` : ''
        }`,
      },
    ]);
  } else {
    comment = pick([
      {
        ru: `НЕЕЕТ!! ${playedSan} (−${lossPawns}) — ЖЁСТКИЙ ЗЕВОК! Мои глаза сейчас вылезут из орбит!${
          bestSan ? ` Срочно запоминай: спасало только ${bestSan}!` : ''
        }`,
        en: `NOOO!! ${playedSan} (−${lossPawns}) is a MASSIVE BLUNDER! My eyes are popping out!${
          bestSan ? ` Remember this: ${bestSan} was the critical move!` : ''
        }`,
      },
      {
        ru: `СРОЧНО ЗОВИТЕ СКОРУЮ! ${playedSan} (−${lossPawns}) — ты просто подарил позицию!${
          bestSan ? ` Единственный нормальный ход был ${bestSan}!` : ''
        }`,
        en: `CALL AN AMBULANCE! ${playedSan} (−${lossPawns}) just threw the position away!${
          bestSan ? ` You HAD to play ${bestSan}!` : ''
        }`,
      },
      {
        ru: `О нет, брат, ${playedSan} (−${lossPawns}) — это чистый "Угадай ELO: 400"!${
          bestSan ? ` Всегда проверяй угрозы — здесь нужно было ${bestSan}.` : ''
        }`,
        en: `Oh no, ${playedSan} (−${lossPawns}) is straight out of Guess the ELO!${
          bestSan ? ` Always scan threats first—${bestSan} was the way.` : ''
        }`,
      },
    ]);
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
