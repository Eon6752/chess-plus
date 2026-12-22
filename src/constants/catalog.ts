import { BotProfile, GameModeDefinition } from '../types/chess';

export const BOT_PROFILES: BotProfile[] = [
  {
    id: 'tactical-club',
    elo: 1350,
    styleTag: 'tactical',
    available: true,
    avatarText: 'A1',
    accentClass: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 ring-indigo-500/30',
    name: {
      ru: 'Атлас • Тактик',
      en: 'Atlas • Tactician',
    },
    subtitle: {
      ru: 'Базовый расчёт и контроль центра',
      en: 'Positional play & center control',
    },
    description: {
      ru: 'Стартовый встроенный бот для проверки партий и кастомных позиций. Оценивает материал, центр и тактические взятия.',
      en: 'Built-in starter bot for testing games and custom positions. Evaluates material, center control, and tactical captures.',
    },
  },
  {
    id: 'berserk-ai',
    elo: 1900,
    styleTag: 'aggressive',
    available: true,
    avatarText: 'BK',
    accentClass: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 ring-rose-500/30',
    name: {
      ru: 'Берсерк • Атакующий',
      en: 'Berserk • Aggressor',
    },
    subtitle: {
      ru: 'Жертвует всё ради атаки на короля',
      en: 'Sacrifices anything for a king attack',
    },
    description: {
      ru: 'Сильный агрессивный движок в фоновом потоке: перебор на 3–5 полуходов с форсированными разменами, двойной вес атаки на короля и любовь к шахам. Заметно сильнее остальных ботов.',
      en: 'Strong aggressive engine in a background thread: 3–5 ply search with forcing capture lines, double weight on king attacks and a love for checks. Much stronger than the other bots.',
    },
  },
  {
    id: 'novice-bot',
    elo: 700,
    styleTag: 'chaotic',
    available: true,
    avatarText: 'N0',
    accentClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 ring-emerald-500/30',
    name: {
      ru: 'Импульс • Новичок',
      en: 'Pulse • Novice',
    },
    subtitle: {
      ru: 'Лёгкий уровень, допускает неточности',
      en: 'Relaxed play with human-like mistakes',
    },
    description: {
      ru: 'Отлично подходит для быстрой проверки нестандартных расстановок из редактора.',
      en: 'Ideal for casually testing unusual piece setups created in the board editor.',
    },
  },
  {
    id: 'local-human',
    elo: '2P',
    styleTag: 'human',
    available: true,
    avatarText: '2P',
    accentClass: 'bg-zinc-500/15 text-zinc-700 dark:text-zinc-300 ring-zinc-500/30',
    name: {
      ru: 'Свободный анализ (2 игрока)',
      en: 'Free Analysis (2 Players)',
    },
    subtitle: {
      ru: 'Ходы за обе стороны без вмешательства ИИ',
      en: 'Play both sides manually without AI',
    },
    description: {
      ru: 'Удобный режим для разбора вариантов, рисования стрелок и ручного разыгрывания позиций.',
      en: 'Great for exploring lines, drawing tactical arrows, and playing out custom positions manually.',
    },
  },
  {
    id: 'stockfish-master',
    elo: 2400,
    styleTag: 'balanced',
    available: false,
    avatarText: 'SF',
    accentClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 ring-amber-500/30',
    name: {
      ru: 'Stockfish WASM • Мастер',
      en: 'Stockfish WASM • Master',
    },
    subtitle: {
      ru: 'Многопоточный движок в Web Worker',
      en: 'Multi-threaded engine in Web Worker',
    },
    description: {
      ru: 'Следующий этап подключения: полноценный движок Stockfish с тонкой настройкой силы (ELO 1000–3000).',
      en: 'Next integration milestone: full Stockfish WASM engine with adjustable strength (ELO 1000–3000).',
    },
  },
];

export const GAME_MODES: GameModeDefinition[] = [
  {
    id: 'standard',
    available: true,
    iconName: 'crown',
    name: {
      ru: 'Классические шахматы',
      en: 'Standard Chess',
    },
    description: {
      ru: 'Полные правила ФИДЕ: рокировки, взятие на проходе, превращение пешек и запуск с любой позиции из редактора.',
      en: 'Full FIDE rules: castling, en passant, promotion, plus instant launch from any modeled editor position.',
    },
  },
  {
    id: 'chess960',
    available: false,
    iconName: 'shuffle',
    name: {
      ru: 'Шахматы Фишера (Chess960)',
      en: 'Fischer Random (Chess960)',
    },
    description: {
      ru: 'Случайная симметричная расстановка фигур первого ряда — чистая тактика без заученных дебютов.',
      en: 'Randomized back-rank piece placement eliminating memorized opening theory.',
    },
  },
  {
    id: 'king-of-the-hill',
    available: false,
    iconName: 'sparkles',
    name: {
      ru: 'Царь горы',
      en: 'King of the Hill',
    },
    description: {
      ru: 'Дополнительное условие победы: проведите своего короля на одну из четырёх центральных клеток (d4, e4, d5, e5).',
      en: 'Alternate victory condition: bring your King safely to one of the four central squares (d4, e4, d5, e5).',
    },
  },
  {
    id: 'three-check',
    available: false,
    iconName: 'flame',
    name: {
      ru: 'Три шаха',
      en: 'Three-Check',
    },
    description: {
      ru: 'Динамичный атакующий режим со счётчиком шахов: побеждает тот, кто первым объявит 3 шаха королю соперника.',
      en: 'Fast-paced tactical mode with a check counter: deliver 3 checks to the enemy King to win immediately.',
    },
  },
  {
    id: 'custom-rules-sandbox',
    available: false,
    iconName: 'layers',
    name: {
      ru: 'Конструктор своих правил',
      en: 'Custom Rules Builder',
    },
    description: {
      ru: 'Модульный слот для особых клеток, порталов, тумана войны, модификаторов ходов и нестандартных фигур.',
      en: 'Modular slot for special tiles, portals, fog of war, custom piece movement vectors, and rule modifiers.',
    },
  },
];
