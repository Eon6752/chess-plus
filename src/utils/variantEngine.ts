import { Chess } from 'chess.js';
import {
  BoardPiece,
  PieceColor,
  PieceRole,
  SerializedMove,
} from '../types/chess';
import { FILES, RANKS } from './fenEditor';

export const HILL_SQUARES = new Set(['d4', 'e4', 'd5', 'e5']);

export interface PseudoBoardState {
  pieces: Record<string, BoardPiece>;
  turn: PieceColor;
  castling: string;
  enPassant: string;
  halfmove: number;
  fullmove: number;
}

export interface PseudoMove {
  from: string;
  to: string;
  piece: PieceRole;
  color: PieceColor;
  captured?: PieceRole;
  promotion?: PieceRole;
  isCastleKingSide?: boolean;
  isCastleQueenSide?: boolean;
  isEnPassant?: boolean;
  san: string;
}

const VALID_ROLES = new Set<PieceRole>(['p', 'n', 'b', 'r', 'q', 'k']);

function coordsToSquare(col: number, row: number): string | null {
  if (col < 0 || col > 7 || row < 0 || row > 7) return null;
  return `${FILES[col]}${RANKS[row]}`;
}

function squareToCoords(square: string): { col: number; row: number } {
  return {
    col: FILES.indexOf(square[0] as (typeof FILES)[number]),
    row: RANKS.indexOf(square[1] as (typeof RANKS)[number]),
  };
}

export function parsePseudoFen(fen: string): PseudoBoardState {
  const parts = fen.trim().split(/\s+/);
  const rows = (parts[0] || '8/8/8/8/8/8/8/8').split('/');
  const pieces: Record<string, BoardPiece> = {};

  for (let r = 0; r < 8; r++) {
    const rowStr = rows[r] || '8';
    let col = 0;
    for (const ch of rowStr) {
      if (ch >= '1' && ch <= '8') {
        col += Number(ch);
      } else {
        const lower = ch.toLowerCase() as PieceRole;
        if (VALID_ROLES.has(lower) && col < 8) {
          pieces[`${FILES[col]}${RANKS[r]}`] = {
            color: ch === ch.toUpperCase() ? 'w' : 'b',
            type: lower,
          };
        }
        col += 1;
      }
    }
  }

  return {
    pieces,
    turn: parts[1] === 'b' ? 'b' : 'w',
    castling: parts[2] || '-',
    enPassant: parts[3] || '-',
    halfmove: Number(parts[4]) || 0,
    fullmove: Number(parts[5]) || 1,
  };
}

