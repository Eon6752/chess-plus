import { Chess, Move } from 'chess.js';
import {
  AnalyzedMoveRecord,
  GameReviewSummary,
  LiveEvalResult,
  MoveClassification,
  PieceColor,
  PieceRole,
} from '../types/chess';

const PIECE_BASE_CP: Record<PieceRole, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

const PST: Record<PieceRole, number[][]> = {
  p: [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [50, 50, 50, 50, 50, 50, 50, 50],
    [12, 12, 22, 32, 32, 22, 12, 12],
    [6, 6, 12, 28, 28, 12, 6, 6],
    [0, 0, 4, 24, 24, 4, 0, 0],
    [4, -4, -8, 4, 4, -8, -4, 4],
    [6, 10, 10, -18, -18, 10, 10, 6],
    [0, 0, 0, 0, 0, 0, 0, 0],
  ],
  n: [
    [-45, -35, -25, -25, -25, -25, -35, -45],
    [-35, -15, 0, 4, 4, 0, -15, -35],
    [-25, 4, 14, 18, 18, 14, 4, -25],
    [-25, 6, 18, 24, 24, 18, 6, -25],
    [-25, 4, 18, 24, 24, 18, 4, -25],
    [-25, 6, 14, 18, 18, 14, 6, -25],
    [-35, -15, 0, 6, 6, 0, -15, -35],
    [-45, -35, -25, -25, -25, -25, -35, -45],
  ],
  b: [
    [-20, -10, -10, -10, -10, -10, -10, -20],
    [-10, 2, 0, 0, 0, 0, 2, -10],
    [-10, 4, 8, 12, 12, 8, 4, -10],
    [-10, 6, 8, 14, 14, 8, 6, -10],
    [-10, 4, 12, 14, 14, 12, 4, -10],
    [-10, 10, 10, 12, 12, 10, 10, -10],
    [-10, 8, 0, 0, 0, 0, 8, -10],
    [-20, -10, -10, -10, -10, -10, -10, -20],
  ],
  r: [
    [0, 0, 2, 4, 4, 2, 0, 0],
    [6, 12, 12, 12, 12, 12, 12, 6],
    [-4, 0, 0, 0, 0, 0, 0, -4],
    [-4, 0, 0, 0, 0, 0, 0, -4],
    [-4, 0, 0, 0, 0, 0, 0, -4],
    [-4, 0, 0, 0, 0, 0, 0, -4],
    [-4, 0, 0, 0, 0, 0, 0, -4],
    [0, 0, 2, 8, 8, 4, 0, 0],
  ],
  q: [
    [-20, -10, -10, -5, -5, -10, -10, -20],
    [-10, 0, 0, 0, 0, 0, 0, -10],
    [-10, 0, 6, 6, 6, 6, 0, -10],
    [-5, 0, 6, 8, 8, 6, 0, -5],
    [0, 0, 6, 8, 8, 6, 0, -5],
    [-10, 5, 6, 6, 6, 6, 0, -10],
    [-10, 0, 5, 0, 0, 0, 0, -10],
    [-20, -10, -10, -5, -5, -10, -10, -20],
  ],
  k: [
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-20, -30, -30, -40, -40, -30, -30, -20],
    [-10, -20, -20, -20, -20, -20, -20, -10],
    [18, 20, 0, 0, 0, 0, 20, 18],
    [20, 32, 12, 0, 0, 12, 32, 20],
  ],
};

function staticEvalWhiteCp(game: Chess): number {
  if (game.isCheckmate()) {
    return game.turn() === 'w' ? -30000 : 30000;
  }
  if (game.isDraw()) return 0;

  const board = game.board();
  let score = 0;
  let whiteBishops = 0;
  let blackBishops = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      const base = PIECE_BASE_CP[piece.type];
      const pstRow = piece.color === 'w' ? r : 7 - r;
      const total = base + PST[piece.type][pstRow][c];

      if (piece.color === 'w') {
        score += total;
        if (piece.type === 'b') whiteBishops++;
      } else {
        score -= total;
        if (piece.type === 'b') blackBishops++;
      }
    }
  }

  if (whiteBishops >= 2) score += 26;
  if (blackBishops >= 2) score -= 26;

  return score;
}

