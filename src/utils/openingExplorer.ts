import { Chess } from 'chess.js';
import { OPENING_CATALOG } from '../constants/openings';
import { LiveEvalResult } from '../types/chess';

export type ExplorerSource = 'masters' | 'lichess-top' | 'lichess-club' | 'lichess';

export interface ExplorerMoveStat {
  uci: string;
  san: string;
  from: string;
  to: string;
  promotion?: string;
  white: number;
  draws: number;
  black: number;
  total: number;
  averageRating?: number;
}

export interface ExplorerTopGame {
  id: string;
  whiteName: string;
  whiteRating: number;
  blackName: string;
  blackRating: number;
  winner: 'white' | 'black' | 'draw';
  year?: number;
  month?: string;
}

export interface ExplorerPositionData {
  eco: string | null;
  openingName: string | null;
  white: number;
  draws: number;
  black: number;
  total: number;
  moves: ExplorerMoveStat[];
  topGames: ExplorerTopGame[];
  source: ExplorerSource | 'local';
}

const explorerCache = new Map<string, ExplorerPositionData>();
const cloudEvalCache = new Map<string, (LiveEvalResult & { depth: number; isCloud: true }) | null>();

/**
 * Queries Lichess Cloud Stockfish Eval (depth 35–60+) for opening positions.
 * Returns null if the position is not in the cloud cache (caller falls back to local Stockfish 18).
 */
export async function fetchLichessCloudEval(
  fen: string,
  signal?: AbortSignal
): Promise<(LiveEvalResult & { depth: number; isCloud: true }) | null> {
  if (cloudEvalCache.has(fen)) {
    return cloudEvalCache.get(fen) ?? null;
  }

  try {
    const params = new URLSearchParams({ fen, multiPv: '3' });
    const res = await fetch(`https://lichess.org/api/cloud-eval?${params.toString()}`, {
      signal,
    });
    if (!res.ok) {
      if (res.status === 404) {
        cloudEvalCache.set(fen, null);
      }
      return null;
    }
    const json = await res.json();
    const pvs: Array<{ moves?: string; cp?: number; mate?: number }> = json.pvs || [];
    if (pvs.length === 0) {
      cloudEvalCache.set(fen, null);
      return null;
    }

    const topLines: LiveEvalResult['topLines'] = [];
    let bestMoveSan: string | null = null;
    let bestMoveFrom: string | null = null;
    let bestMoveTo: string | null = null;
    let bestEvalWhiteCp = 0;
    let bestMateIn: number | null = null;

    for (let i = 0; i < Math.min(3, pvs.length); i++) {
      const pv = pvs[i];
      const firstUci = (pv.moves || '').trim().split(/\s+/)[0];
      if (!firstUci || firstUci.length < 4) continue;
      const from = firstUci.slice(0, 2);
      const to = firstUci.slice(2, 4);
      const promotion = firstUci[4] as 'q' | 'r' | 'b' | 'n' | undefined;
      try {
        const g = new Chess(fen);
        const m = g.move({ from, to, promotion: promotion || 'q' });
        if (!m) continue;
        const evalWhiteCp =
          typeof pv.mate === 'number'
            ? pv.mate > 0
              ? 30000 - Math.abs(pv.mate) * 50
              : -30000 + Math.abs(pv.mate) * 50
            : Number(pv.cp) || 0;

        topLines.push({
          san: m.san,
          from: m.from,
          to: m.to,
          evalWhiteCp,
        });

        if (i === 0) {
          bestMoveSan = m.san;
          bestMoveFrom = m.from;
          bestMoveTo = m.to;
          bestEvalWhiteCp = evalWhiteCp;
          bestMateIn = typeof pv.mate === 'number' ? pv.mate : null;
        }
      } catch {
        // skip invalid uci
      }
    }

    if (topLines.length === 0) {
      cloudEvalCache.set(fen, null);
      return null;
    }

    const result: LiveEvalResult & { depth: number; isCloud: true } = {
      evalWhiteCp: bestEvalWhiteCp,
      mateIn: bestMateIn,
      bestMoveSan,
      bestMoveFrom,
      bestMoveTo,
      topLines,
      depth: Number(json.depth) || 40,
      isCloud: true,
    };
    cloudEvalCache.set(fen, result);
    return result;
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') throw err;
    return null;
  }
}

/**
 * Local instant fallback tree built from our curated OPENING_CATALOG
 * so the Explorer still shows moves if the user is offline or rate-limited.
 */
