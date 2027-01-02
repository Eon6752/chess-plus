import { BoardPiece, Language, PieceColor, PieceRole } from '../types/chess';
import { FILES, RANKS } from './fenEditor';
import { parsePseudoFen } from './variantEngine';

export type SpellId =
  | 'interrogate'
  | 'shield'
  | 'extra-square'
  | 'bombardment'
  | 'freeze'
  | 'summon-pawn'
  | 'teleport'
  | 'peter-gambit'
  | 'genghis-horde';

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
    name: { ru: 'Допрос КГБ', en: 'KGB Interrogate' },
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
    id: 'shield',
    cost: 3,
    category: 'quick',
    name: { ru: 'Щит Эгиды', en: 'Aegis Shield' },
    shortName: { ru: 'Щит', en: 'Shield' },
    description: {
      ru: 'Быстрое (не тратит ход): защищает выбранную вашу фигуру на 1 ход — соперник не может её съесть и бомба её не уничтожит.',
      en: 'Quick (keeps turn): shield a friendly piece for 1 turn — immune to captures and bombardment.',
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
      en: 'Quick (keeps turn): if your King is on a board edge, creates an off-board pocket square to dodge checkmate!',
    },
    targetPrompt: {
      ru: 'Король должен стоять на краю доски (1/8 ряд или a/h)',
      en: 'Your King must be on a board edge (rank 1/8 or file a/h)',
    },
    accentClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
  },
  {
    id: 'bombardment',
    cost: 4,
    category: 'quick',
    name: { ru: 'Бомбардировка', en: 'Bombardment' },
    shortName: { ru: 'Бомба', en: 'Bomb' },
    description: {
      ru: 'Быстрое (не тратит ход): помечает любую клетку — через 2 хода она взрывается и уничтожает любую фигуру (без щита), которая не успела уйти!',
      en: 'Quick (keeps turn): mark any square — in 2 turns it explodes and destroys any unshielded piece still on it!',
    },
    targetPrompt: {
      ru: 'Выберите любую клетку для авиаудара (взрыв через 2 хода)',
      en: 'Select any square to bombard (explodes in 2 turns)',
    },
    accentClass: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/35',
  },
  {
    id: 'freeze',
    cost: 5,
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
    cost: 8,
    category: 'ultimate',
    name: { ru: 'Дебют Петра I', en: "Peter I's Gambit" },
    shortName: { ru: 'Пётр I', en: 'Peter I' },
    description: {
      ru: 'Ульт (тратит ход): выберите вашу пешку — король меняется с ней местами и маскируется на 4 хода (а пешка выглядит как король!). Потайной король может ходить как обычный, но при некоролевском/нетипичном для пешки ходе раскрывает себя!',
      en: 'Ultimate (ends turn): pick one of your pawns to swap with your King for 4 turns (decoy King left behind). Hidden King can move normally, but non-pawn moves reveal him!',
    },
    targetPrompt: {
      ru: 'Выберите вашу пешку, с которой поменяется король',
      en: 'Pick a friendly pawn to swap with your King',
    },
    accentClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35',
  },
  {
    id: 'genghis-horde',
    cost: 9,
    category: 'ultimate',
    name: { ru: 'Дебют Чингисхана', en: "Genghis Khan's Horde" },
    shortName: { ru: 'Чингисхан', en: 'Genghis' },
    description: {
      ru: 'Ульт (тратит ход): призывает на 1 ход на всю вашу 3-ю линию (пустые клетки) до 8 боевых коней Орды!',
      en: 'Ultimate (ends turn): summons up to 8 temporary Horde Knights across all empty squares of your 3rd rank for 1 turn!',
    },
    targetPrompt: {
      ru: 'Активация Дебюта Чингисхана',
      en: "Activate Genghis Khan's Horde",
    },
    accentClass: 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-300 border-yellow-500/40',
  },
];

export interface OffBoardKingPocket {
  color: PieceColor;
  anchorSquare: string;
  edge: 'top' | 'bottom' | 'left' | 'right';
}

export interface PendingBomb {
  square: string;
  turnsLeft: number; // counts down on opponent's moves: 2 -> 1 -> 0 BOOM!
  caster: PieceColor;
}

