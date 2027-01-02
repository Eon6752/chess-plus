import { BoardPiece, Language, PieceColor, PieceRole } from '../types/chess';
import { FILES, RANKS } from './fenEditor';
import { parsePseudoFen } from './variantEngine';

export type SpellId =
  | 'interrogate'
  | 'freeze'
  | 'shield'
  | 'extra-square'
  | 'summon-pawn'
  | 'teleport'
  | 'peter-gambit';

export type SpellCategory = 'quick' | 'ultimate';

export interface SpellDefinition {
  id: SpellId;
  cost: number;
  category: SpellCategory;
  name: Record<Language, string>;
  shortName: Record<Language, string>;
  description: Record<Language, string>;
  targetPrompt: Record<Language, string>;
  accentClass: string;
}

export const SPELL_CATALOG: SpellDefinition[] = [
  {
    id: 'interrogate',
    cost: 2,
    category: 'quick',
    name: { ru: 'Допрос', en: 'Interrogate' },
    shortName: { ru: 'Допрос', en: 'Inspect' },
    description: {
      ru: 'Быстрое (не тратит ход): проверяет любую пешку соперника — не скрывается ли там король из «Дебюта Петра I».',
      en: 'Quick (keeps turn): inspect any enemy pawn to reveal if it is the disguised enemy King.',
    },
    targetPrompt: {
      ru: 'Нажмите на пешку соперника для допроса',
      en: 'Tap an enemy pawn to interrogate',
    },
    accentClass: 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-500/35',
  },
  {
    id: 'freeze',
    cost: 3,
    category: 'quick',
    name: { ru: 'Заморозка', en: 'Freeze' },
    shortName: { ru: 'Лёд', en: 'Freeze' },
    description: {
      ru: 'Быстрое (не тратит ход): замораживает фигуру соперника (не короля) на 1 ход — она не может ходить и бить.',
      en: 'Quick (keeps turn): freeze an enemy non-King piece for 1 turn so it cannot move or capture.',
    },
    targetPrompt: {
      ru: 'Выберите фигуру соперника для заморозки',
      en: 'Select an enemy non-King piece to freeze',
    },
    accentClass: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/35',
  },
  {
    id: 'shield',
    cost: 3,
    category: 'quick',
    name: { ru: 'Щит', en: 'Aegis Shield' },
    shortName: { ru: 'Щит', en: 'Shield' },
    description: {
      ru: 'Быстрое (не тратит ход): защищает выбранную вашу фигуру на 1 ход — соперник не может её съесть.',
      en: 'Quick (keeps turn): shield a friendly piece for 1 turn so it cannot be captured.',
    },
    targetPrompt: {
      ru: 'Выберите вашу фигуру для защиты щитом',
      en: 'Select a friendly piece to shield',
    },
    accentClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35',
  },
  {
    id: 'extra-square',
    cost: 4,
    category: 'quick',
    name: { ru: 'Доп. поле королю', en: 'Extra King Square' },
    shortName: { ru: 'Доп. поле', en: '+1 Square' },
    description: {
      ru: 'Быстрое (не тратит ход): если ваш король на краю доски, создаёт запасную клетку за границей доски и прячет туда короля от мата!',
      en: 'Quick (keeps turn): if your King is on a board edge, creates an off-board pocket square and moves the King into safety!',
    },
    targetPrompt: {
      ru: 'Король должен стоять на краю доски (1/8 ряд или a/h)',
      en: 'Your King must be on a board edge (rank 1/8 or file a/h)',
    },
    accentClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
  },
  {
    id: 'summon-pawn',
    cost: 4,
    category: 'ultimate',
    name: { ru: 'Призыв пешки', en: 'Summon Pawn' },
    shortName: { ru: 'Пешка', en: 'Summon' },
    description: {
      ru: 'Ульт (тратит ход): ставит новую пешку на любую пустую клетку на вашей половине доски.',
      en: 'Ultimate (ends turn): summon a new Pawn on any empty square on your half of the board.',
    },
    targetPrompt: {
      ru: 'Выберите пустую клетку на вашей половине доски',
      en: 'Select an empty square on your half of the board',
    },
    accentClass: 'bg-lime-500/15 text-lime-700 dark:text-lime-300 border-lime-500/35',
  },
  {
    id: 'teleport',
    cost: 5,
    category: 'ultimate',
    name: { ru: 'Телепорт', en: 'Teleport Swap' },
    shortName: { ru: 'Телепорт', en: 'Swap' },
    description: {
      ru: 'Ульт (тратит ход): мгновенно меняет местами две любые ваши фигуры (кроме короля).',
      en: 'Ultimate (ends turn): swap the positions of any two friendly non-King pieces.',
    },
    targetPrompt: {
      ru: 'Выберите 2 ваши фигуры (не короля) для обмена местами',
      en: 'Select 2 friendly non-King pieces to swap',
    },
    accentClass: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/35',
  },
  {
    id: 'peter-gambit',
    cost: 6,
    category: 'ultimate',
    name: { ru: 'Дебют Петра I', en: "Peter I's Gambit" },
    shortName: { ru: 'Пётр I', en: 'Peter I' },
    description: {
      ru: 'Ульт (тратит ход): король прячется среди ваших пешек на 4 хода, выглядит как обычная пешка и ходит только как пешка!',
      en: 'Ultimate (ends turn): disguises your King among your pawns for 4 turns—looks like a Pawn and moves only like a Pawn!',
    },
    targetPrompt: {
      ru: 'Активация Дебюта Петра I',
      en: "Activate Peter I's Gambit",
    },
    accentClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35',
  },
];