function queryLocalBookFallback(fen: string): ExplorerPositionData {
  const targetBoardKey = fen.split(' ').slice(0, 3).join(' ');
  const moveCounts = new Map<
    string,
    { san: string; from: string; to: string; promotion?: string; count: number }
  >();
  let matchedEco: string | null = null;
  let matchedName: string | null = null;

  for (const family of OPENING_CATALOG) {
    for (const branch of family.branches) {
      const g = new Chess();
      for (const san of branch.moves) {
        const curKey = g.fen().split(' ').slice(0, 3).join(' ');
        const m = g.move(san);
        if (!m) break;
        if (curKey === targetBoardKey) {
          const uci = `${m.from}${m.to}${m.promotion || ''}`;
          const prev = moveCounts.get(uci);
          moveCounts.set(uci, {
            san: m.san,
            from: m.from,
            to: m.to,
            promotion: m.promotion,
            count: (prev?.count || 0) + 1,
          });
          matchedEco = branch.eco;
          matchedName = `${family.name.en}: ${branch.name.en}`;
        }
      }
    }
  }

  const moves: ExplorerMoveStat[] = Array.from(moveCounts.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .map(([uci, info]) => ({
      uci,
      san: info.san,
      from: info.from,
      to: info.to,
      promotion: info.promotion,
      white: info.count * 38,
      draws: info.count * 30,
      black: info.count * 32,
      total: info.count * 100,
    }));

  return {
    eco: matchedEco,
    openingName: matchedName,
    white: moves.reduce((s, m) => s + m.white, 0),
    draws: moves.reduce((s, m) => s + m.draws, 0),
    black: moves.reduce((s, m) => s + m.black, 0),
    total: moves.reduce((s, m) => s + m.total, 0),
    moves,
    topGames: [],
    source: 'local',
  };
}

/**
 * Queries the free, unlimited Lichess Opening Explorer API
 * across 4 tiers: OTB Masters, Online 2200+, Club 1600-2000, and All Players (billions of games),
 * returning up to 20 candidate moves + top reference games.
 */
export async function fetchOpeningExplorer(
  fen: string,
  source: ExplorerSource = 'masters',
  signal?: AbortSignal
): Promise<ExplorerPositionData> {
  const cacheKey = `${source}|${fen}`;
  const cached = explorerCache.get(cacheKey);
  if (cached) return cached;

  const isMasters = source === 'masters';
  const baseUrl = isMasters
    ? 'https://explorer.lichess.ovh/masters'
    : 'https://explorer.lichess.ovh/lichess';

  const params = new URLSearchParams({
    fen,
    moves: '20',
    topGames: '5',
    recentGames: '0',
  });

  if (source === 'lichess-top') {
    params.set('ratings', '2200,2500');
    params.set('speeds', 'blitz,rapid,classical');
  } else if (source === 'lichess-club') {
    params.set('ratings', '1600,1800,2000');
    params.set('speeds', 'blitz,rapid,classical');
  } else if (source === 'lichess') {
    params.set('ratings', '0,1000,1200,1400,1600,1800,2000,2200,2500');
    params.set('speeds', 'bullet,blitz,rapid,classical');
  }

  try {
    const res = await fetch(`${baseUrl}?${params.toString()}`, { signal });
    if (!res.ok) {
      throw new Error(`HTTP_${res.status}`);
    }
    const json = await res.json();
    const moves: ExplorerMoveStat[] = (json.moves || []).map(
      (m: {
        uci: string;
        san: string;
        white: number;
        draws: number;
        black: number;
        averageRating?: number;
      }) => {
        const white = Number(m.white) || 0;
        const draws = Number(m.draws) || 0;
        const black = Number(m.black) || 0;
        return {
          uci: m.uci,
          san: m.san,
          from: m.uci.slice(0, 2),
          to: m.uci.slice(2, 4),
          promotion: m.uci[4] || undefined,
          white,
          draws,
          black,
          total: white + draws + black,
          averageRating: m.averageRating,
        };
      }
    );

    const topGames: ExplorerTopGame[] = (json.topGames || []).slice(0, 5).map(
      (g: {
        id: string;
        winner?: 'white' | 'black' | null;
        year?: number;
        month?: string;
        white?: { name?: string; rating?: number };
        black?: { name?: string; rating?: number };
      }) => ({
        id: g.id,
        whiteName: g.white?.name || 'White',
        whiteRating: Number(g.white?.rating) || 0,
        blackName: g.black?.name || 'Black',
        blackRating: Number(g.black?.rating) || 0,
        winner: g.winner === 'white' ? 'white' : g.winner === 'black' ? 'black' : 'draw',
        year: g.year,
        month: g.month,
      })
    );

    const white = Number(json.white) || 0;
    const draws = Number(json.draws) || 0;
    const black = Number(json.black) || 0;

    const data: ExplorerPositionData = {
      eco: json.opening?.eco || null,
      openingName: json.opening?.name || null,
      white,
      draws,
      black,
      total: white + draws + black,
      moves,
      topGames,
      source,
    };

    explorerCache.set(cacheKey, data);
    return data;
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') throw err;
    return queryLocalBookFallback(fen);
  }
}

export function formatGameCount(n: number): string {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}K`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}