export function serializePseudoFen(state: PseudoBoardState): string {
  const rows: string[] = [];
  for (let r = 0; r < 8; r++) {
    let rowStr = '';
    let empty = 0;
    for (let c = 0; c < 8; c++) {
      const p = state.pieces[`${FILES[c]}${RANKS[r]}`];
      if (!p) {
        empty += 1;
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

  return `${rows.join('/')} ${state.turn} ${state.castling || '-'} ${
    state.enPassant || '-'
  } ${state.halfmove} ${state.fullmove}`;
}

export function checkMissingKingWinner(
  pieces: Record<string, BoardPiece>
): PieceColor | null {
  let hasWhiteKing = false;
  let hasBlackKing = false;
  for (const p of Object.values(pieces)) {
    if (p.type === 'k') {
      if (p.color === 'w') hasWhiteKing = true;
      else hasBlackKing = true;
    }
  }
  if (!hasWhiteKing && !hasBlackKing) return null;
  if (!hasBlackKing) return 'w';
  if (!hasWhiteKing) return 'b';
  return null;
}

function buildPseudoSan(
  piece: PieceRole,
  from: string,
  to: string,
  captured?: PieceRole,
  promotion?: PieceRole,
  castleK?: boolean,
  castleQ?: boolean
): string {
  if (castleK) return 'O-O';
  if (castleQ) return 'O-O-O';
  let san = '';
  if (piece === 'p') {
    san = captured ? `${from[0]}x${to}` : to;
  } else {
    san = `${piece.toUpperCase()}${captured ? 'x' : ''}${to}`;
  }
  if (promotion) {
    san += `=${promotion.toUpperCase()}`;
  }
  if (captured === 'k') {
    san += '#';
  }
  return san;
}

/**
 * Generates all pseudo-legal moves for Fog of War (no check restriction — Kings can be captured!).
 */
export function generateFogLegalMoves(fen: string): PseudoMove[] {
  const state = parsePseudoFen(fen);
  if (checkMissingKingWinner(state.pieces) !== null) return [];

  const moves: PseudoMove[] = [];
  const side = state.turn;

  const pushMove = (m: Omit<PseudoMove, 'san'>) => {
    moves.push({
      ...m,
      san: buildPseudoSan(
        m.piece,
        m.from,
        m.to,
        m.captured,
        m.promotion,
        m.isCastleKingSide,
        m.isCastleQueenSide
      ),
    });
  };

  for (const [sq, p] of Object.entries(state.pieces)) {
    if (p.color !== side) continue;
    const { col, row } = squareToCoords(sq);

    if (p.type === 'p') {
      const dir = side === 'w' ? -1 : 1;
      const startRow = side === 'w' ? 6 : 1;
      const promoRow = side === 'w' ? 0 : 7;

      // Forward 1
      const fwd1 = coordsToSquare(col, row + dir);
      if (fwd1 && !state.pieces[fwd1]) {
        if (row + dir === promoRow) {
          for (const pr of ['q', 'r', 'b', 'n'] as PieceRole[]) {
            pushMove({ from: sq, to: fwd1, piece: 'p', color: side, promotion: pr });
          }
        } else {
          pushMove({ from: sq, to: fwd1, piece: 'p', color: side });
          // Forward 2
          if (row === startRow) {
            const fwd2 = coordsToSquare(col, row + dir * 2);
            if (fwd2 && !state.pieces[fwd2]) {
              pushMove({ from: sq, to: fwd2, piece: 'p', color: side });
            }
          }
        }
      }

      // Diagonal captures & En Passant
      for (const dc of [-1, 1]) {
        const capSq = coordsToSquare(col + dc, row + dir);
        if (!capSq) continue;
        const target = state.pieces[capSq];
        if (target && target.color !== side) {
          if (row + dir === promoRow) {
            for (const pr of ['q', 'r', 'b', 'n'] as PieceRole[]) {
              pushMove({
                from: sq,
                to: capSq,
                piece: 'p',
                color: side,
                captured: target.type,
                promotion: pr,
              });
            }
          } else {
            pushMove({
              from: sq,
              to: capSq,
              piece: 'p',
              color: side,
              captured: target.type,
            });
          }
        } else if (state.enPassant !== '-' && capSq === state.enPassant) {
          pushMove({
            from: sq,
            to: capSq,
            piece: 'p',
            color: side,
            captured: 'p',
            isEnPassant: true,
          });
        }
      }
    } else if (p.type === 'n') {
      const jumps = [
        [-2, -1],
        [-2, 1],
        [-1, -2],
        [-1, 2],
        [1, -2],
        [1, 2],
        [2, -1],
        [2, 1],
      ];
      for (const [dr, dc] of jumps) {
        const tSq = coordsToSquare(col + dc, row + dr);
        if (!tSq) continue;
        const occ = state.pieces[tSq];
        if (!occ || occ.color !== side) {
          pushMove({
            from: sq,
            to: tSq,
            piece: 'n',
            color: side,
            captured: occ?.type,
          });
        }
      }
    } else if (p.type === 'k') {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const tSq = coordsToSquare(col + dc, row + dr);
          if (!tSq) continue;
          const occ = state.pieces[tSq];
          if (!occ || occ.color !== side) {
            pushMove({
              from: sq,
              to: tSq,
              piece: 'k',
              color: side,
              captured: occ?.type,
            });
          }
        }
      }

      // Fog of War Castling (allowed whenever path is empty & rights remain)
      if (side === 'w' && sq === 'e1') {
        if (
          state.castling.includes('K') &&
          !state.pieces['f1'] &&
          !state.pieces['g1'] &&
          state.pieces['h1']?.color === 'w' &&
          state.pieces['h1']?.type === 'r'
        ) {
          pushMove({
            from: 'e1',
            to: 'g1',
            piece: 'k',
            color: 'w',
            isCastleKingSide: true,
          });
        }
        if (
          state.castling.includes('Q') &&
          !state.pieces['d1'] &&
          !state.pieces['c1'] &&
          !state.pieces['b1'] &&
          state.pieces['a1']?.color === 'w' &&
          state.pieces['a1']?.type === 'r'
        ) {
          pushMove({
            from: 'e1',
            to: 'c1',
            piece: 'k',
            color: 'w',
            isCastleQueenSide: true,
          });
        }
      } else if (side === 'b' && sq === 'e8') {
        if (
          state.castling.includes('k') &&
          !state.pieces['f8'] &&
          !state.pieces['g8'] &&
          state.pieces['h8']?.color === 'b' &&
          state.pieces['h8']?.type === 'r'
        ) {
          pushMove({
            from: 'e8',
            to: 'g8',
            piece: 'k',
            color: 'b',
            isCastleKingSide: true,
          });
        }
        if (
          state.castling.includes('q') &&
          !state.pieces['d8'] &&
          !state.pieces['c8'] &&
          !state.pieces['b8'] &&
          state.pieces['a8']?.color === 'b' &&
          state.pieces['a8']?.type === 'r'
        ) {
          pushMove({
            from: 'e8',
            to: 'c8',
            piece: 'k',
            color: 'b',
            isCastleQueenSide: true,
          });
        }
      }
    } else {
      // Sliding pieces: b, r, q
      const dirs: [number, number][] = [];
      if (p.type === 'b' || p.type === 'q') {
        dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
      }
      if (p.type === 'r' || p.type === 'q') {
        dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
      }
      for (const [dr, dc] of dirs) {
        let cr = row + dr;
        let cc = col + dc;
        while (cr >= 0 && cr <= 7 && cc >= 0 && cc <= 7) {
          const tSq = `${FILES[cc]}${RANKS[cr]}`;
          const occ = state.pieces[tSq];
          if (!occ) {
            pushMove({ from: sq, to: tSq, piece: p.type, color: side });
          } else {
            if (occ.color !== side) {
              pushMove({
                from: sq,
                to: tSq,
                piece: p.type,
                color: side,
                captured: occ.type,
              });
            }
            break;
          }
          cr += dr;
          cc += dc;
        }
      }
    }
  }

  return moves;
}

export function executeFogMove(
  fen: string,
  from: string,
  to: string,
  promotion?: PieceRole
): {
  nextFen: string;
  move: PseudoMove;
  kingCapturedBy: PieceColor | null;
} | null {
  const legal = generateFogLegalMoves(fen);
  const matched = legal.find(
    (m) =>
      m.from === from &&
      m.to === to &&
      (!m.promotion || m.promotion === (promotion || 'q'))
  );
  if (!matched) return null;

  const state = parsePseudoFen(fen);
  const nextPieces = { ...state.pieces };
  const moving = nextPieces[from];
  if (!moving) return null;

  delete nextPieces[from];

  if (matched.isEnPassant) {
    const { col: toCol } = squareToCoords(to);
    const { row: fromRow } = squareToCoords(from);
    const epVictimSq = coordsToSquare(toCol, fromRow);
    if (epVictimSq) delete nextPieces[epVictimSq];
  }

  if (matched.isCastleKingSide) {
    const rank = moving.color === 'w' ? '1' : '8';
    delete nextPieces[`h${rank}`];
    nextPieces[`f${rank}`] = { color: moving.color, type: 'r' };
  } else if (matched.isCastleQueenSide) {
    const rank = moving.color === 'w' ? '1' : '8';
    delete nextPieces[`a${rank}`];
    nextPieces[`d${rank}`] = { color: moving.color, type: 'r' };
  }

  nextPieces[to] = {
    color: moving.color,
    type: matched.promotion || moving.type,
  };

  // Update castling flags
  let castling = state.castling === '-' ? '' : state.castling;
  if (from === 'e1' || to === 'e1') castling = castling.replace('K', '').replace('Q', '');
  if (from === 'h1' || to === 'h1') castling = castling.replace('K', '');
  if (from === 'a1' || to === 'a1') castling = castling.replace('Q', '');
  if (from === 'e8' || to === 'e8') castling = castling.replace('k', '').replace('q', '');
  if (from === 'h8' || to === 'h8') castling = castling.replace('k', '');
  if (from === 'a8' || to === 'a8') castling = castling.replace('q', '');

  // Update enPassant square
  let enPassant = '-';
  if (moving.type === 'p') {
    const fromR = squareToCoords(from).row;
    const toR = squareToCoords(to).row;
    if (Math.abs(toR - fromR) === 2) {
      const midSq = coordsToSquare(squareToCoords(from).col, (fromR + toR) / 2);
      if (midSq) enPassant = midSq;
    }
  }

  const nextState: PseudoBoardState = {
    pieces: nextPieces,
    turn: state.turn === 'w' ? 'b' : 'w',
    castling: castling || '-',
    enPassant,
    halfmove: matched.captured || moving.type === 'p' ? 0 : state.halfmove + 1,
    fullmove: state.turn === 'b' ? state.fullmove + 1 : state.fullmove,
  };

  const kingCapturedBy = checkMissingKingWinner(nextPieces);
  return {
    nextFen: serializePseudoFen(nextState),
    move: matched,
    kingCapturedBy,
  };
}

/**
 * Computes the exact set of visible squares for `viewerColor` in Fog of War:
 * - Own pieces' squares
 * - All squares attacked ("битые клетки") by `viewerColor`'s pieces (including pawn diagonals & ray blockers)
 * - Unblocked legal move targets (pawn forward steps, castling targets)
 */
export function computeFogVisibleSquares(
  fen: string,
  viewerColor: PieceColor
): Set<string> {
  const state = parsePseudoFen(fen);
  const visible = new Set<string>();

  for (const [sq, p] of Object.entries(state.pieces)) {
    if (p.color !== viewerColor) continue;
    visible.add(sq);
    const { col, row } = squareToCoords(sq);

    if (p.type === 'p') {
      const dir = viewerColor === 'w' ? -1 : 1;
      const startRow = viewerColor === 'w' ? 6 : 1;

      // Attacked diagonal squares ("битые клетки") are ALWAYS visible!
      for (const dc of [-1, 1]) {
        const diag = coordsToSquare(col + dc, row + dir);
        if (diag) visible.add(diag);
      }

      // Forward step squares are visible ONLY if unblocked (legal destination)
      const fwd1 = coordsToSquare(col, row + dir);
      if (fwd1 && !state.pieces[fwd1]) {
        visible.add(fwd1);
        if (row === startRow) {
          const fwd2 = coordsToSquare(col, row + dir * 2);
          if (fwd2 && !state.pieces[fwd2]) visible.add(fwd2);
        }
      }
    } else if (p.type === 'n') {
      const jumps = [
        [-2, -1],
        [-2, 1],
        [-1, -2],
        [-1, 2],
        [1, -2],
        [1, 2],
        [2, -1],
        [2, 1],
      ];
      for (const [dr, dc] of jumps) {
        const tSq = coordsToSquare(col + dc, row + dr);
        if (tSq) visible.add(tSq);
      }
    } else if (p.type === 'k') {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const tSq = coordsToSquare(col + dc, row + dr);
          if (tSq) visible.add(tSq);
        }
      }
    } else {
      const dirs: [number, number][] = [];
      if (p.type === 'b' || p.type === 'q') {
        dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
      }
      if (p.type === 'r' || p.type === 'q') {
        dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
      }
      for (const [dr, dc] of dirs) {
        let cr = row + dr;
        let cc = col + dc;
        while (cr >= 0 && cr <= 7 && cc >= 0 && cc <= 7) {
          const tSq = `${FILES[cc]}${RANKS[cr]}`;
          visible.add(tSq);
          if (state.pieces[tSq]) break; // Ray stops at first occupied square (revealing it!)
          cr += dr;
          cc += dc;
        }
      }
    }
  }

  return visible;
}