function orderMoves(moves: Move[]): Move[] {
  return [...moves].sort((a, b) => {
    const scoreA =
      (a.captured ? PIECE_BASE_CP[a.captured] * 10 - PIECE_BASE_CP[a.piece] : 0) +
      (a.promotion ? 850 : 0) +
      (a.san.includes('+') ? 75 : 0);
    const scoreB =
      (b.captured ? PIECE_BASE_CP[b.captured] * 10 - PIECE_BASE_CP[b.piece] : 0) +
      (b.promotion ? 850 : 0) +
      (b.san.includes('+') ? 75 : 0);
    return scoreB - scoreA;
  });
}

// Fast 1-ply tactical capture quiescence to accurately judge sacrifices & hanging pieces
function quiesceCaptures(
  game: Chess,
  alpha: number,
  beta: number,
  maximizingWhite: boolean,
  qDepth = 2
): number {
  const standPat = staticEvalWhiteCp(game);
  if (qDepth === 0 || Math.abs(standPat) >= 29000) return standPat;

  if (maximizingWhite) {
    if (standPat >= beta) return beta;
    if (standPat > alpha) alpha = standPat;
  } else {
    if (standPat <= alpha) return alpha;
    if (standPat < beta) beta = standPat;
  }

  const captures = orderMoves(
    game.moves({ verbose: true }).filter((m) => m.captured || m.promotion)
  );
  if (captures.length === 0) return standPat;

  if (maximizingWhite) {
    for (const m of captures) {
      game.move(m);
      const score = quiesceCaptures(game, alpha, beta, false, qDepth - 1);
      game.undo();
      if (score >= beta) return beta;
      if (score > alpha) alpha = score;
    }
    return alpha;
  } else {
    for (const m of captures) {
      game.move(m);
      const score = quiesceCaptures(game, alpha, beta, true, qDepth - 1);
      game.undo();
      if (score <= alpha) return alpha;
      if (score < beta) beta = score;
    }
    return beta;
  }
}

function alphabeta(
  game: Chess,
  depth: number,
  alpha: number,
  beta: number,
  maximizingWhite: boolean
): number {
  if (game.isGameOver()) {
    const base = staticEvalWhiteCp(game);
    if (base >= 29000) return base + depth * 100;
    if (base <= -29000) return base - depth * 100;
    return base;
  }
  if (depth === 0) {
    return quiesceCaptures(game, alpha, beta, maximizingWhite, 2);
  }

  const moves = orderMoves(game.moves({ verbose: true }));

  if (maximizingWhite) {
    let value = -Infinity;
    for (const m of moves) {
      game.move(m);
      value = Math.max(value, alphabeta(game, depth - 1, alpha, beta, false));
      game.undo();
      alpha = Math.max(alpha, value);
      if (alpha >= beta) break;
    }
    return value;
  } else {
    let value = Infinity;
    for (const m of moves) {
      game.move(m);
      value = Math.min(value, alphabeta(game, depth - 1, alpha, beta, true));
      game.undo();
      beta = Math.min(beta, value);
      if (beta <= alpha) break;
    }
    return value;
  }
}

interface ExtendedEvalResult extends LiveEvalResult {
  secondBestEvalWhiteCp: number | null;
}

function evaluatePositionFast(fen: string): ExtendedEvalResult {
  try {
    const game = new Chess(fen);
    if (game.isGameOver()) {
      const cp = staticEvalWhiteCp(game);
      return {
        evalWhiteCp: cp,
        secondBestEvalWhiteCp: null,
        mateIn: game.isCheckmate() ? (game.turn() === 'w' ? -1 : 1) : null,
        bestMoveSan: null,
        bestMoveFrom: null,
        bestMoveTo: null,
        topLines: [],
      };
    }

    const turn = game.turn();
    const moves = orderMoves(game.moves({ verbose: true }));
    const scoredMoves: { move: Move; evalWhiteCp: number }[] = [];

    for (const m of moves) {
      game.move(m);
      const score = alphabeta(
        game,
        1,
        -Infinity,
        Infinity,
        game.turn() === 'w'
      );
      game.undo();
      scoredMoves.push({ move: m, evalWhiteCp: score });
    }

    scoredMoves.sort((a, b) =>
      turn === 'w' ? b.evalWhiteCp - a.evalWhiteCp : a.evalWhiteCp - b.evalWhiteCp
    );

    const best = scoredMoves[0];
    const second = scoredMoves[1] || null;

    let mateIn: number | null = null;
    if (best.evalWhiteCp >= 29000) mateIn = 1;
    else if (best.evalWhiteCp <= -29000) mateIn = -1;

    return {
      evalWhiteCp: best.evalWhiteCp,
      secondBestEvalWhiteCp: second ? second.evalWhiteCp : null,
      mateIn,
      bestMoveSan: best.move.san,
      bestMoveFrom: best.move.from,
      bestMoveTo: best.move.to,
      topLines: scoredMoves.slice(0, 3).map((item) => ({
        san: item.move.san,
        from: item.move.from,
        to: item.move.to,
        evalWhiteCp: item.evalWhiteCp,
      })),
    };
  } catch {
    return {
      evalWhiteCp: 0,
      secondBestEvalWhiteCp: null,
      mateIn: null,
      bestMoveSan: null,
      bestMoveFrom: null,
      bestMoveTo: null,
      topLines: [],
    };
  }
}