export interface SpellChessState {
  mana: Record<PieceColor, number>;
  turnCount: Record<PieceColor, number>;
  frozen: { square: string; owner: PieceColor }[];
  shielded: { square: string; owner: PieceColor }[];
  peterDisguiseTurns: Record<PieceColor, number>;
  decoyKingSquare: Record<PieceColor, string | null>;
  kingPocket: Record<PieceColor, OffBoardKingPocket | null>;
  pendingBombs: PendingBomb[];
  tempHordeKnights: { square: string; owner: PieceColor }[];
  verifiedNotKing: string[];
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
    pendingBombs: [],
    tempHordeKnights: [],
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
  castling = 'KQkq',
  halfmove = 0,
  fullmove = 1,
  enPassant = '-'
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
  return `${rows.join('/')} ${nextTurn} ${castling} ${enPassant || '-'} ${halfmove} ${fullmove}`;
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
  isEnPassant?: boolean;
}

/**
 * Generates all legal moves in Spell Chess:
 * - Frozen pieces CANNOT move at all
 * - Shielded enemy pieces CANNOT be captured at all
 * - Disguised King (Peter I) CAN move like a normal King (all 8 squares),
 *   and if it makes a non-pawn move it reveals itself in executeSpellBoardMove!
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

  for (const [sq, piece] of Object.entries(pieces)) {
    if (piece.color !== turn) continue;
    if (frozenSet.has(sq)) continue;

    const { f, r } = fromSq(sq);

    if (piece.type === 'p') {
      const dir = turn === 'w' ? -1 : 1;
      const startRow = turn === 'w' ? 6 : 1;
      const promoRow = turn === 'w' ? 0 : 7;

      if (inBounds(f, r + dir) && !pieces[toSq(f, r + dir)]) {
        const target = toSq(f, r + dir);
        if (r + dir === promoRow) {
          moves.push({ from: sq, to: target, promotion: 'q' });
        } else {
          moves.push({ from: sq, to: target });
        }
        if (
          r === startRow &&
          inBounds(f, r + dir * 2) &&
          !pieces[toSq(f, r + dir * 2)]
        ) {
          moves.push({ from: sq, to: toSq(f, r + dir * 2) });
        }
      }

      for (const df of [-1, 1]) {
        if (!inBounds(f + df, r + dir)) continue;
        const target = toSq(f + df, r + dir);
        const occ = pieces[target];
        if (occ && occ.color === enemy && !enemyShieldSet.has(target)) {
          if (r + dir === promoRow) {
            moves.push({ from: sq, to: target, promotion: 'q', captured: occ.type });
          } else {
            moves.push({ from: sq, to: target, captured: occ.type });
          }
        } else if (
          !occ &&
          parsed.enPassant &&
          parsed.enPassant !== '-' &&
          target === parsed.enPassant
        ) {
          const epCapSq = toSq(f + df, r);
          const epVictim = pieces[epCapSq];
          if (
            epVictim &&
            epVictim.color === enemy &&
            epVictim.type === 'p' &&
            !enemyShieldSet.has(epCapSq)
          ) {
            moves.push({ from: sq, to: target, captured: 'p', isEnPassant: true });
          }
        }
      }
      continue;
    }

    if (piece.type === 'n') {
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

    if (piece.type === 'k') {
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
      if (turn === 'w' && sq === 'e1' && spellState.peterDisguiseTurns.w === 0) {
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
      if (turn === 'b' && sq === 'e8' && spellState.peterDisguiseTurns.b === 0) {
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

    const dirs: [number, number][] = [];
    if (piece.type === 'b' || piece.type === 'q') {
      dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
    }
    if (piece.type === 'r' || piece.type === 'q') {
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
    shielded: [],
  });
  return attackerMoves.some((m) => m.to === kingSq);
}

/**
 * Checks if a King move mimics a legal 1-step Pawn move (forward 1 or diagonal-forward capture).
 * If NOT, the disguised Peter I King reveals itself!
 */