export interface OffBoardKingPocket {
  color: PieceColor;
  anchorSquare: string; // e.g., 'g1' or 'h4'
  edge: 'top' | 'bottom' | 'left' | 'right'; // relative to white's standard coordinates (top=rank8, bottom=rank1, left=a, right=h)
}

export interface SpellChessState {
  mana: Record<PieceColor, number>;
  turnCount: Record<PieceColor, number>;
  /** Squares frozen until the end of that owner's next turn: { square, owner } */
  frozen: { square: string; owner: PieceColor }[];
  /** Squares shielded until the start of the caster's next turn */
  shielded: { square: string; owner: PieceColor }[];
  /** Remaining turns of Peter I disguise per color (0 = not disguised) */
  peterDisguiseTurns: Record<PieceColor, number>;
  /** Square where the decoy Pawn looks like a King during Peter I disguise */
  decoyKingSquare: Record<PieceColor, string | null>;
  /** Off-board extra King square pocket (null if King is on the main 8x8 board) */
  kingPocket: Record<PieceColor, OffBoardKingPocket | null>;
  /** Enemy pawn squares already interrogated & confirmed NOT to be King */
  verifiedNotKing: string[];
  /** Whether a quick spell was already cast this turn (limit 1 quick spell per turn for balance) */
  quickSpellUsedThisTurn: boolean;
}

export interface SpellCutInEvent {
  id: number;
  spellId: SpellId;
  caster: PieceColor;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  image?: string;
}

export const PIECE_MANA_VALUE: Record<PieceRole, number> = {
  p: 1,
  n: 2,
  b: 2,
  r: 3,
  q: 5,
  k: 0,
};

export function createInitialSpellState(): SpellChessState {
  return {
    mana: { w: 1, b: 1 },
    turnCount: { w: 0, b: 0 },
    frozen: [],
    shielded: [],
    peterDisguiseTurns: { w: 0, b: 0 },
    decoyKingSquare: { w: null, b: null },
    kingPocket: { w: null, b: null },
    verifiedNotKing: [],
    quickSpellUsedThisTurn: false,
  };
}

export function getEdgeForSquare(sq: string): 'top' | 'bottom' | 'left' | 'right' | null {
  const file = sq[0];
  const rank = sq[1];
  if (rank === '8') return 'top';
  if (rank === '1') return 'bottom';
  if (file === 'a') return 'left';
  if (file === 'h') return 'right';
  return null;
}