function cpToWinProb(cp: number): number {
  const clamped = Math.max(-1500, Math.min(1500, cp));
  return 1 / (1 + Math.pow(10, -clamped / 400));
}

/**
 * Checks whether the mover intentionally left a valuable piece (N, B, R, Q) exposed
 * to a winning material capture by the opponent on the very next turn (sacrifice!).
 */
function detectPieceSacrifice(gameAfterMove: Chess, mover: PieceColor, move: Move): boolean {
  if (gameAfterMove.isGameOver()) {
    // Checkmating sacrifice (e.g. sacrificing a higher piece on a defended square isn't needed if already mate,
    // unless moved piece captured lower/nothing to deliver check)
    return false;
  }

  const oppCaptures = gameAfterMove
    .moves({ verbose: true })
    .filter((reply) => Boolean(reply.captured));

  const movedValue = PIECE_BASE_CP[move.piece];
  const capturedValue = move.captured ? PIECE_BASE_CP[move.captured] : 0;

  for (const cap of oppCaptures) {
    if (!cap.captured) continue;
    const victimVal = PIECE_BASE_CP[cap.captured];
    const attackerVal = PIECE_BASE_CP[cap.piece];

    // Case A: Opponent can capture our piece (worth >= Knight) with a strictly cheaper piece
    if (victimVal >= 320 && victimVal - attackerVal >= 180) {
      return true;
    }

    // Case B: We moved a piece (>= Knight) onto an attacked square capturing nothing (or less than we lose),
    // and if opponent takes it, our piece isn't even recapturable cleanly
    if (cap.to === move.to && movedValue >= 320 && movedValue - capturedValue >= 200) {
      gameAfterMove.move(cap);
      const canRecapture = gameAfterMove
        .moves({ verbose: true })
        .some((recap) => recap.to === move.to && recap.color === mover);
      gameAfterMove.undo();
      if (!canRecapture) return true;
    }
  }

  return false;
}

/**
 * Detects a Tricky (!?) move: creates a sharp practical trap where the opponent only has
 * ONE narrow defense (big drop between opponent's best reply and 2nd-best reply),
 * while the move itself isn't a blunder.
 */
function detectTrickyMove(
  afterEval: ExtendedEvalResult,
  mover: PieceColor,
  cpLoss: number,
  actualForMoverCp: number
): boolean {
  if (cpLoss > 85 || actualForMoverCp < -260 || Math.abs(actualForMoverCp) > 900) {
    return false;
  }
  if (afterEval.secondBestEvalWhiteCp === null) return false;

  // Opponent wants to minimize mover's score.
  // afterEval.evalWhiteCp is after opponent's #1 best reply; secondBestEvalWhiteCp is after opponent's #2 reply.
  const scoreAfterOppBest =
    mover === 'w' ? afterEval.evalWhiteCp : -afterEval.evalWhiteCp;
  const scoreAfterOppSecond =
    mover === 'w' ? afterEval.secondBestEvalWhiteCp : -afterEval.secondBestEvalWhiteCp;

  const trapSharpness = scoreAfterOppSecond - scoreAfterOppBest;
  return trapSharpness >= 135;
}

function classifyMove(
  playedMatchesBest: boolean,
  winProbDrop: number,
  cpLoss: number,
  isBrilliantSacrifice: boolean,
  isTrickyTrap: boolean
): MoveClassification {
  if (isBrilliantSacrifice) return 'brilliant';
  if (isTrickyTrap && (!playedMatchesBest || cpLoss > 8)) return 'tricky';
  if (playedMatchesBest || cpLoss <= 12) {
    // Even if it's the best move, if it sets a razor-sharp 200+ cp only-move trap, highlight as Tricky if not sacrifice!
    if (isTrickyTrap) return 'tricky';
    return 'best';
  }
  if (winProbDrop <= 0.03 || cpLoss <= 35) return 'excellent';
  if (winProbDrop <= 0.07 || cpLoss <= 70) return 'good';
  if (winProbDrop <= 0.14 || cpLoss <= 140) return 'inaccuracy';
  if (winProbDrop <= 0.25 || cpLoss <= 260) return 'mistake';
  return 'blunder';
}

