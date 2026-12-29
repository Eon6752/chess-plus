import {
  ChessPuzzle,
  LEARN_THEMES,
  LearnDifficulty,
  LearnThemeKey,
} from '../constants/learnCatalog';
import { PieceColor } from '../types/chess';

interface CompactPuzzleRecord {
  id: string;
  d: 'b' | 'i' | 'a';
  t: LearnThemeKey;
  r: number;
  f: string;
  c: PieceColor;
  s: string[];
}

const THEME_LABEL_MAP = Object.fromEntries(
  LEARN_THEMES.map((t) => [t.key, t.label])
) as Record<LearnThemeKey, { ru: string; en: string }>;

const THEME_HINT_RU: Record<LearnThemeKey, string> = {
  mate: 'Найдите форсированный мат!',
  fork: 'Найдите двойной удар (вилку), выигрывающий материал!',
  pin: 'Используйте связку, чтобы выиграть фигуру или поставить мат!',
  skewer: 'Примените линейный удар (рентген) по важной линии!',
  discovered: 'Найдите вскрытое нападение или двойной шах!',
  deflection: 'Отвлеките или завлеките ключевого защитника!',
  'classic-mates': 'Поставьте классический матовый финал!',
  sacrifice: 'Найдите решающую жертву или атаку на короля!',
  endgame: 'Найдите единственный выигрывающий путь в эндшпиле!',
};

const THEME_HINT_EN: Record<LearnThemeKey, string> = {
  mate: 'Find the forced checkmate!',
  fork: 'Find the winning fork!',
  pin: 'Exploit the pin to win material or deliver mate!',
  skewer: 'Deliver a winning skewer along the line!',
  discovered: 'Unleash a discovered attack or double check!',
  deflection: 'Deflect or decoy the key defender!',
  'classic-mates': 'Deliver the classic checkmate pattern!',
  sacrifice: 'Find the decisive sacrifice or king attack!',
  endgame: 'Find the precise winning endgame continuation!',
};

let cachedPuzzles: ChessPuzzle[] | null = null;
let inflightPromise: Promise<ChessPuzzle[]> | null = null;

function hydrateRecord(rec: CompactPuzzleRecord, index: number): ChessPuzzle {
  const difficulty: LearnDifficulty =
    rec.d === 'b' ? 'basic' : rec.d === 'i' ? 'intermediate' : 'advanced';
  const themeLabel = THEME_LABEL_MAP[rec.t] || { ru: 'Тактика', en: 'Tactics' };
  const sideRu = rec.c === 'w' ? 'Ход белых.' : 'Ход чёрных.';
  const sideEn = rec.c === 'w' ? 'White to move.' : 'Black to move.';
  const moveSteps = Math.ceil(rec.s.length / 2);
  const lineStr = rec.s.join(' ');

  return {
    id: rec.id,
    difficulty,
    themeKey: rec.t,
    rating: rec.r,
    theme: themeLabel,
    bookSource: {
      ru: 'База Lichess • Проверено Stockfish',
      en: 'Lichess DB • Stockfish Verified',
    },
    title: {
      ru: `${themeLabel.ru} #${index + 1}`,
      en: `${themeLabel.en} #${index + 1}`,
    },
    prompt: {
      ru: `${sideRu} ${THEME_HINT_RU[rec.t]} (${moveSteps} ${moveSteps === 1 ? 'ход' : moveSteps < 5 ? 'хода' : 'ходов'})`,
      en: `${sideEn} ${THEME_HINT_EN[rec.t]} (${moveSteps} ${moveSteps === 1 ? 'move' : 'moves'})`,
    },
    explanation: {
      ru: `Точное решение: ${lineStr}`,
      en: `Exact solution: ${lineStr}`,
    },
    fen: rec.f,
    playerColor: rec.c,
    solution: rec.s,
  };
}

export async function loadVerifiedPuzzles(): Promise<ChessPuzzle[]> {
  if (cachedPuzzles) return cachedPuzzles;
  if (inflightPromise) return inflightPromise;

  const baseUrl =
    (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL || '/';
  const url = `${baseUrl}puzzles-1000.json`;
  inflightPromise = fetch(url)
    .then(async (res) => {
      if (!res.ok) throw new Error(`HTTP_${res.status}`);
      const raw: CompactPuzzleRecord[] = await res.json();
      cachedPuzzles = raw.map((rec, idx) => hydrateRecord(rec, idx));
      return cachedPuzzles;
    })
    .catch(() => {
      inflightPromise = null;
      return [];
    });

  return inflightPromise;
}