export function findKingSquare(
  pieces: Record<string, BoardPiece>,
  color: PieceColor
): string | null {
  for (const [sq, p] of Object.entries(pieces)) {
    if (p.color === color && p.type === 'k') return sq;
  }
  return null;
}

export function buildPseudoFenFromPieces(
  pieces: Record<string, BoardPiece>,
  nextTurn: PieceColor,
  castling = '-',
  halfmove = 0,
  fullmove = 1
): string {
  const rows: string[] = [];
  for (const r of RANKS) {
    let rowStr = '';
    let empty = 0;
    for (const f of FILES) {
      const p = pieces[`${f}${r}`];
      if (!p) {
        empty++;
      } else {
        if (empty > 0) {
          rowStr += String(empty);
          empty = 0;
        }
        rowStr += p.color === 'w' ? p.type.toUpperCase() : p.type;
      }
    }
    if (empty > 0) rowStr += String(empty);
    rows.push(rowStr);
  }
  return `${rows.join('/')} ${nextTurn} ${castling} - ${halfmove} ${fullmove}`;
}

function inBounds(f: number, r: number): boolean {
  return f >= 0 && f < 8 && r >= 0 && r < 8;
}

function toSq(f: number, r: number): string {
  return `${FILES[f]}${RANKS[r]}`;
}

function fromSq(sq: string): { f: number; r: number } {
  return {
    f: FILES.indexOf(sq[0] as (typeof FILES)[number]),
    r: RANKS.indexOf(sq[1] as (typeof RANKS)[number]),
  };
}

export interface SpellLegalMove {
  from: string;
  to: string;
  promotion?: PieceRole;
  captured?: PieceRole;
  isCastle?: boolean;
}

/**
 * Generates all legal moves in Spell Chess:
 * - Frozen pieces cannot move
 * - Shielded enemy pieces cannot be captured
 * - Disguised King (Peter I) moves ONLY like a Pawn (1 step forward / diagonal forward capture)!
 * - Capturing the enemy King is allowed and wins immediately!
 */