const FOG_VALUES: Record<PieceRole, number> = {
  p: 100,
  n: 320,
  b: 335,
  r: 500,
  q: 920,
  k: 80000,
};

function evalFogState(fen: string, perspective: PieceColor): number {
  const state = parsePseudoFen(fen);
  const winner = checkMissingKingWinner(state.pieces);
  if (winner) return winner === perspective ? 99999 : -99999;

  let score = 0;
  for (const [sq, p] of Object.entries(state.pieces)) {
    let val = FOG_VALUES[p.type];
    if (HILL_SQUARES.has(sq) && p.type !== 'k') val += 24;
    score += p.color === perspective ? val : -val;
  }
  return score;
}

/**
 * Tactical King-Hunting Bot for Fog of War (plays at Novice / Club / Master / Aggressive levels).
 */
export function pickFogBotMove(
  fen: string,
  botId: string
): { from: string; to: string; promotion?: PieceRole } | null {
  const moves = generateFogLegalMoves(fen);
  if (moves.length === 0) return null;

  // 1. Always take the enemy King immediately if available!
  const kingCap = moves.find((m) => m.captured === 'k');
  if (kingCap) {
    return { from: kingCap.from, to: kingCap.to, promotion: kingCap.promotion };
  }

  if (botId === 'novice-bot') {
    const caps = moves.filter((m) => m.captured);
    if (caps.length > 0 && Math.random() < 0.5) {
      const c = caps[Math.floor(Math.random() * caps.length)];
      return { from: c.from, to: c.to, promotion: c.promotion };
    }
    const r = moves[Math.floor(Math.random() * moves.length)];
    return { from: r.from, to: r.to, promotion: r.promotion };
  }

  const myColor = parsePseudoFen(fen).turn;
  const ordered = [...moves].sort((a, b) => {
    const sa = (a.captured ? FOG_VALUES[a.captured] : 0) + (a.promotion ? 800 : 0);
    const sb = (b.captured ? FOG_VALUES[b.captured] : 0) + (b.promotion ? 800 : 0);
    return sb - sa;
  });

  let best = ordered[0];
  let bestScore = -Infinity;

  for (const m of ordered) {
    const step1 = executeFogMove(fen, m.from, m.to, m.promotion);
    if (!step1) continue;
    if (step1.kingCapturedBy === myColor) {
      return { from: m.from, to: m.to, promotion: m.promotion };
    }

    const oppMoves = generateFogLegalMoves(step1.nextFen);
    let worstReply = Infinity;

    // Check if opponent can capture our King or win heavy material on next move
    const oppTakesKing = oppMoves.find((om) => om.captured === 'k');
    if (oppTakesKing) {
      worstReply = -95000;
    } else {
      for (const om of oppMoves) {
        const step2 = executeFogMove(step1.nextFen, om.from, om.to, om.promotion);
        if (!step2) continue;
        const s = evalFogState(step2.nextFen, myColor);
        if (s < worstReply) worstReply = s;
        if (worstReply <= bestScore) break;
      }
    }

    const visionBonus =
      botId === 'berserk-ai' && m.captured ? 35 : (Math.random() - 0.5) * 10;
    if (worstReply + visionBonus > bestScore) {
      bestScore = worstReply + visionBonus;
      best = m;
    }
  }

  return { from: best.from, to: best.to, promotion: best.promotion };
}