function isPawnLikeKingMove(
  mover: PieceColor,
  from: string,
  to: string,
  isCapture: boolean
): boolean {
  const a = fromSq(from);
  const b = fromSq(to);
  const expectedDr = mover === 'w' ? -1 : 1;
  const dr = b.r - a.r;
  const df = Math.abs(b.f - a.f);
  if (dr !== expectedDr) return false;
  return isCapture ? df === 1 : df === 0;
}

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
  explodedSquares: string[];
  revealedPeterKing: boolean;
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
  let capturedPiece = nextPieces[to];
  if (legal.isEnPassant) {
    const epCapSq = `${to[0]}${from[1]}`;
    capturedPiece = nextPieces[epCapSq];
    delete nextPieces[epCapSq];
  }
  delete nextPieces[from];

  const finalType: PieceRole = legal.promotion ? promotion || 'q' : moving.type;
  nextPieces[to] = { color: moving.color, type: finalType };

  let nextEnPassant = '-';
  if (moving.type === 'p') {
    const fc = fromSq(from);
    const tc = fromSq(to);
    if (Math.abs(tc.r - fc.r) === 2) {
      nextEnPassant = toSq(fc.f, (fc.r + tc.r) / 2);
    }
  }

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

  // Update temporary Horde Knights: track if mover moved one, then expire mover's Horde Knights after mover's turn!
  const updatedHorde = spellState.tempHordeKnights
    .filter((hk) => hk.square !== to)
    .map((hk) => (hk.square === from ? { ...hk, square: to } : hk));

  const remainingHorde: { square: string; owner: PieceColor }[] = [];
  for (const hk of updatedHorde) {
    if (hk.owner === mover) {
      // Mover's 1-turn Genghis Horde Knights vanish after mover's turn completes!
      if (nextPieces[hk.square]?.color === mover && nextPieces[hk.square]?.type === 'n') {
        delete nextPieces[hk.square];
      }
    } else {
      remainingHorde.push(hk);
    }
  }

  // Update frozen/shielded squares
  const nextFrozen = spellState.frozen
    .filter((f) => f.owner !== mover && f.square !== to)
    .map((f) => (f.square === from ? { ...f, square: to } : f));
  const nextShielded = spellState.shielded
    .filter((s) => s.owner !== enemy && s.square !== to)
    .map((s) => (s.square === from ? { ...s, square: to } : s));

  // Tick Pending Bombardments cast by `enemy` (mover just had a turn to leave!)
  let winner: PieceColor | null = capturedPiece?.type === 'k' ? mover : null;
  const explodedSquares: string[] = [];
  const nextBombs: PendingBomb[] = [];
  const shieldSetNow = new Set(nextShielded.map((s) => s.square));

  for (const b of spellState.pendingBombs) {
    if (b.caster === enemy) {
      const nextLeft = b.turnsLeft - 1;
      if (nextLeft <= 0) {
        explodedSquares.push(b.square);
        const victim = nextPieces[b.square];
        if (victim && !shieldSetNow.has(b.square)) {
          delete nextPieces[b.square];
          if (victim.type === 'k' && !winner) {
            winner = victim.color === 'w' ? 'b' : 'w';
          }
        }
      } else {
        nextBombs.push({ ...b, turnsLeft: nextLeft });
      }
    } else {
      nextBombs.push(b);
    }
  }

  // Check if Peter I disguised King revealed itself by making a non-pawn move
  let nextMoverDisguise = Math.max(0, spellState.peterDisguiseTurns[mover] - 1);
  let revealedPeterKing = false;
  if (
    moving.type === 'k' &&
    spellState.peterDisguiseTurns[mover] > 0 &&
    !isPawnLikeKingMove(mover, from, to, Boolean(capturedPiece))
  ) {
    nextMoverDisguise = 0;
    revealedPeterKing = true;
  }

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

  const nextFen = buildPseudoFenFromPieces(
    nextPieces,
    enemy,
    nextCastling,
    capturedPiece || moving.type === 'p' ? 0 : parsed.halfmove + 1,
    mover === 'b' ? parsed.fullmove + 1 : parsed.fullmove,
    nextEnPassant
  );

  const nextTurnCount = spellState.turnCount[mover] + 1;
  let manaGain = capturedPiece ? PIECE_MANA_VALUE[capturedPiece.type] : 0;
  if (legal.isCastle) manaGain += 1;
  if (legal.promotion) manaGain += 1;
  if (nextTurnCount % 4 === 0) manaGain += 1;

  const nextSpellState: SpellChessState = {
    mana: {
      ...spellState.mana,
      [mover]: Math.min(15, spellState.mana[mover] + manaGain),
    },
    turnCount: {
      ...spellState.turnCount,
      [mover]: nextTurnCount,
    },
    frozen: nextFrozen,
    shielded: nextShielded,
    peterDisguiseTurns: {
      ...spellState.peterDisguiseTurns,
      [mover]: nextMoverDisguise,
    },
    decoyKingSquare: nextDecoy,
    kingPocket: { ...spellState.kingPocket },
    pendingBombs: nextBombs,
    tempHordeKnights: remainingHorde,
    verifiedNotKing: spellState.verifiedNotKing.filter((sq) => sq !== from && sq !== to),
    quickSpellUsedThisTurn: false,
  };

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

  return {
    nextFen,
    san,
    captured: capturedPiece?.type,
    winner,
    explodedSquares,
    revealedPeterKing,
    nextSpellState,
  };
}

