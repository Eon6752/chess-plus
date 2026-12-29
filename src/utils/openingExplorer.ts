import { Chess } from 'chess.js';
import { OPENING_CATALOG } from '../constants/openings';

export type ExplorerSource = 'masters' | 'lichess';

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

export interface ExplorerPositionData {
  eco: string | null;
  openingName: string | null;
  white: number;
  draws: number;
  black: number;
  total: number;
  moves: ExplorerMoveStat[];
  source: ExplorerSource | 'local';
}

const explorerCache = new Map<string, ExplorerPositionData>();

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
    source: 'local',
  };
}

/**
 * Queries the free, unlimited Lichess Opening Explorer API (Masters or Rated Players)
 * with in-memory caching and automatic local-book fallback.
 */
export async function fetchOpeningExplorer(
  fen: string,
  source: ExplorerSource = 'masters',
  signal?: AbortSignal
): Promise<ExplorerPositionData> {
  const cacheKey = `${source}|${fen}`;
  const cached = explorerCache.get(cacheKey);
  if (cached) return cached;

  const baseUrl =
    source === 'masters'
      ? 'https://explorer.lichess.ovh/masters'
      : 'https://explorer.lichess.ovh/lichess';

  const params = new URLSearchParams({
    fen,
    moves: '12',
    topGames: '0',
    recentGames: '0',
  });
  if (source === 'lichess') {
    params.set('ratings', '1600,1800,2000,2200,2500');
    params.set('speeds', 'blitz,rapid,classical');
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

    const white = Number(json.white) || 0;
    const draws = Number(json.draws) || 0;
    const black = Number(json.black) || 0;

    const result: ExplorerPositionData = {
      eco: json.opening?.eco || null,
      openingName: json.opening?.name || null,
      white,
      draws,
      black,
      total: white + draws + black,
      moves,
      source,
    };

    explorerCache.set(cacheKey, result);
    return result;
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') {
      throw err;
    }
    return queryLocalBookFallback(fen);
  }
}

export function formatGameCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}