/**
 * Checks if either King sits on d4, e4, d5, e5 in King of the Hill mode.
 */
export function checkKingOfTheHillWinner(
  pieces: Record<string, BoardPiece>
): PieceColor | null {
  for (const sq of HILL_SQUARES) {
    const p = pieces[sq];
    if (p && p.type === 'k') return p.color;
  }
  return null;
}

/**
 * Counts how many checks White and Black have delivered so far in Three-Check mode.
 */
export function countChecksDelivered(moves: SerializedMove[]): {
  w: number;
  b: number;
} {
  let w = 0;
  let b = 0;
  for (let i = 0; i < moves.length; i++) {
    const san = moves[i].san || '';
    if (san.includes('+') || san.includes('#')) {
      if (i % 2 === 0) w += 1;
      else b += 1;
    }
  }
  return { w, b };
}

/**
 * Generates a valid Fischer Random (Chess960) starting FEN.
 */
export function generateChess960Fen(): string {
  const rank: (PieceRole | null)[] = Array(8).fill(null);

  // 1. Dark-square bishop (indices 0, 2, 4, 6 on rank 1 -> a1, c1, e1, g1)
  const darkSquares = [0, 2, 4, 6];
  rank[darkSquares[Math.floor(Math.random() * 4)]] = 'b';

  // 2. Light-square bishop (indices 1, 3, 5, 7)
  const lightSquares = [1, 3, 5, 7];
  rank[lightSquares[Math.floor(Math.random() * 4)]] = 'b';

  // 3. Queen on one of 6 remaining empty squares
  const emptyAfterBishops = () =>
    rank.map((v, idx) => (v === null ? idx : -1)).filter((idx) => idx >= 0);

  let rem = emptyAfterBishops();
  rank[rem[Math.floor(Math.random() * rem.length)]] = 'q';

  // 4. Two Knights on 5 remaining squares
  rem = emptyAfterBishops();
  rank[rem[Math.floor(Math.random() * rem.length)]] = 'n';
  rem = emptyAfterBishops();
  rank[rem[Math.floor(Math.random() * rem.length)]] = 'n';

  // 5. Remaining 3 squares MUST be Rook - King - Rook so King is between both Rooks!
  rem = emptyAfterBishops();
  rank[rem[0]] = 'r';
  rank[rem[1]] = 'k';
  rank[rem[2]] = 'r';

  const blackBack = rank.join('');
  const whiteBack = blackBack.toUpperCase();
  // Castling rights '-' when rooks/king aren't on standard e1/a1/h1 so standard chess.js validates cleanly
  const standardHome = blackBack === 'rnbqkbnr';
  return `${blackBack}/pppppppp/8/8/8/8/PPPPPPPP/${whiteBack} w ${
    standardHome ? 'KQkq' : '-'
  } - 0 1`;
}

