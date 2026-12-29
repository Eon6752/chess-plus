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

function isWasmSupported(): boolean {
  try {
    return (
      typeof WebAssembly === 'object' &&
      WebAssembly.validate(
        Uint8Array.of(0x0, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00)
      )
    );
  } catch {
    return false;
  }
}

function getStockfishWorkerUrl(): string {
  const file = isWasmSupported() ? 'stockfish.wasm.js' : 'stockfish.js';
  return new URL(`./stockfish/${file}`, document.baseURI).href;
}

interface ParsedPvLine {
  multipv: number;
  depth: number;
  evalWhiteCp: number;
  mateInWhite: number | null;
  firstMoveUci: string;
}

interface StockfishPositionResult extends LiveEvalResult {
  secondBestEvalWhiteCp: number | null;
}

function uciToMoveDetails(
  fen: string,
  uci: string
): { san: string; from: string; to: string; promotion?: PieceRole } | null {
  if (!uci || uci.length < 4 || uci === '(none)') return null;
  try {
    const g = new Chess(fen);
    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const promotion = (uci[4] as PieceRole | undefined) || undefined;
    const m = g.move({ from, to, promotion });
    if (!m) return null;
    return { san: m.san, from: m.from, to: m.to, promotion: m.promotion };
  } catch {
    return null;
  }
}

export class StockfishEngine {
  private worker: Worker | null = null;
  private readyPromise: Promise<void> | null = null;
  private lineListeners: Set<(line: string) => void> = new Set();
  private queue: Promise<unknown> = Promise.resolve();

  private ensureWorker(): Promise<void> {
    if (this.worker && this.readyPromise) return this.readyPromise;

    this.readyPromise = new Promise<void>((resolve, reject) => {
      try {
        const w = new Worker(getStockfishWorkerUrl());
        this.worker = w;

        const onInitLine = (line: string) => {
          if (line === 'uciok') {
            w.postMessage('isready');
          } else if (line === 'readyok') {
            this.lineListeners.delete(onInitLine);
            resolve();
          }
        };

        w.onmessage = (e: MessageEvent<string>) => {
          const raw = typeof e.data === 'string' ? e.data.trim() : '';
          if (!raw) return;
          for (const line of raw.split(/\r?\n/)) {
            const trimmed = line.trim();
            if (!trimmed) continue;
            for (const fn of Array.from(this.lineListeners)) {
              fn(trimmed);
            }
          }
        };

        w.onerror = (err) => {
          reject(err);
        };

        this.lineListeners.add(onInitLine);
        w.postMessage('uci');
      } catch (err) {
        reject(err);
      }
    });

    return this.readyPromise;
  }

  private enqueue<T>(task: () => Promise<T>): Promise<T> {
    const next = this.queue.then(task, task);
    this.queue = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  }

  private sendSyncReady(): Promise<void> {
    return new Promise((resolve) => {
      if (!this.worker) {
        resolve();
        return;
      }
      const listener = (line: string) => {
        if (line === 'readyok') {
          this.lineListeners.delete(listener);
          resolve();
        }
      };
      this.lineListeners.add(listener);
      this.worker.postMessage('isready');
    });
  }

  public getBotMove(
    fen: string,
    options: { skillLevel: number; contempt?: number; depth?: number; movetimeMs?: number }
  ): Promise<{ from: string; to: string; promotion?: PieceRole } | null> {
    return this.enqueue(async () => {
      await this.ensureWorker();
      const w = this.worker!;

      w.postMessage('stop');
      w.postMessage('setoption name MultiPV value 1');
      w.postMessage(`setoption name Skill Level value ${options.skillLevel}`);
      w.postMessage(`setoption name Contempt value ${options.contempt ?? 15}`);
      await this.sendSyncReady();

      const uciMove = await new Promise<string | null>((resolve) => {
        const timeout = window.setTimeout(() => {
          w.postMessage('stop');
        }, (options.movetimeMs ?? 1200) + 2500);

        const listener = (line: string) => {
          if (line.startsWith('bestmove ')) {
            window.clearTimeout(timeout);
            this.lineListeners.delete(listener);
            const parts = line.split(/\s+/);
            resolve(parts[1] && parts[1] !== '(none)' ? parts[1] : null);
          }
        };

        this.lineListeners.add(listener);
        w.postMessage(`position fen ${fen}`);
        if (options.depth) {
          w.postMessage(`go depth ${options.depth}`);
        } else {
          w.postMessage(`go movetime ${options.movetimeMs ?? 800}`);
        }
      });

      if (!uciMove) return null;
      const details = uciToMoveDetails(fen, uciMove);
      return details
        ? { from: details.from, to: details.to, promotion: details.promotion }
        : null;
    });
  }