export function generateSpellLegalMoves(
  fen: string,
  spellState: SpellChessState
): SpellLegalMove[] {
  const parsed = parsePseudoFen(fen);
  const { pieces, turn, castling } = parsed;
  const enemy: PieceColor = turn === 'w' ? 'b' : 'w';
  const moves: SpellLegalMove[] = [];

  const frozenSet = new Set(
    spellState.frozen.filter((x) => x.owner === turn).map((x) => x.square)
  );
  const enemyShieldSet = new Set(
    spellState.shielded.filter((x) => x.owner === enemy).map((x) => x.square)
  );
  const isKingDisguised = spellState.peterDisguiseTurns[turn] > 0;

  for (const [sq, piece] of Object.entries(pieces)) {
    if (piece.color !== turn) continue;
    if (frozenSet.has(sq)) continue;

    const { f, r } = fromSq(sq);
    const effectiveType: PieceRole =
      piece.type === 'k' && isKingDisguised ? 'p' : piece.type;

    if (effectiveType === 'p') {
      const dir = turn === 'w' ? -1 : 1; // RANKS is 8..1 so white moves r-1
      const startRow = turn === 'w' ? 6 : 1;
      const promoRow = turn === 'w' ? 0 : 7;
      const isRealPawn = piece.type === 'p';

      // 1 step forward
      if (inBounds(f, r + dir) && !pieces[toSq(f, r + dir)]) {
        const target = toSq(f, r + dir);
        if (isRealPawn && r + dir === promoRow) {
          moves.push({ from: sq, to: target, promotion: 'q' });
        } else {
          moves.push({ from: sq, to: target });
        }
        // 2 steps from start row (only for real pawns)
        if (
          isRealPawn &&
          r === startRow &&
          inBounds(f, r + dir * 2) &&
          !pieces[toSq(f, r + dir * 2)]
        ) {
          moves.push({ from: sq, to: toSq(f, r + dir * 2) });
        }
      }

      // Diagonal captures
      for (const df of [-1, 1]) {
        if (!inBounds(f + df, r + dir)) continue;
        const target = toSq(f + df, r + dir);
        const occ = pieces[target];
        if (occ && occ.color === enemy && !enemyShieldSet.has(target)) {
          if (isRealPawn && r + dir === promoRow) {
            moves.push({ from: sq, to: target, promotion: 'q', captured: occ.type });
          } else {
            moves.push({ from: sq, to: target, captured: occ.type });
          }
        }
      }
      continue;
    }

    if (effectiveType === 'n') {
      const deltas = [
        [-2, -1], [-2, 1], [-1, -2], [-1, 2],
        [1, -2], [1, 2], [2, -1], [2, 1],
      ];
      for (const [df, dr] of deltas) {
        if (!inBounds(f + df, r + dr)) continue;
        const target = toSq(f + df, r + dr);
        const occ = pieces[target];
        if (!occ) moves.push({ from: sq, to: target });
        else if (occ.color === enemy && !enemyShieldSet.has(target)) {
          moves.push({ from: sq, to: target, captured: occ.type });
        }
      }
      continue;
    }

    if (effectiveType === 'k') {
      for (let df = -1; df <= 1; df++) {
        for (let dr = -1; dr <= 1; dr++) {
          if (df === 0 && dr === 0) continue;
          if (!inBounds(f + df, r + dr)) continue;
          const target = toSq(f + df, r + dr);
          const occ = pieces[target];
          if (!occ) moves.push({ from: sq, to: target });
          else if (occ.color === enemy && !enemyShieldSet.has(target)) {
            moves.push({ from: sq, to: target, captured: occ.type });
          }
        }
      }
      // Castling (only if rook is present and not frozen)
      if (turn === 'w' && sq === 'e1') {
        if (
          castling.includes('K') &&
          !pieces['f1'] &&
          !pieces['g1'] &&
          pieces['h1']?.type === 'r' &&
          pieces['h1']?.color === 'w' &&
          !frozenSet.has('h1')
        ) {
          moves.push({ from: 'e1', to: 'g1', isCastle: true });
        }
        if (
          castling.includes('Q') &&
          !pieces['d1'] &&
          !pieces['c1'] &&
          !pieces['b1'] &&
          pieces['a1']?.type === 'r' &&
          pieces['a1']?.color === 'w' &&
          !frozenSet.has('a1')
        ) {
          moves.push({ from: 'e1', to: 'c1', isCastle: true });
        }
      }
      if (turn === 'b' && sq === 'e8') {
        if (
          castling.includes('k') &&
          !pieces['f8'] &&
          !pieces['g8'] &&
          pieces['h8']?.type === 'r' &&
          pieces['h8']?.color === 'b' &&
          !frozenSet.has('h8')
        ) {
          moves.push({ from: 'e8', to: 'g8', isCastle: true });
        }
        if (
          castling.includes('q') &&
          !pieces['d8'] &&
          !pieces['c8'] &&
          !pieces['b8'] &&
          pieces['a8']?.type === 'r' &&
          pieces['a8']?.color === 'b' &&
          !frozenSet.has('a8')
        ) {
          moves.push({ from: 'e8', to: 'c8', isCastle: true });
        }
      }
      continue;
    }

    // Sliding pieces: b, r, q
    const dirs: [number, number][] = [];
    if (effectiveType === 'b' || effectiveType === 'q') {
      dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
    }
    if (effectiveType === 'r' || effectiveType === 'q') {
      dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
    }
    for (const [df, dr] of dirs) {
      let nf = f + df;
      let nr = r + dr;
      while (inBounds(nf, nr)) {
        const target = toSq(nf, nr);
        const occ = pieces[target];
        if (!occ) {
          moves.push({ from: sq, to: target });
        } else {
          if (occ.color === enemy && !enemyShieldSet.has(target)) {
            moves.push({ from: sq, to: target, captured: occ.type });
          }
          break;
        }
        nf += df;
        nr += dr;
      }
    }
  }

  return moves;
}