const EVAL_PIECE_VAL: Record<PieceRole, number> = {
  p: 100,
  n: 325,
  b: 340,
  r: 510,
  q: 920,
  k: 20000,
};

function evaluateSpellPosition(
  fen: string,
  spellState: SpellChessState,
  perspective: PieceColor
): number {
  const parsed = parsePseudoFen(fen);
  let score = 0;

  const urgentBombs = new Set(
    spellState.pendingBombs
      .filter((b) => b.turnsLeft <= 1)
      .map((b) => b.square)
  );
  const allBombs = new Set(spellState.pendingBombs.map((b) => b.square));
  const frozenSet = new Set(spellState.frozen.map((f) => f.square));
  const shieldedSet = new Set(spellState.shielded.map((s) => s.square));

  let hasMyKing = Boolean(spellState.kingPocket[perspective]);
  const opp: PieceColor = perspective === 'w' ? 'b' : 'w';
  let hasOppKing = Boolean(spellState.kingPocket[opp]);

  for (const [sq, p] of Object.entries(parsed.pieces)) {
    const sign = p.color === perspective ? 1 : -1;
    if (p.type === 'k') {
      if (p.color === perspective) hasMyKing = true;
      else hasOppKing = true;
    }

    let val = EVAL_PIECE_VAL[p.type];
    const { f, r } = fromSq(sq);
    const centerDist = Math.abs(3.5 - f) + Math.abs(3.5 - r);

    if (p.type === 'p') {
      // Reward advancing pawns toward promotion
      const advance = p.color === 'w' ? 6 - r : r - 1;
      val += advance * 14 + (f >= 2 && f <= 5 ? 12 : 0);
    } else if (p.type === 'n' || p.type === 'b') {
      // Reward active central minor pieces, penalize back rank
      val += Math.round((5 - centerDist) * 10);
      const backRank = p.color === 'w' ? 7 : 0;
      if (r === backRank) val -= 22;
    } else if (p.type === 'q') {
      val += Math.round((4 - centerDist) * 4);
    } else if (p.type === 'k') {
      // Encourage safe castled king corners in middlegame
      const backRank = p.color === 'w' ? 7 : 0;
      if (r === backRank && (f <= 2 || f >= 6)) val += 35;
      else if (r >= 2 && r <= 5) val -= 45;
    }

    if (frozenSet.has(sq)) val -= Math.round(EVAL_PIECE_VAL[p.type] * 0.25);
    if (shieldedSet.has(sq)) val += 45;
    if (urgentBombs.has(sq) && !shieldedSet.has(sq)) {
      val -= p.type === 'k' ? 6000 : Math.round(EVAL_PIECE_VAL[p.type] * 0.85);
    } else if (allBombs.has(sq) && !shieldedSet.has(sq)) {
      val -= p.type === 'k' ? 400 : 80;
    }

    score += sign * val;
  }

  if (!hasMyKing) return -25000;
  if (!hasOppKing) return 25000;

  score += (spellState.mana[perspective] - spellState.mana[opp]) * 18;
  return score;
}