// ================= BERSERK BOT ENGINE (iterative deepening negamax) =================
const ATTACK_WEIGHT: Record<PieceRole, number> = { p: 3, n: 9, b: 6, r: 7, q: 14, k: 0 };
const SEARCH_TIMEOUT = { timeout: true };
let searchDeadline = 0;
let searchNodes = 0;
let berserkColor: PieceColor = 'w';

function berserkEvalWhite(game: Chess): number {
  const board = game.board();
  let score = 0;
  let wkR = -1;
  let wkC = -1;
  let bkR = -1;
  let bkC = -1;
  let wB = 0;
  let bB = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      const pstRow = p.color === 'w' ? r : 7 - r;
      const val = PIECE_BASE_CP[p.type] + PST[p.type][pstRow][c];
      if (p.color === 'w') {
        score += val;
        if (p.type === 'b') wB++;
        if (p.type === 'k') {
          wkR = r;
          wkC = c;
        }
      } else {
        score -= val;
        if (p.type === 'b') bB++;
        if (p.type === 'k') {
          bkR = r;
          bkC = c;
        }
      }
    }
  }
  if (wB >= 2) score += 26;
  if (bB >= 2) score -= 26;

  // King-attack pressure: pieces close to the enemy king. Berserk's own attackers count much more!
  if (wkR >= 0 && bkR >= 0) {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p || p.type === 'k') continue;
        const kr = p.color === 'w' ? bkR : wkR;
        const kc = p.color === 'w' ? bkC : wkC;
        const dist = Math.max(Math.abs(r - kr), Math.abs(c - kc));
        if (dist <= 3) {
          const mult = p.color === berserkColor ? 2.2 : 0.9;
          const bonus = ATTACK_WEIGHT[p.type] * (4 - dist) * mult;
          score += p.color === 'w' ? bonus : -bonus;
        }
      }
    }
  }
  return score;
}

function sideEval(game: Chess): number {
  const w = berserkEvalWhite(game);
  return game.turn() === 'w' ? w : -w;
}

function tickNodes() {
  searchNodes++;
  if ((searchNodes & 511) === 0 && Date.now() > searchDeadline) {
    throw SEARCH_TIMEOUT;
  }
}

function berserkQuiesce(game: Chess, alpha: number, beta: number, qDepth: number): number {
  tickNodes();
  const stand = sideEval(game);
  if (stand >= beta) return stand;
  if (stand > alpha) alpha = stand;
  if (qDepth === 0) return stand;

  const caps = orderMoves(
    game.moves({ verbose: true }).filter((m) => m.captured || m.promotion)
  );
  for (const m of caps) {
    game.move(m);
    const s = -berserkQuiesce(game, -beta, -alpha, qDepth - 1);
    game.undo();
    if (s >= beta) return s;
    if (s > alpha) alpha = s;
  }
  return alpha;
}

function berserkNegamax(
  game: Chess,
  depth: number,
  alpha: number,
  beta: number,
  ply: number
): number {
  tickNodes();
  const inCheck = game.inCheck();
  if (inCheck && ply < 10) depth += 1; // check extension: never stand pat while in check
  if (depth <= 0) return berserkQuiesce(game, alpha, beta, 4);

  const moves = game.moves({ verbose: true });
  if (moves.length === 0) return inCheck ? -30000 + ply : 0;

  let best = -Infinity;
  for (const m of orderMoves(moves)) {
    game.move(m);
    const s = -berserkNegamax(game, depth - 1, -beta, -alpha, ply + 1);
    game.undo();
    if (s > best) best = s;
    if (s > alpha) alpha = s;
    if (alpha >= beta) break;
  }
  return best;
}

