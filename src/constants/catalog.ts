import { BotProfile, GameModeDefinition } from '../types/chess';

export const BOT_PROFILES: BotProfile[] = [
  {
    id: 'stockfish-gm',
    elo: 3100,
    chessiksReward: 250,
    styleTag: 'balanced',
    available: true,
    avatarText: 'SF+',
    avatarImage: './icons/bot-stockfish-gm.jpg',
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
    chessiksReward: 120,
    styleTag: 'balanced',
    available: true,
    avatarText: 'SF',
    avatarImage: './icons/bot-stockfish-master.jpg',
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
    chessiksReward: 75,
    styleTag: 'aggressive',
    available: true,
    avatarText: 'BK',
    avatarImage: './icons/bot-berserk.jpg',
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
    id: 'spell-master',
    elo: 1900,
    chessiksReward: 65,
    styleTag: 'tactical',
    available: true,
    avatarText: 'MG',
    avatarImage: './icons/bot-spell-master.jpg',
    accentClass: 'bg-violet-500/15 text-violet-600 dark:text-violet-300 ring-violet-500/40',
    name: {
      ru: 'Архимаг • Мастер магии',
      en: 'Archmage • Spell Master',
    },
    subtitle: {
      ru: 'Спец-бот для Магических шахмат (владеет всеми 9 навыками)',
      en: 'Dedicated Spell Chess boss — masters all 9 spells',
    },
    description: {
      ru: 'Специальный гроссмейстер для «Магических шахмат»: уходит из-под бомбардировок, замораживает атакующие фигуры, прикрывается щитом, проводит «Допрос КГБ» и призывает Орду Чингисхана!',
      en: 'Built specifically for Spell Chess: dodges bombardments, freezes attackers, shields key pieces, runs KGB Interrogations, and unleashes Genghis Khan’s Horde!',
    },
  },
  {
    id: 'queen-boss',
    elo: 1669,
    chessiksReward: 150,
    styleTag: 'aggressive',
    available: true,
    avatarText: '3Q',
    avatarImage: './icons/bot-queen-boss.jpg',
    accentClass: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 ring-rose-500/35',
    name: {
      ru: 'Sydney Sweeney',
      en: 'Sydney Sweeney',
    },
    subtitle: {
      ru: '3 ферзя на 10 ходов → затем ладьи • Награда: аватар',
      en: '3 Queens for 10 moves → then Rooks • Reward: Avatar',
    },
    description: {
      ru: 'Особый босс-испытание (1669 ELO): выходит с 2 дополнительными ферзями вместо ладей, но после 10-го хода боковые ферзи возвращаются в форму ладей! Победите её, чтобы открыть аватарку.',
      en: 'Special boss challenge (1669 ELO): starts with 2 extra Queens instead of Rooks, which revert back into Rooks after move 10! Defeat her to unlock her exclusive avatar.',
    },
  },
  {
    id: 'stockfish-club',
    elo: 1650,
    chessiksReward: 45,
    styleTag: 'tactical',
    available: true,
    avatarText: 'C1',
    avatarImage: './icons/bot-stockfish-club.jpg',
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
    chessiksReward: 25,
    styleTag: 'tactical',
    available: true,
    avatarText: 'A1',
    avatarImage: './icons/bot-atlas.svg',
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
    chessiksReward: 10,
    styleTag: 'chaotic',
    available: true,
    avatarText: 'N0',
    avatarImage: './icons/bot-pulse.jpg',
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
    id: 'coach-evil-levy',
    elo: 1500,
    styleTag: 'tactical',
    available: true,
    avatarText: 'EL',
    avatarImage: './icons/coach-evil-levy.jpg',
    accentClass: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 ring-rose-500/35',
    name: {
      ru: 'Evil Levy • Тренер',
      en: 'Evil Levy • Coach',
    },
    subtitle: {
      ru: 'Персональный тренер с выбором ELO и разбором каждого хода',
      en: 'Personal chess coach with custom ELO and live move commentary',
    },
    description: {
      ru: 'Харизматичный тренер Evil Levy играет на выбранном вами рейтинге (800–2500 ELO), комментирует каждый ваш ход в реальном времени и подсказывает лучший стратегический план.',
      en: 'Evil Levy plays at your chosen ELO (800–2500), roasts blunders, praises sharp moves in real time, and guides your strategic plan.',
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
    winCondition: {
      ru: 'Поставьте мат королю соперника',
      en: 'Checkmate the opponent’s King',
    },
    rules: {
      ru: [
        'Действуют полные классические правила ФИДЕ, включая рокировку, взятие на проходе и превращение пешек.',
        'Короля нельзя оставлять под шахом — любой ход обязан защищать короля от угрозы.',
        'Поддерживается запуск партии с любой смоделированной расстановки из Редактора позиций.',
      ],
      en: [
        'Full FIDE chess rules apply, including castling, en passant, and pawn promotion.',
        'You may never leave your King in check; every legal move must keep your King safe.',
        'Supports launching matches from any custom board setup built in the Position Editor.',
      ],
    },
  },
  {
    id: 'spell-chess',
    available: true,
    iconName: 'sparkles',
    badge: {
      ru: 'Магия • Новое',
      en: 'Spells • New',
    },
    name: {
      ru: 'Магические шахматы',
      en: 'Spell Chess',
    },
    description: {
      ru: 'Копите очки преимущества (ману) за взятия и шахи и применяйте 7 заклинаний: «Дебют Петра I», «Доп. поле королю», «Допрос», «Заморозка», «Щит», «Телепорт» и «Призыв пешки»!',
      en: 'Earn mana from captures and checks to cast 7 spells: Peter I’s Gambit, Extra King Square, Interrogate, Freeze, Shield, Teleport & Summon Pawn!',
    },
    winCondition: {
      ru: 'Захватите (съешьте) короля соперника!',
      en: 'Capture the enemy King!',
    },
    rules: {
      ru: [
        'Мана начисляется со старта (2), за взятия (Пешка +1, Конь/Слон +3, Ладья +5, Ферзь +9), за шахи/рокировку (+1), превращение (+2) и +1 каждые 3 хода.',
        'Быстрые заклинания (Допрос, Заморозка, Щит, Доп. поле королю) НЕ тратят ваш ход — после каста вы всё равно ходите фигурой!',
        'Ультимативные заклинания (Призыв пешки, Телепорт, Дебют Петра I) тратят ваш ход целиком.',
        '«Дебют Петра I» (6 маны): король на 4 хода маскируется под пешку среди ваших пешек и двигается только как пешка. Раскрыть его можно заклинанием «Допрос» (2 маны)!',
        '«Доп. поле королю» (4 маны): если король у края доски, создаёт запасную клетку за границей доски, куда король может отступить от мата.',
      ],
      en: [
        'Start with 2 mana. Gain mana on captures (P+1, N/B+3, R+5, Q+9), checks/castling (+1), promotions (+2), and +1 every 3 turns.',
        'Quick spells (Interrogate, Freeze, Shield, Extra King Square) do NOT consume your turn—you still move a piece!',
        'Ultimate spells (Summon Pawn, Teleport, Peter I’s Gambit) consume your turn.',
        'Peter I’s Gambit (6 mana): disguises your King as a Pawn for 4 turns (moves only like a Pawn). Use Interrogate (2 mana) on any enemy pawn to unmask him!',
        'Extra King Square (4 mana): when your King is on a board edge, creates an off-board escape pocket to dodge back-rank mates.',
      ],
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
    winCondition: {
      ru: 'Выследите и съешьте короля соперника',
      en: 'Hunt down and capture the enemy King',
    },
    rules: {
      ru: [
        'Вы видите только свои фигуры и клетки, на которые они могут пойти или которые они бьют. Остальная доска скрыта туманом.',
        'Правил шаха и мата нет: король может пойти под бой и его можно просто съесть как обычную фигуру.',
        'Ходы соперника в ленте скрыты до конца партии — после победы или поражения туман рассеивается полностью.',
      ],
      en: [
        'You only see your own pieces and the squares they can move to or attack. The rest of the board is hidden in fog.',
        'There is no check or checkmate: Kings can move into danger and must be captured directly to end the game.',
        'Opponent moves stay hidden in the move list until the game ends, when the entire board is revealed.',
      ],
    },
  },
  {
    id: 'crazyhouse',
    available: true,
    badge: { ru: 'Новое', en: 'New' },
    iconName: 'layers',
    name: {
      ru: 'Шведские шахматы',
      en: 'Crazyhouse',
    },
    description: {
      ru: 'Все съеденные фигуры соперника попадают в ваш карман резерва — в любой свой ход их можно выставить на доску!',
      en: 'Every enemy piece you capture enters your reserve pocket — drop them back onto the board as your own on any turn!',
    },
    winCondition: {
      ru: 'Поставьте мат королю соперника (обычным ходом или сбросом фигуры)',
      en: 'Checkmate the opponent’s King (by normal move or piece drop)',
    },
    rules: {
      ru: [
        'Каждая съеденная фигура соперника переходит в ваш «карман» рядом с доской уже вашего цвета.',
        'Вместо обычного хода нажмите на фигуру в кармане и выставьте её на любую свободную клетку (пешки нельзя ставить на 1-ю и 8-ю линии).',
        'Сбросом фигуры из кармана можно закрыться от шаха, объявить шах или сразу поставить мат!',
      ],
      en: [
        'Every enemy piece you capture joins your reserve pocket beside the board in your own color.',
        'Instead of moving on the board, click a pocket piece and drop it onto any empty square (Pawns cannot be dropped on the 1st or 8th rank).',
        'Dropped pieces can legally block checks, deliver check, or even deliver instant checkmate!',
      ],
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
    winCondition: {
      ru: 'Поставьте мат ИЛИ заведите короля на d4, e4, d5, e5',
      en: 'Checkmate OR move your King onto d4, e4, d5, or e5',
    },
    rules: {
      ru: [
        'Четыре центральные клетки (d4, e4, d5, e5) образуют «вершину горы» и подсвечены на доске.',
        'Первый игрок, который легально приведёт своего короля на любую из этих клеток, мгновенно побеждает.',
        'Классические правила шаха и мата сохраняются — нельзя встать королём в центр под бой.',
      ],
      en: [
        'The four central squares (d4, e4, d5, e5) form the Hill and are highlighted directly on the board.',
        'The first player to legally step their King onto any of those four squares wins immediately.',
        'Standard check and checkmate rules still apply — your King cannot step onto an attacked center square.',
      ],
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
    winCondition: {
      ru: 'Объявите 3 шаха королю соперника (или поставьте мат)',
      en: 'Deliver 3 checks to the enemy King (or checkmate)',
    },
    rules: {
      ru: [
        'Каждый объявленный шах сопернику увеличивает ваш счётчик (0/3 → 3/3) возле имени игрока.',
        'Как только вы объявляете третий шах, партия мгновенно завершается вашей победой.',
        'Двойной шах за один ход считается как 1 шах. Классический мат также приносит победу.',
      ],
      en: [
        'Every check you deliver increments your live check counter (0/3 → 3/3) next to the player bar.',
        'As soon as you land the 3rd check, the match ends immediately in your victory.',
        'A double check on a single move counts as 1 check. Standard checkmate also wins.',
      ],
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
    winCondition: {
      ru: 'Поставьте мат королю соперника',
      en: 'Checkmate the opponent’s King',
    },
    rules: {
      ru: [
        'Перед каждой партией фигуры 1-й и 8-й горизонталей расставляются случайно, но симметрично для обоих игроков.',
        'Слоны всегда стоят на полях разного цвета, а король — строго между двумя ладьями.',
        'Заученные дебюты не работают: игра с первого хода строится на чистом расчёте и тактике.',
      ],
      en: [
        'Before every game, pieces on the 1st and 8th ranks are shuffled randomly and mirrored identically for both sides.',
        'Bishops always start on opposite-colored squares, and the King is always placed somewhere between the two Rooks.',
        'Opening memorization goes out the window — every game is pure calculation from move one.',
      ],
    },
  },
];