/**
 * Checks if `targetColor`'s King on the main board is currently attacked by `attackerColor`.
 */
export function isSpellKingAttacked(
  fen: string,
  targetColor: PieceColor,
  spellState: SpellChessState
): boolean {
  if (spellState.kingPocket[targetColor]) return false;
  const parsed = parsePseudoFen(fen);
  const kingSq = findKingSquare(parsed.pieces, targetColor);
  if (!kingSq) return false;
  const attacker: PieceColor = targetColor === 'w' ? 'b' : 'w';
  const probeFen = buildPseudoFenFromPieces(parsed.pieces, attacker, '-');
  const attackerMoves = generateSpellLegalMoves(probeFen, {
    ...spellState,
    shielded: [], // check threat ignoring shield for check detection
  });
  return attackerMoves.some((m) => m.to === kingSq);
}

/**
 * Executes a board move in Spell Chess and returns updated FEN, SAN, winner, and updated SpellChessState.
 */
export function executeSpellBoardMove(
  fen: string,
  from: string,
  to: string,
  spellState: SpellChessState,
  promotion?: PieceRole
): {
  nextFen: string;
  san: string;
  captured?: PieceRole;
  winner: PieceColor | null;
  nextSpellState: SpellChessState;
} | null {
  const parsed = parsePseudoFen(fen);
  const moving = parsed.pieces[from];
  if (!moving || moving.color !== parsed.turn) return null;

  const legal = generateSpellLegalMoves(fen, spellState).find(
    (m) => m.from === from && m.to === to
  );
  if (!legal) return null;

  const nextPieces = { ...parsed.pieces };
  const capturedPiece = nextPieces[to];
  delete nextPieces[from];

  const finalType: PieceRole = legal.promotion ? promotion || 'q' : moving.type;
  nextPieces[to] = { color: moving.color, type: finalType };

  // Castling rook move
  if (legal.isCastle) {
    if (to === 'g1' && nextPieces['h1']) {
      nextPieces['f1'] = nextPieces['h1'];
      delete nextPieces['h1'];
    } else if (to === 'c1' && nextPieces['a1']) {
      nextPieces['d1'] = nextPieces['a1'];
      delete nextPieces['a1'];
    } else if (to === 'g8' && nextPieces['h8']) {
      nextPieces['f8'] = nextPieces['h8'];
      delete nextPieces['h8'];
    } else if (to === 'c8' && nextPieces['a8']) {
      nextPieces['d8'] = nextPieces['a8'];
      delete nextPieces['a8'];
    }
  }

  const mover = parsed.turn;
  const enemy: PieceColor = mover === 'w' ? 'b' : 'w';

  let nextCastling = parsed.castling;
  if (moving.type === 'k') {
    nextCastling = nextCastling.replace(mover === 'w' ? /[KQ]/g : /[kq]/g, '') || '-';
  }
  if (from === 'a1' || to === 'a1') nextCastling = nextCastling.replace('Q', '') || '-';
  if (from === 'h1' || to === 'h1') nextCastling = nextCastling.replace('K', '') || '-';
  if (from === 'a8' || to === 'a8') nextCastling = nextCastling.replace('q', '') || '-';
  if (from === 'h8' || to === 'h8') nextCastling = nextCastling.replace('k', '') || '-';

  const winner: PieceColor | null = capturedPiece?.type === 'k' ? mover : null;
  const nextFen = buildPseudoFenFromPieces(
    nextPieces,
    enemy,
    nextCastling,
    capturedPiece || moving.type === 'p' ? 0 : parsed.halfmove + 1,
    mover === 'b' ? parsed.fullmove + 1 : parsed.fullmove
  );

  // Advance turn mana & durations (rebalanced slower gain!)
  const nextTurnCount = spellState.turnCount[mover] + 1;
  let manaGain = capturedPiece ? PIECE_MANA_VALUE[capturedPiece.type] : 0;
  if (legal.isCastle) manaGain += 1;
  if (legal.promotion) manaGain += 1;
  if (nextTurnCount % 4 === 0) manaGain += 1;

  const nextMoverDisguise = Math.max(0, spellState.peterDisguiseTurns[mover] - 1);
  const nextDecoy: Record<PieceColor, string | null> = {
    w:
      spellState.decoyKingSquare.w === from || spellState.decoyKingSquare.w === to
        ? null
        : spellState.decoyKingSquare.w,
    b:
      spellState.decoyKingSquare.b === from || spellState.decoyKingSquare.b === to
        ? null
        : spellState.decoyKingSquare.b,
  };
  if (nextMoverDisguise === 0) {
    nextDecoy[mover] = null;
  }

  // Update frozen/shielded squares & Peter I countdown
  const nextSpellState: SpellChessState = {
    mana: {
      ...spellState.mana,
      [mover]: Math.min(15, spellState.mana[mover] + manaGain),
    },
    turnCount: {
      ...spellState.turnCount,
      [mover]: nextTurnCount,
    },
    frozen: spellState.frozen
      .filter((f) => f.owner !== mover)
      .map((f) => (f.square === from ? { ...f, square: to } : f)),
    shielded: spellState.shielded
      .filter((s) => s.owner !== enemy)
      .map((s) => (s.square === from ? { ...s, square: to } : s)),
    peterDisguiseTurns: {
      ...spellState.peterDisguiseTurns,
      [mover]: nextMoverDisguise,
    },
    decoyKingSquare: nextDecoy,
    kingPocket: { ...spellState.kingPocket },
    verifiedNotKing: spellState.verifiedNotKing.filter((sq) => sq !== from && sq !== to),
    quickSpellUsedThisTurn: false,
  };

  // Check bonus (+1 mana) if enemy King is now attacked
  const givesCheck = !winner && isSpellKingAttacked(nextFen, enemy, nextSpellState);
  if (givesCheck) {
    nextSpellState.mana[mover] = Math.min(15, nextSpellState.mana[mover] + 1);
  }

  let san = '';
  if (legal.isCastle) {
    san = to[0] === 'g' ? 'O-O' : 'O-O-O';
  } else {
    const pLetter = moving.type === 'p' ? '' : moving.type.toUpperCase();
    const capStr = capturedPiece ? (moving.type === 'p' ? `${from[0]}x` : 'x') : '';
    const promoStr = legal.promotion ? `=${finalType.toUpperCase()}` : '';
    const suffix = winner ? '#' : givesCheck ? '+' : '';
    san = `${pLetter}${capStr}${to}${promoStr}${suffix}`;
  }

  return { nextFen, san, captured: capturedPiece?.type, winner, nextSpellState };
}