function berserkSearch(
  fen: string,
  timeMs: number
): { move: Move; depth: number; score: number } | null {
  const game = new Chess(fen);
  berserkColor = game.turn();
  const rootMoves = orderMoves(game.moves({ verbose: true }));
  if (rootMoves.length === 0) return null;
  if (rootMoves.length === 1) return { move: rootMoves[0], depth: 0, score: 0 };

  searchDeadline = Date.now() + timeMs;
  searchNodes = 0;

  let bestMove = rootMoves[0];
  let bestScore = 0;
  let completedDepth = 0;
  let ordered = rootMoves;

  for (let depth = 1; depth <= 6; depth++) {
    const iterStart = Date.now();
    try {
      let alpha = -Infinity;
      let iterBest = ordered[0];
      let iterScore = -Infinity;
      const scores = new Map<string, number>();

      for (const m of ordered) {
        game.move(m);
        let s = -berserkNegamax(game, depth - 1, -Infinity, -alpha, 1);
        game.undo();
        if (m.san.includes('+')) s += 12; // Berserk loves giving checks
        scores.set(m.san, s);
        if (s > iterScore) {
          iterScore = s;
          iterBest = m;
        }
        if (s > alpha) alpha = s;
      }

      bestMove = iterBest;
      bestScore = iterScore;
      completedDepth = depth;
      ordered = [...ordered].sort(
        (a, b) => (scores.get(b.san) ?? -Infinity) - (scores.get(a.san) ?? -Infinity)
      );

      if (iterScore >= 29000) break; // found a forced mate
      const iterTime = Date.now() - iterStart;
      // Next depth usually costs several times more; stop early if it clearly won't finish
      if (Date.now() + iterTime * 3 > searchDeadline) break;
    } catch (e) {
      if (e === SEARCH_TIMEOUT) break;
      throw e;
    }
  }

  return { move: bestMove, depth: completedDepth, score: bestScore };
}

export type WorkerRequest =
  | {
      type: 'BOT_MOVE';
      requestId: number;
      fen: string;
      botId: string;
      timeMs: number;
    }
  | {
      type: 'ANALYZE_GAME';
      requestId: number;
      signature: string;
      startFen: string;
      moves: { from: string; to: string; promotion?: PieceRole }[];
    }
  | {
      type: 'EVAL_SINGLE';
      requestId: number;
      fen: string;
    };