  public evaluatePosition(
    fen: string,
    depth = 10,
    multiPv = 3
  ): Promise<StockfishPositionResult> {
    return this.enqueue(async () => {
      const game = new Chess(fen);
      if (game.isGameOver()) {
        const isMate = game.isCheckmate();
        const turn = game.turn();
        return {
          evalWhiteCp: isMate ? (turn === 'w' ? -30000 : 30000) : 0,
          secondBestEvalWhiteCp: null,
          mateIn: isMate ? (turn === 'w' ? -1 : 1) : null,
          bestMoveSan: null,
          bestMoveFrom: null,
          bestMoveTo: null,
          topLines: [],
        };
      }

      await this.ensureWorker();
      const w = this.worker!;
      const turnColor: PieceColor = game.turn();
      const perspectiveSign = turnColor === 'w' ? 1 : -1;

      w.postMessage('stop');
      w.postMessage('setoption name UCI_LimitStrength value false');
      w.postMessage('setoption name Skill Level value 20');
      w.postMessage('setoption name Contempt value 0');
      w.postMessage(`setoption name MultiPV value ${multiPv}`);
      await this.sendSyncReady();

      const pvByIndex = new Map<number, ParsedPvLine>();

      await new Promise<void>((resolve) => {
        const safetyTimer = window.setTimeout(() => {
          w.postMessage('stop');
        }, 6500);

        const listener = (line: string) => {
          if (
            line.startsWith('info ') &&
            line.includes(' pv ') &&
            line.includes(' score ') &&
            !line.includes(' upperbound') &&
            !line.includes(' lowerbound')
          ) {
            const depthMatch = line.match(/\bdepth (\d+)/);
            const mpvMatch = line.match(/\bmultipv (\d+)/);
            const cpMatch = line.match(/\bscore cp (-?\d+)/);
            const mateMatch = line.match(/\bscore mate (-?\d+)/);
            const pvMatch = line.match(/\bpv ([a-h][1-8][a-h][1-8][qrbn]?)/);

            if (pvMatch && (cpMatch || mateMatch)) {
              const d = depthMatch ? Number(depthMatch[1]) : 1;
              const mpv = mpvMatch ? Number(mpvMatch[1]) : 1;
              let evalWhiteCp = 0;
              let mateInWhite: number | null = null;

              if (mateMatch) {
                const rawMate = Number(mateMatch[1]);
                mateInWhite = rawMate * perspectiveSign;
                evalWhiteCp =
                  mateInWhite > 0
                    ? 30000 - Math.abs(mateInWhite) * 50
                    : -30000 + Math.abs(mateInWhite) * 50;
              } else if (cpMatch) {
                evalWhiteCp = Number(cpMatch[1]) * perspectiveSign;
              }

              const prev = pvByIndex.get(mpv);
              if (!prev || d >= prev.depth) {
                pvByIndex.set(mpv, {
                  multipv: mpv,
                  depth: d,
                  evalWhiteCp,
                  mateInWhite,
                  firstMoveUci: pvMatch[1],
                });
              }
            }
          } else if (line.startsWith('bestmove ')) {
            window.clearTimeout(safetyTimer);
            this.lineListeners.delete(listener);
            resolve();
          }
        };

        this.lineListeners.add(listener);
        w.postMessage(`position fen ${fen}`);
        w.postMessage(`go depth ${depth}`);
      });

      const orderedPvs = Array.from(pvByIndex.values()).sort(
        (a, b) => a.multipv - b.multipv
      );
      const bestPv = orderedPvs[0];
      const secondPv = orderedPvs[1] || null;

      if (!bestPv) {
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

      const bestDetails = uciToMoveDetails(fen, bestPv.firstMoveUci);
      const topLines: LiveEvalResult['topLines'] = [];

      for (const pv of orderedPvs.slice(0, 3)) {
        const det = uciToMoveDetails(fen, pv.firstMoveUci);
        if (det) {
          topLines.push({
            san: det.san,
            from: det.from,
            to: det.to,
            evalWhiteCp: pv.evalWhiteCp,
          });
        }
      }

      return {
        evalWhiteCp: bestPv.evalWhiteCp,
        secondBestEvalWhiteCp: secondPv ? secondPv.evalWhiteCp : null,
        mateIn: bestPv.mateInWhite,
        bestMoveSan: bestDetails ? bestDetails.san : null,
        bestMoveFrom: bestDetails ? bestDetails.from : null,
        bestMoveTo: bestDetails ? bestDetails.to : null,
        topLines,
      };
    });
  }

  public terminate() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
      this.readyPromise = null;
    }
  }
}