function orderSpellMoves(moves: SpellLegalMove[]): SpellLegalMove[] {
  return [...moves].sort((a, b) => {
    const scoreA =
      (a.captured ? EVAL_PIECE_VAL[a.captured] * 10 : 0) +
      (a.promotion ? 8500 : 0) +
      (a.isCastle ? 120 : 0);
    const scoreB =
      (b.captured ? EVAL_PIECE_VAL[b.captured] * 10 : 0) +
      (b.promotion ? 8500 : 0) +
      (b.isCastle ? 120 : 0);
    return scoreB - scoreA;
  });
}

/**
 * Strong Tactical Spell Chess AI (Alpha-Beta Minimax: 3-ply for Archmage, 2-ply for standard bots).
 * Never hangs its King, avoids bomb blasts, sees 2-3 ply captures & defenses!
 */
export function pickSpellBotMove(
  fen: string,
  spellState: SpellChessState,
  isArchmage = false
): SpellLegalMove | null {
  const rawMoves = generateSpellLegalMoves(fen, spellState);
  if (rawMoves.length === 0) return null;

  // Immediate King capture = instant win!
  const instantWin = rawMoves.find((m) => m.captured === 'k');
  if (instantWin) return instantWin;

  const parsed = parsePseudoFen(fen);
  const botCol = parsed.turn;
  const maxDepth = isArchmage ? 3 : 2;
  const deadline = Date.now() + (isArchmage ? 140 : 60);

  const negamax = (
    curFen: string,
    curSpell: SpellChessState,
    depth: number,
    alpha: number,
    beta: number,
    color: PieceColor
  ): number => {
    if (depth === 0 || Date.now() > deadline) {
      return evaluateSpellPosition(curFen, curSpell, color);
    }

    const moves = orderSpellMoves(generateSpellLegalMoves(curFen, curSpell));
    if (moves.length === 0) {
      return evaluateSpellPosition(curFen, curSpell, color);
    }

    let bestVal = -999999;
    const nextColor: PieceColor = color === 'w' ? 'b' : 'w';
    // At leaf-adjacent depth, cap branching to top tactical + positional moves to stay fast
    const limit = depth === 1 ? Math.min(moves.length, 24) : moves.length;

    for (let i = 0; i < limit; i++) {
      const m = moves[i];
      if (m.captured === 'k') {
        return 25000 + depth * 100;
      }
      const res = executeSpellBoardMove(curFen, m.from, m.to, curSpell, m.promotion);
      if (!res) continue;

      let val: number;
      if (res.winner === color) {
        val = 25000 + depth * 100;
      } else if (res.winner === nextColor) {
        val = -25000 - depth * 100;
      } else {
        val = -negamax(res.nextFen, res.nextSpellState, depth - 1, -beta, -alpha, nextColor);
      }

      if (val > bestVal) bestVal = val;
      if (val > alpha) alpha = val;
      if (alpha >= beta) break;
    }
    return bestVal;
  };

  const orderedRoot = orderSpellMoves(rawMoves);
  let bestMove = orderedRoot[0];
  let bestScore = -999999;
  const oppCol: PieceColor = botCol === 'w' ? 'b' : 'w';

  for (const m of orderedRoot) {
    const res = executeSpellBoardMove(fen, m.from, m.to, spellState, m.promotion);
    if (!res) continue;

    let score: number;
    if (res.winner === botCol) {
      return m;
    } else if (res.winner === oppCol) {
      score = -25000;
    } else {
      score = -negamax(
        res.nextFen,
        res.nextSpellState,
        maxDepth - 1,
        -999999,
        -bestScore + 40,
        oppCol
      );
    }

    // Tiny jitter only among near-equal moves so games stay varied without blundering
    score += Math.random() * (isArchmage ? 4 : 14);

    if (score > bestScore) {
      bestScore = score;
      bestMove = m;
    }
  }

  return bestMove;
}