/**
 * Variant-aware Bot Move Picker for King of the Hill and Three-Check!
 */
export function pickVariantBotMove(
  fen: string,
  modeId: 'king-of-the-hill' | 'three-check',
  currentChecks: { w: number; b: number }
): { from: string; to: string; promotion?: PieceRole } | null {
  try {
    const game = new Chess(fen);
    const moves = game.moves({ verbose: true });
    if (moves.length === 0) return null;

    const myColor = game.turn();

    // Instant win checks!
    for (const m of moves) {
      if (modeId === 'king-of-the-hill' && m.piece === 'k' && HILL_SQUARES.has(m.to)) {
        return { from: m.from, to: m.to, promotion: m.promotion };
      }
      if (
        modeId === 'three-check' &&
        (m.san.includes('+') || m.san.includes('#')) &&
        currentChecks[myColor] >= 2
      ) {
        return { from: m.from, to: m.to, promotion: m.promotion };
      }
    }

    // Score moves with 2-ply tactical awareness + variant objective bonus
    let best = moves[0];
    let bestScore = -Infinity;

    for (const m of moves) {
      game.move(m);
      if (game.isCheckmate()) {
        game.undo();
        return { from: m.from, to: m.to, promotion: m.promotion };
      }

      let bonus = 0;
      if (modeId === 'three-check' && m.san.includes('+')) {
        bonus += currentChecks[myColor] === 1 ? 380 : 190;
      }
      if (modeId === 'king-of-the-hill' && m.piece === 'k') {
        const { col, row } = squareToCoords(m.to);
        const distCenter = Math.abs(col - 3.5) + Math.abs(row - 3.5);
        bonus += Math.round((6 - distCenter) * 35);
      }

      // Check opponent's best reply (especially avoiding opponent hill win or 3rd check!)
      const oppMoves = game.moves({ verbose: true });
      let worstMat = Infinity;

      for (const om of oppMoves) {
        if (
          modeId === 'king-of-the-hill' &&
          om.piece === 'k' &&
          HILL_SQUARES.has(om.to)
        ) {
          worstMat = -90000;
          break;
        }
        const oppCol: PieceColor = myColor === 'w' ? 'b' : 'w';
        if (
          modeId === 'three-check' &&
          (om.san.includes('+') || om.san.includes('#')) &&
          currentChecks[oppCol] >= 2
        ) {
          worstMat = -90000;
          break;
        }
        game.move(om);
        let mat = 0;
        for (const row of game.board()) {
          for (const cell of row) {
            if (!cell) continue;
            const v = FOG_VALUES[cell.type];
            mat += cell.color === myColor ? v : -v;
          }
        }
        game.undo();
        if (mat < worstMat) worstMat = mat;
        if (worstMat + bonus <= bestScore) break;
      }

      game.undo();
      const total = (oppMoves.length === 0 ? 0 : worstMat) + bonus + (Math.random() - 0.5) * 12;
      if (total > bestScore) {
        bestScore = total;
        best = m;
      }
    }

    return { from: best.from, to: best.to, promotion: best.promotion };
  } catch {
    return null;
  }
}