function cpToWinProb(cp: number): number {
  const clamped = Math.max(-1500, Math.min(1500, cp));
  return 1 / (1 + Math.pow(10, -clamped / 400));
}

function detectPieceSacrifice(gameAfterMove: Chess, mover: PieceColor, move: Move): boolean {
  if (gameAfterMove.isGameOver()) return false;

  const oppCaptures = gameAfterMove
    .moves({ verbose: true })
    .filter((reply) => Boolean(reply.captured));

  const movedValue = PIECE_BASE_CP[move.piece];
  const capturedValue = move.captured ? PIECE_BASE_CP[move.captured] : 0;

  for (const cap of oppCaptures) {
    if (!cap.captured) continue;
    const victimVal = PIECE_BASE_CP[cap.captured];
    const attackerVal = PIECE_BASE_CP[cap.piece];

    if (victimVal >= 320 && victimVal - attackerVal >= 180) {
      return true;
    }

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

function detectTrickyMove(
  afterEval: StockfishPositionResult,
  mover: PieceColor,
  cpLoss: number,
  actualForMoverCp: number
): boolean {
  if (cpLoss > 90 || actualForMoverCp < -260 || Math.abs(actualForMoverCp) > 950) {
    return false;
  }
  if (afterEval.secondBestEvalWhiteCp === null) return false;

  const scoreAfterOppBest =
    mover === 'w' ? afterEval.evalWhiteCp : -afterEval.evalWhiteCp;
  const scoreAfterOppSecond =
    mover === 'w' ? afterEval.secondBestEvalWhiteCp : -afterEval.secondBestEvalWhiteCp;

  return scoreAfterOppSecond - scoreAfterOppBest >= 135;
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
  if (playedMatchesBest || cpLoss <= 15) {
    if (isTrickyTrap) return 'tricky';
    return 'best';
  }
  if (winProbDrop <= 0.03 || cpLoss <= 38) return 'excellent';
  if (winProbDrop <= 0.075 || cpLoss <= 75) return 'good';
  if (winProbDrop <= 0.145 || cpLoss <= 145) return 'inaccuracy';
  if (winProbDrop <= 0.26 || cpLoss <= 270) return 'mistake';
  return 'blunder';
}

export async function runStockfishGameReview(
  engine: StockfishEngine,
  signature: string,
  startFen: string,
  rawMoves: { from: string; to: string; promotion?: PieceRole }[],
  onProgress: (completed: number, total: number) => void,
  isCancelled: () => boolean
): Promise<GameReviewSummary | null> {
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
  const game = new Chess(startFen);
  const total = rawMoves.length;
  // Adaptive depth so long 80-ply games still complete in ~2 seconds while short games analyze deeper
  const reviewDepth = total > 50 ? 8 : 10;

  let whiteAccSum = 0;
  let whiteMovesCount = 0;
  let blackAccSum = 0;
  let blackMovesCount = 0;

  let prevEval = await engine.evaluatePosition(game.fen(), reviewDepth, 3);
  if (isCancelled()) return null;

  plyEvals.push({
    evalWhiteCp: prevEval.evalWhiteCp,
    mateIn: prevEval.mateIn,
    bestMoveSan: prevEval.bestMoveSan,
    bestMoveFrom: prevEval.bestMoveFrom,
    bestMoveTo: prevEval.bestMoveTo,
    topLines: prevEval.topLines,
  });

  for (let i = 0; i < total; i++) {
    if (isCancelled()) return null;
    const raw = rawMoves[i];
    const fenBefore = game.fen();
    let executed: Move | null = null;
    try {
      executed = game.move({
        from: raw.from,
        to: raw.to,
        promotion: raw.promotion,
      });
    } catch {
      executed = null;
    }
    if (!executed) break;

    const mover: PieceColor = executed.color;
    const fenAfter = game.fen();
    const afterEval = await engine.evaluatePosition(fenAfter, reviewDepth, 3);
    if (isCancelled()) return null;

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

    const isSacrifice =
      cpLoss <= 30 &&
      actualForMoverCp >= -40 &&
      bestForMoverCp <= 700 &&
      detectPieceSacrifice(game, mover, executed);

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
    onProgress(i + 1, total);
  }

  return {
    signature,
    moves: records,
    plyEvals,
    accuracyWhite:
      whiteMovesCount > 0 ? Math.round(whiteAccSum / whiteMovesCount) : 100,
    accuracyBlack:
      blackMovesCount > 0 ? Math.round(blackAccSum / blackMovesCount) : 100,
    counts,
  };
}
