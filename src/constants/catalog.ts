import { BotProfile, GameModeDefinition } from '../types/chess';

export const BOT_PROFILES: BotProfile[] = [
  {
    id: 'stockfish-gm',
    elo: 3100,
    styleTag: 'balanced',
    available: true,
    avatarText: 'SF+',
    accentClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 ring-amber-500/35',
    name: {
      ru: 'Stockfish • Максимум',
      en: 'Stockfish • Maximum',
    },
    subtitle: {
      ru: 'Полная мощь движка (Skill 20)',
      en: 'Full engine strength (Skill 20)',
    },
    description: {
      ru: 'Настоящий движок Stockfish WASM в браузере на максимальной силе. Глубокий расчёт тактики, эндшпиля и позиционного давления.',
      en: 'Full-strength Stockfish WASM running right in your browser. Deep tactical calculation, endgame precision, and positional mastery.',
    },
  },
  {
    id: 'stockfish-master',
    elo: 2400,
    styleTag: 'balanced',
    available: true,
    avatarText: 'SF',
    accentClass: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 ring-cyan-500/30',
    name: {
      ru: 'Stockfish • Мастер',
      en: 'Stockfish • Master',
    },
    subtitle: {
      ru: 'Турнирный уровень мастера (Skill 14)',
      en: 'Tournament Master strength (Skill 14)',
    },
    description: {
      ru: 'Сбалансированный мастерский профиль Stockfish WASM: играет очень сильно и быстро, но оставляет редкие шансы в сложных позициях.',
      en: 'Master-tier Stockfish WASM profile: fast and formidable play while leaving subtle chances in sharp positions.',
    },
  },
  {
    id: 'berserk-ai',
    elo: 1950,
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
      ru: 'Агрессивный кастомный движок в фоновом потоке: двойной вес давления на короля, форсированные размены и постоянная охота за шахами.',
      en: 'Custom aggressive engine in a background thread: double weight on king pressure, forcing captures, and relentless check hunting.',
    },
  },
  {
    id: 'stockfish-club',
    elo: 1650,
    styleTag: 'tactical',
    available: true,
    avatarText: 'C1',
    accentClass: 'bg-violet-500/15 text-violet-600 dark:text-violet-400 ring-violet-500/30',
    name: {
      ru: 'Stockfish • Клубный',
      en: 'Stockfish • Club',
    },
    subtitle: {
      ru: 'Крепкий разрядник (Skill 6)',
      en: 'Solid club player (Skill 6)',
    },
    description: {
      ru: 'Ослабленный профиль Stockfish для комфортной и напряжённой борьбы: видит базовую тактику, но иногда ошибается в длинных комбинациях.',
      en: 'Tuned-down Stockfish profile for competitive human games: spots basic tactics while occasionally missing deep combinations.',
    },
  },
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
      ru: 'Лёгкий позиционный бот для тренировки дебютов, контроля центра и базовых тактических ударов.',
      en: 'Accessible positional bot for practicing openings, center control, and basic tactical strikes.',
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
      ru: 'Отлично подходит для новичков и быстрой проверки нестандартных расстановок из редактора.',
      en: 'Ideal for beginners and casually testing unusual piece setups created in the board editor.',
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
    id: 'fog-of-war',
    available: true,
    badge: { ru: 'Хит', en: 'Hot' },
    iconName: 'eye-off',
    name: {
      ru: 'Туман войны',
      en: 'Fog of War',
    },
    description: {
      ru: 'Видны только свои фигуры и битые/доступные клетки. Шахов и мата нет — чтобы победить, нужно выследить и съесть короля соперника!',
      en: 'Only your pieces and attacked/reachable squares are visible. No check or checkmate — hunt down and capture the enemy King to win!',
    },
  },
  {
    id: 'king-of-the-hill',
    available: true,
    iconName: 'sparkles',
    name: {
      ru: 'Царь горы',
      en: 'King of the Hill',
    },
    description: {
      ru: 'Особая зона в центре: поставьте мат или проведите своего короля на одну из четырёх центральных клеток (d4, e4, d5, e5).',
      en: 'Center hill zone: win by checkmate OR by bringing your King legally onto one of the four central squares (d4, e4, d5, e5).',
    },
  },
  {
    id: 'three-check',
    available: true,
    iconName: 'flame',
    name: {
      ru: 'Три шаха',
      en: 'Three-Check',
    },
    description: {
      ru: 'Динамичный атакующий режим со счётчиком шахов: побеждает тот, кто первым объявит 3 шаха королю соперника (или поставит мат).',
      en: 'Fast-paced tactical mode with a live check counter: deliver 3 checks to the enemy King (or checkmate) to win immediately.',
    },
  },
  {
    id: 'chess960',
    available: true,
    iconName: 'shuffle',
    name: {
      ru: 'Шахматы Фишера (Chess960)',
      en: 'Fischer Random (Chess960)',
    },
    description: {
      ru: 'Случайная симметричная расстановка фигур первого ряда при каждой новой партии — чистая тактика без заученных дебютов.',
      en: 'Randomized symmetric back-rank setup generated on every new match — pure calculation without memorized openings.',
    },
  },
];