// ============================================================================
// CRAZYHOUSE (ШВЕДСКИЕ ШАХМАТЫ) ENGINE: POCKET, LEGAL DROPS & BOT DROPS
// ============================================================================

export type DroppableRole = Exclude<PieceRole, 'k'>;

export interface CrazyhousePockets {
  w: Record<DroppableRole, number>;
  b: Record<DroppableRole, number>;
}

export const POCKET_PIECE_ORDER: DroppableRole[] = ['q', 'r', 'b', 'n', 'p'];

export function computeCrazyhousePockets(
  startFen: string,
  moves: SerializedMove[]
): CrazyhousePockets {
  const pockets: CrazyhousePockets = {
    w: { q: 0, r: 0, b: 0, n: 0, p: 0 },
    b: { q: 0, r: 0, b: 0, n: 0, p: 0 },
  };

  let turn: PieceColor = parsePseudoFen(startFen).turn;

  for (const m of moves) {
    if (m.dropPiece) {
      pockets[turn][m.dropPiece] = Math.max(0, pockets[turn][m.dropPiece] - 1);
    } else if (m.captured && m.captured !== 'k') {
      pockets[turn][m.captured] += 1;
    }
    turn = turn === 'w' ? 'b' : 'w';
  }

  return pockets;
}

function isKingAttackedOnBoard(
  pieces: Record<string, BoardPiece>,
  kingColor: PieceColor
): boolean {
  let kingSq: string | null = null;
  for (const [sq, p] of Object.entries(pieces)) {
    if (p.color === kingColor && p.type === 'k') {
      kingSq = sq;
      break;
    }
  }
  if (!kingSq) return false;
  const enemy: PieceColor = kingColor === 'w' ? 'b' : 'w';
  const kingCoord = squareToCoords(kingSq);

  // Check attacks by enemy pieces
  for (const [sq, p] of Object.entries(pieces)) {
    if (p.color !== enemy) continue;
    const { col, row } = squareToCoords(sq);
    const dc = kingCoord.col - col;
    const dr = kingCoord.row - row;
    const adc = Math.abs(dc);
    const adr = Math.abs(dr);

    if (p.type === 'p') {
      const forward = enemy === 'w' ? -1 : 1;
      if (dr === forward && adc === 1) return true;
    } else if (p.type === 'n') {
      if ((adc === 1 && adr === 2) || (adc === 2 && adr === 1)) return true;
    } else if (p.type === 'k') {
      if (adc <= 1 && adr <= 1) return true;
    } else {
      const isDiag = adc === adr && adc > 0;
      const isOrtho = (dc === 0 || dr === 0) && adc + adr > 0;
      const canDiag = p.type === 'b' || p.type === 'q';
      const canOrtho = p.type === 'r' || p.type === 'q';
      if ((isDiag && canDiag) || (isOrtho && canOrtho)) {
        const stepC = dc === 0 ? 0 : dc > 0 ? 1 : -1;
        const stepR = dr === 0 ? 0 : dr > 0 ? 1 : -1;
        let cc = col + stepC;
        let rr = row + stepR;
        let blocked = false;
        while (cc !== kingCoord.col || rr !== kingCoord.row) {
          const mid = coordsToSquare(cc, rr);
          if (mid && pieces[mid]) {
            blocked = true;
            break;
          }
          cc += stepC;
          rr += stepR;
        }
        if (!blocked) return true;
      }
    }
  }
  return false;
}