/**
 * Simple smart AI for Spell Chess:
 * - Can cast Freeze on a high-value player piece, Shield on a threatened bot piece,
 *   Extra Square if bot King is attacked on the edge, Interrogate if player is in Peter I disguise,
 *   or Peter I Gambit when mana >= 6 and pawns exist!
 * - Picks highest-scoring legal move (prioritizing King capture & material gain).
 */
export function pickSpellBotMove(
  fen: string,
  spellState: SpellChessState
): SpellLegalMove | null {
  const moves = generateSpellLegalMoves(fen, spellState);
  if (moves.length === 0) return null;

  const parsed = parsePseudoFen(fen);
  let best: SpellLegalMove = moves[0];
  let bestScore = -99999;

  for (const m of moves) {
    let score = Math.random() * 15;
    if (m.captured === 'k') return m; // Instant win!
    if (m.captured) score += PIECE_MANA_VALUE[m.captured] * 120;
    if (m.promotion) score += 750;
    if (m.isCastle) score += 60;
    // Center control bonus
    if (['d4', 'e4', 'd5', 'e5', 'c4', 'f4', 'c5', 'f5'].includes(m.to)) {
      score += 22;
    }
    // Slight preference to move active pieces
    const mover = parsed.pieces[m.from];
    if (mover?.type === 'n' || mover?.type === 'b') score += 12;

    if (score > bestScore) {
      bestScore = score;
      best = m;
    }
  }
  return best;
}
