import { Chess, Move } from 'chess.js';
import { BoardPiece, PieceColor, PieceRole } from '../types/chess';

export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
export const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;
export const STANDARD_START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export const KINGS_ONLY_FEN = '4k3/8/8/8/8/8/8/4K3 w - - 0 1';
export const EMPTY_BOARD_FEN = '8/8/8/8/8/8/8/8 w - - 0 1';

export interface CastlingRights {
  wK: boolean;
  wQ: boolean;
  bK: boolean;
  bQ: boolean;
}

export interface ParsedEditorPosition {
  pieces: Record<string, BoardPiece>;
  turn: PieceColor;
  castling: CastlingRights;
}

const VALID_ROLES = new Set<PieceRole>(['p', 'n', 'b', 'r', 'q', 'k']);

export function parseFenToEditor(fen: string): ParsedEditorPosition | null {
  const trimmed = fen.trim();
  if (!trimmed) return null;

  const parts = trimmed.split(/\s+/);
  const placement = parts[0];
  const rows = placement.split('/');
  if (rows.length !== 8) return null;

  const pieces: Record<string, BoardPiece> = {};

  for (let r = 0; r < 8; r++) {
    const row = rows[r];
    let col = 0;
    for (const ch of row) {
      if (ch >= '1' && ch <= '8') {
        col += Number(ch);
      } else {
        const lower = ch.toLowerCase() as PieceRole;
        if (!VALID_ROLES.has(lower) || col >= 8) return null;
        const color: PieceColor = ch === ch.toUpperCase() ? 'w' : 'b';
        const square = `${FILES[col]}${RANKS[r]}`;
        pieces[square] = { color, type: lower };
        col += 1;
      }
    }
    if (col !== 8) return null;
  }

  const turn: PieceColor = parts[1] === 'b' ? 'b' : 'w';
  const castlingPart = parts[2] || '-';
  const castling: CastlingRights = {
    wK: castlingPart.includes('K'),
    wQ: castlingPart.includes('Q'),
    bK: castlingPart.includes('k'),
    bQ: castlingPart.includes('q'),
  };

  return { pieces, turn, castling };
}

export function buildFenFromEditor(pos: ParsedEditorPosition): string {
  const rows: string[] = [];

  for (let r = 0; r < 8; r++) {
    let rowStr = '';
    let emptyCount = 0;
    for (let c = 0; c < 8; c++) {
      const sq = `${FILES[c]}${RANKS[r]}`;
      const p = pos.pieces[sq];
      if (!p) {
        emptyCount += 1;
      } else {
        if (emptyCount > 0) {
          rowStr += String(emptyCount);
          emptyCount = 0;
        }
        rowStr += p.color === 'w' ? p.type.toUpperCase() : p.type;
      }
    }
    if (emptyCount > 0) rowStr += String(emptyCount);
    rows.push(rowStr);
  }

  // Only keep castling flags when king & rook are on home squares so chess.js accepts valid setups cleanly
  let castleStr = '';
  const wKingHome = pos.pieces['e1']?.color === 'w' && pos.pieces['e1']?.type === 'k';
  const bKingHome = pos.pieces['e8']?.color === 'b' && pos.pieces['e8']?.type === 'k';

  if (pos.castling.wK && wKingHome && pos.pieces['h1']?.color === 'w' && pos.pieces['h1']?.type === 'r') castleStr += 'K';
  if (pos.castling.wQ && wKingHome && pos.pieces['a1']?.color === 'w' && pos.pieces['a1']?.type === 'r') castleStr += 'Q';
  if (pos.castling.bK && bKingHome && pos.pieces['h8']?.color === 'b' && pos.pieces['h8']?.type === 'r') castleStr += 'k';
  if (pos.castling.bQ && bKingHome && pos.pieces['a8']?.color === 'b' && pos.pieces['a8']?.type === 'r') castleStr += 'q';

  if (!castleStr) castleStr = '-';

  return `${rows.join('/')} ${pos.turn} ${castleStr} - 0 1`;
}

export function isPlayableStandardFen(fen: string): boolean {
  try {
    const test = new Chess(fen);
    return Boolean(test.fen());
  } catch {
    return false;
  }
}

const PIECE_VALUES: Record<PieceRole, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

const CENTER_SQUARES = new Set(['d4', 'e4', 'd5', 'e5']);
const EXTENDED_CENTER = new Set(['c3', 'd3', 'e3', 'f3', 'c4', 'f4', 'c5', 'f5', 'c6', 'd6', 'e6', 'f6']);

function evaluatePosition(game: Chess, perspective: PieceColor): number {
  if (game.isCheckmate()) {
    return game.turn() === perspective ? -99999 : 99999;
  }
  if (game.isDraw()) return 0;

  let score = 0;
  const board = game.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const cell = board[r][c];
      if (!cell) continue;
      let val = PIECE_VALUES[cell.type];
      if (CENTER_SQUARES.has(cell.square) && cell.type !== 'k') val += 22;
      else if (EXTENDED_CENTER.has(cell.square) && (cell.type === 'n' || cell.type === 'b' || cell.type === 'p')) val += 10;

      score += cell.color === perspective ? val : -val;
    }
  }
  return score;
}

export function pickStarterBotMove(fen: string, botId: string): Move | null {
  try {
    const game = new Chess(fen);
    const moves = game.moves({ verbose: true });
    if (moves.length === 0) return null;

    if (botId === 'novice-bot') {
      // Mix of slight preference for captures and random natural moves
      const captures = moves.filter((m) => m.captured);
      if (captures.length > 0 && Math.random() < 0.55) {
        return captures[Math.floor(Math.random() * captures.length)];
      }
      return moves[Math.floor(Math.random() * moves.length)];
    }

    // Tactical 2-ply lookahead with alpha-beta pruning
    const myColor = game.turn();
    let bestMove = moves[0];
    let bestScore = -Infinity;

    // Order captures and checks first
    const ordered = [...moves].sort((a, b) => {
      const scoreA = (a.captured ? 10 : 0) + (a.san.includes('+') ? 5 : 0);
      const scoreB = (b.captured ? 10 : 0) + (b.san.includes('+') ? 5 : 0);
      return scoreB - scoreA;
    });

    for (const move of ordered) {
      game.move(move);

      if (game.isCheckmate()) {
        game.undo();
        return move;
      }

      const oppMoves = game.moves({ verbose: true });
      let worstReply = Infinity;

      if (oppMoves.length === 0) {
        worstReply = evaluatePosition(game, myColor);
      } else {
        for (const reply of oppMoves) {
          game.move(reply);
          const evalScore = evaluatePosition(game, myColor);
          game.undo();
          if (evalScore < worstReply) {
            worstReply = evalScore;
          }
          if (worstReply <= bestScore) {
            break; // alpha-beta cutoff
          }
        }
      }

      game.undo();

      // Tiny jitter so equal moves feel organic
      const jitter = (Math.random() - 0.5) * 8;
      if (worstReply + jitter > bestScore) {
        bestScore = worstReply + jitter;
        bestMove = move;
      }
    }

    return bestMove;
  } catch {
    return null;
  }
}