export function getLegalCrazyhouseDropSquares(
  fen: string,
  pieceType: DroppableRole
): string[] {
  const state = parsePseudoFen(fen);
  const myColor = state.turn;
  const legal: string[] = [];

  for (let row = 0; row < 8; row++) {
    if (pieceType === 'p' && (row === 0 || row === 7)) continue;
    for (let col = 0; col < 8; col++) {
      const sq = coordsToSquare(col, row);
      if (!sq || state.pieces[sq]) continue;

      const testPieces = {
        ...state.pieces,
        [sq]: { color: myColor, type: pieceType },
      };
      if (!isKingAttackedOnBoard(testPieces, myColor)) {
        legal.push(sq);
      }
    }
  }

  return legal;
}

export function executeCrazyhouseDrop(
  fen: string,
  pieceType: DroppableRole,
  to: string
): {
  nextFen: string;
  san: string;
  isCheck: boolean;
  isMate: boolean;
  isOver: boolean;
} | null {
  const state = parsePseudoFen(fen);
  if (state.pieces[to]) return null;
  const rank = to[1];
  if (pieceType === 'p' && (rank === '1' || rank === '8')) return null;

  const myColor = state.turn;
  const nextPieces = {
    ...state.pieces,
    [to]: { color: myColor, type: pieceType },
  };
  if (isKingAttackedOnBoard(nextPieces, myColor)) return null;

  const nextState: PseudoBoardState = {
    pieces: nextPieces,
    turn: myColor === 'w' ? 'b' : 'w',
    castling: state.castling,
    enPassant: '-',
    halfmove: pieceType === 'p' ? 0 : state.halfmove + 1,
    fullmove: myColor === 'b' ? state.fullmove + 1 : state.fullmove,
  };
  const nextFen = serializePseudoFen(nextState);

  let isCheck = false;
  let isMate = false;
  let isOver = false;
  try {
    const g = new Chess(nextFen);
    isCheck = g.inCheck();
    isMate = g.isCheckmate();
    isOver = g.isGameOver();
  } catch {
    isCheck = isKingAttackedOnBoard(nextPieces, nextState.turn);
  }

  const prefix = pieceType === 'p' ? '' : pieceType.toUpperCase();
  const suffix = isMate ? '#' : isCheck ? '+' : '';
  const san = `${prefix}@${to}${suffix}`;

  return { nextFen, san, isCheck, isMate, isOver };
}