export type WorkerResponse =
  | {
      type: 'BOT_MOVE_DONE';
      requestId: number;
      move: { from: string; to: string; promotion?: string } | null;
      depth: number;
    }
  | {
      type: 'PROGRESS';
      requestId: number;
      completed: number;
      total: number;
    }
  | {
      type: 'GAME_DONE';
      requestId: number;
      summary: GameReviewSummary;
    }
  | {
      type: 'SINGLE_DONE';
      requestId: number;
      fen: string;
      result: LiveEvalResult;
    };

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const msg = event.data;

  if (msg.type === 'BOT_MOVE') {
    let res: ReturnType<typeof berserkSearch> = null;
    try {
      res = berserkSearch(msg.fen, msg.timeMs);
    } catch {
      res = null;
    }
    const out: WorkerResponse = {
      type: 'BOT_MOVE_DONE',
      requestId: msg.requestId,
      move: res
        ? { from: res.move.from, to: res.move.to, promotion: res.move.promotion }
        : null,
      depth: res ? res.depth : 0,
    };
    self.postMessage(out);
    return;
  }

  if (msg.type === 'EVAL_SINGLE') {
    const res = evaluatePositionFast(msg.fen);
    const out: WorkerResponse = {
      type: 'SINGLE_DONE',
      requestId: msg.requestId,
      fen: msg.fen,
      result: {
        evalWhiteCp: res.evalWhiteCp,
        mateIn: res.mateIn,
        bestMoveSan: res.bestMoveSan,
        bestMoveFrom: res.bestMoveFrom,
        bestMoveTo: res.bestMoveTo,
        topLines: res.topLines,
      },
    };
    self.postMessage(out);
    return;
  }

  if (msg.type === 'ANALYZE_GAME') {
    const counts: GameReviewSummary['counts'] = {
      w: {
        brilliant: 0,
        tricky: 0,
        best: 0,
        excellent: 0,
        good: 0,
        inaccuracy: 0,
        mistake: 0,
        blunder: 0,
      },
      b: {
        brilliant: 0,
        tricky: 0,
        best: 0,
        excellent: 0,
        good: 0,
        inaccuracy: 0,
        mistake: 0,
        blunder: 0,
      },
    };

    const records: AnalyzedMoveRecord[] = [];
    const plyEvals: LiveEvalResult[] = [];
    const game = new Chess(msg.startFen);
    const total = msg.moves.length;

    let whiteAccSum = 0;
    let whiteMovesCount = 0;
    let blackAccSum = 0;
    let blackMovesCount = 0;

    let prevEval = evaluatePositionFast(game.fen());
    plyEvals.push({
      evalWhiteCp: prevEval.evalWhiteCp,
      mateIn: prevEval.mateIn,
      bestMoveSan: prevEval.bestMoveSan,
      bestMoveFrom: prevEval.bestMoveFrom,
      bestMoveTo: prevEval.bestMoveTo,
      topLines: prevEval.topLines,
    });

    for (let i = 0; i < total; i++) {
      const raw = msg.moves[i];
      const fenBefore = game.fen();
      const executed = game.move({
        from: raw.from,
        to: raw.to,
        promotion: raw.promotion,
      });
      if (!executed) break;

      const mover: PieceColor = executed.color;
      const fenAfter = game.fen();
      const afterEval = evaluatePositionFast(fenAfter);

      plyEvals.push({
        evalWhiteCp: afterEval.evalWhiteCp,
        mateIn: afterEval.mateIn,
        bestMoveSan: afterEval.bestMoveSan,
        bestMoveFrom: afterEval.bestMoveFrom,
        bestMoveTo: afterEval.bestMoveTo,
        topLines: afterEval.topLines,
      });

      const bestForMoverCp =
        mover === 'w' ? prevEval.evalWhiteCp : -prevEval.evalWhiteCp;
      const actualForMoverCp =
        mover === 'w' ? afterEval.evalWhiteCp : -afterEval.evalWhiteCp;

      const cpLoss = Math.max(0, bestForMoverCp - actualForMoverCp);
      const probBefore = cpToWinProb(bestForMoverCp);
      const probAfter = cpToWinProb(actualForMoverCp);
      const winProbDrop = Math.max(0, probBefore - probAfter);

      const matchesBest = prevEval.bestMoveSan === executed.san;

      // Brilliant (!!): piece sacrifice that maintains strong evaluation (not already +700 overkill, not losing)
      const isSacrifice =
        cpLoss <= 28 &&
        actualForMoverCp >= -40 &&
        bestForMoverCp <= 650 &&
        detectPieceSacrifice(game, mover, executed);

      // Tricky (!?): creates an "only-move" practical trap for the opponent
      const isTricky =
        !isSacrifice &&
        detectTrickyMove(afterEval, mover, cpLoss, actualForMoverCp);

      const classification = classifyMove(
        matchesBest,
        winProbDrop,
        cpLoss,
        isSacrifice,
        isTricky
      );

      counts[mover][classification] += 1;

      const moveAcc = Math.max(
        12,
        Math.min(100, 103.1668 * Math.exp(-4.0 * winProbDrop) - 3.1669)
      );
      const creditAcc =
        classification === 'brilliant' || matchesBest
          ? 100
          : classification === 'tricky'
          ? Math.max(moveAcc, 90)
          : moveAcc;

      if (mover === 'w') {
        whiteAccSum += creditAcc;
        whiteMovesCount += 1;
      } else {
        blackAccSum += creditAcc;
        blackMovesCount += 1;
      }

      records.push({
        ply: i + 1,
        san: executed.san,
        from: executed.from,
        to: executed.to,
        color: mover,
        fenBefore,
        fenAfter,
        evalAfterWhiteCp: afterEval.evalWhiteCp,
        mateIn: afterEval.mateIn,
        bestMoveSan: prevEval.bestMoveSan || executed.san,
        bestMoveFrom: prevEval.bestMoveFrom || executed.from,
        bestMoveTo: prevEval.bestMoveTo || executed.to,
        classification,
        cpLoss,
      });

      prevEval = afterEval;

      const progressMsg: WorkerResponse = {
        type: 'PROGRESS',
        requestId: msg.requestId,
        completed: i + 1,
        total,
      };
      self.postMessage(progressMsg);
    }

    const doneMsg: WorkerResponse = {
      type: 'GAME_DONE',
      requestId: msg.requestId,
      summary: {
        signature: msg.signature,
        moves: records,
        plyEvals,
        accuracyWhite:
          whiteMovesCount > 0 ? Math.round(whiteAccSum / whiteMovesCount) : 100,
        accuracyBlack:
          blackMovesCount > 0 ? Math.round(blackAccSum / blackMovesCount) : 100,
        counts,
      },
    };
    self.postMessage(doneMsg);
  }
};