export function pickCrazyhouseBotMove(
  fen: string,
  pockets: CrazyhousePockets
):
  | { kind: 'move'; from: string; to: string; promotion?: PieceRole }
  | { kind: 'drop'; piece: DroppableRole; to: string }
  | null {
  try {
    const game = new Chess(fen);
    const myColor = game.turn();
    const myPocket = pockets[myColor];

    type Candidate =
      | { kind: 'move'; from: string; to: string; promotion?: PieceRole; score: number }
      | { kind: 'drop'; piece: DroppableRole; to: string; score: number };

    const candidates: Candidate[] = [];

    // 1. Evaluate drop candidates from pocket
    for (const role of POCKET_PIECE_ORDER) {
      if (myPocket[role] <= 0) continue;
      const dropSquares = getLegalCrazyhouseDropSquares(fen, role);
      for (const sq of dropSquares) {
        const res = executeCrazyhouseDrop(fen, role, sq);
        if (!res) continue;
        if (res.isMate) {
          return { kind: 'drop', piece: role, to: sq };
        }
        const { col, row } = squareToCoords(sq);
        const centerDist = Math.abs(col - 3.5) + Math.abs(row - 3.5);
        const pieceBonus =
          role === 'q' ? 140 : role === 'r' ? 85 : role === 'n' ? 75 : role === 'b' ? 70 : 35;
        let score = pieceBonus + (6 - centerDist) * 14 + (res.isCheck ? 110 : 0);

        // Quick 1-ply safety check: avoid dropping a high-value piece onto an undefended attacked square
        const nextParsed = parsePseudoFen(res.nextFen);
        const enemyMoves = new Chess(res.nextFen).moves({ verbose: true });
        if (enemyMoves.some((em) => em.to === sq)) {
          score -= role === 'q' ? 420 : role === 'r' ? 240 : 150;
        }
        if (Object.keys(nextParsed.pieces).length > 0) {
          candidates.push({ kind: 'drop', piece: role, to: sq, score });
        }
      }
    }

    // 2. Evaluate normal board moves
    const moves = game.moves({ verbose: true });
    for (const m of moves) {
      game.move(m);
      if (game.isCheckmate()) {
        game.undo();
        return { kind: 'move', from: m.from, to: m.to, promotion: m.promotion };
      }
      const capVal =
        m.captured === 'q'
          ? 900
          : m.captured === 'r'
          ? 500
          : m.captured === 'b' || m.captured === 'n'
          ? 320
          : m.captured === 'p'
          ? 100
          : 0;
      const checkBonus = game.inCheck() ? 65 : 0;
      const { col, row } = squareToCoords(m.to);
      const centerBonus = Math.round((6 - (Math.abs(col - 3.5) + Math.abs(row - 3.5))) * 10);
      game.undo();

      candidates.push({
        kind: 'move',
        from: m.from,
        to: m.to,
        promotion: m.promotion,
        score: capVal + checkBonus + centerBonus + Math.random() * 18,
      });
    }

    if (candidates.length === 0) return null;
    candidates.sort((a, b) => b.score - a.score);
    const best = candidates[0];
    if (best.kind === 'drop') {
      return { kind: 'drop', piece: best.piece, to: best.to };
    }
    return { kind: 'move', from: best.from, to: best.to, promotion: best.promotion };
  } catch {
    return null;
  }
}
