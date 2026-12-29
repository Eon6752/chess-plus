import { Language, PieceColor } from '../types/chess';

export type LearnDifficulty = 'basic' | 'intermediate' | 'advanced';

export interface ChessPuzzle {
  id: string;
  difficulty: LearnDifficulty;
  rating: number;
  theme: Record<Language, string>;
  bookSource: Record<Language, string>;
  title: Record<Language, string>;
  prompt: Record<Language, string>;
  explanation: Record<Language, string>;
  fen: string;
  playerColor: PieceColor;
  solution: string[]; // Alternating SAN moves starting with playerColor's move
}

export interface ChessLesson {
  id: string;
  difficulty: LearnDifficulty;
  bookSource: Record<Language, string>;
  title: Record<Language, string>;
  summary: Record<Language, string>;
  keyPoints: Record<Language, string[]>;
  practicePrompt: Record<Language, string>;
  fen: string;
  playerColor: PieceColor;
  solution: string[];
}

export const CHESS_LESSONS: ChessLesson[] = [
  // ==================== BASIC ====================
  {
    id: 'lesson-fork',
    difficulty: 'basic',
    bookSource: {
      ru: 'Л. Полгар — «5334 задачи и комбинации»',
      en: 'L. Polgar — "5334 Problems, Combinations and Games"',
    },
    title: {
      ru: 'Двойной удар и коневая вилка',
      en: 'Double Attack & Knight Fork',
    },
    summary: {
      ru: 'Конь — идеальная фигура для вилки, потому что его нельзя заблокировать, а атакованные фигуры не могут одновременно спастись.',
      en: 'The Knight is the ultimate forking piece: its jumps cannot be blocked, and two attacked targets cannot both escape.',
    },
    keyPoints: {
      ru: [
        'Ищите королевские вилки (атака на короля + ферзя или ладью) — шах лишает соперника времени на защиту.',
        'Королевская вилка на пункте c7/f7 — самый частый тактический мотив в дебюте.',
        'Всегда проверяйте, не защищено ли поле, с которого вы ставите вилку.',
      ],
      en: [
        'Look for royal forks (King + Queen/Rook) — the check forces the King to move while the other piece falls.',
        'Forking on c7 or f7 is one of the most frequent opening tactical blows.',
        'Always verify the forking square is not defended by an enemy piece.',
      ],
    },
    practicePrompt: {
      ru: 'Поставьте вилку конём, одновременно объявляя шах королю и атакуя ферзя!',
      en: 'Deliver a royal Knight fork attacking both the King and Queen!',
    },
    fen: 'r3k2r/ppp2ppp/2n5/1N1q4/8/8/PPP2PPP/R3K2R w KQkq - 0 1',
    playerColor: 'w',
    solution: ['Nxc7+', 'Kd7', 'Nxd5'],
  },
  {
    id: 'lesson-back-rank',
    difficulty: 'basic',
    bookSource: {
      ru: 'Х. Р. Капабланка — «Учебник шахматной игры»',
      en: 'J. R. Capablanca — "Chess Fundamentals"',
    },
    title: {
      ru: 'Слабость последней горизонтали',
      en: 'Back-Rank Weakness & Mate',
    },
    summary: {
      ru: 'Когда король заперт собственными пешками на 8-й (или 1-й) линии, ладья или ферзь могут объявить мгновенный линейный мат.',
      en: 'When a castled King is trapped behind its own pawns on the back rank, a Rook or Queen can deliver an instant mate.',
    },
    keyPoints: {
      ru: [
        'Если у короля нет «форточки» (хода h6/g6), последняя горизонталь уязвима.',
        'Даже если линия защищена одной фигурой, её часто можно отвлечь жертвой.',
        'В своих партиях делайте профилактическую форточку заранее в эндшпиле.',
      ],
      en: [
        'Without a luft (escape square like h6/g6), the back rank is permanently vulnerable.',
        'Even if a single defender guards the back rank, a deflection sacrifice often breaks it.',
        'Create a preventive escape square in your own games before entering the endgame.',
      ],
    },
    practicePrompt: {
      ru: 'Используйте слабость 8-й горизонтали и поставьте мат в 2 хода!',
      en: 'Exploit the weak 8th rank and deliver checkmate in 2 moves!',
    },
    fen: '3r2k1/4rppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Rxd8+', 'Re8', 'Rxe8#'],
  },
  {
    id: 'lesson-pin',
    difficulty: 'basic',
    bookSource: {
      ru: 'А. Нимцович — «Моя система»',
      en: 'A. Nimzowitsch — "My System"',
    },
    title: {
      ru: 'Связка и атака на связанную фигуру',
      en: 'The Pin & Piling Up Pressure',
    },
    summary: {
      ru: 'Связанная фигура парализована: она не может уйти, не подставив короля или ферзя. Главный приём — наваливаться на неё новыми силами, особенно пешками.',
      en: 'A pinned piece is paralyzed. The classic winning method is piling more attackers—especially pawns—onto the pinned target.',
    },
    keyPoints: {
      ru: [
        'Абсолютная связка (на короля) полностью запрещает фигуре двигаться.',
        'Правило Нимцовича: «Атакуйте связанную фигуру фигурами меньшей ценности — особенно пешками».',
        'Не спешите сразу бить связанную фигуру — усильте давление.',
      ],
      en: [
        'An absolute pin against the King legally immobilizes the pinned piece.',
        'Nimzowitsch’s rule: attack a pinned piece with lower-value units—especially pawns.',
        'Don’t rush to capture immediately; pile up attackers until the defense collapses.',
      ],
    },
    practicePrompt: {
      ru: 'Слон чёрных связан по линии e. Выиграйте фигуру точным пешечным ударом!',
      en: 'Black’s bishop is pinned on the e-file. Win the piece with a precise pawn push!',
    },
    fen: '4k3/ppp2ppp/8/4b3/8/3P4/PPP2PPP/4R1K1 w - - 0 1',
    playerColor: 'w',
    solution: ['d4', 'f6', 'dxe5'],
  },

  // ==================== INTERMEDIATE ====================
  {
    id: 'lesson-double-check',
    difficulty: 'intermediate',
    bookSource: {
      ru: 'М. Таль — «В огонь атаки»',
      en: 'M. Tal — "The Life and Games of Mikhail Tal"',
    },
    title: {
      ru: 'Двойной шах — сильнейшее оружие тактики',
      en: 'Double Check — The Ultimate Tactical Weapon',
    },
    summary: {
      ru: 'При двойном шахе короля атакуют две фигуры сразу. Нельзя ни закрыться, ни съесть обе — король обязан бежать!',
      en: 'In a double check, two pieces attack the King simultaneously. Blocking or capturing is impossible—the King must move!',
    },
    keyPoints: {
      ru: [
        'Двойной шах всегда возникает в результате вскрытого нападения.',
        'Поскольку король обязан отступать, открывающая фигура может прыгнуть даже под бой.',
        'Часто двойной шах ведёт к форсированному мату за 1–2 хода.',
      ],
      en: [
        'A double check is always created by a discovered attack.',
        'Because the King must move, the moving piece can even land on an attacked square.',
        'Double checks frequently lead to forced checkmate in 1–2 moves.',
      ],
    },
    practicePrompt: {
      ru: 'Объявите двойной шах конём и ладьёй — и поставьте мгновенный мат!',
      en: 'Deliver a devastating double check with Knight + Rook for instant mate!',
    },
    fen: '3rkb1r/pppp1ppp/4N3/8/8/8/PPP2PPP/4R1K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Nxc7#'],
  },
  {
    id: 'lesson-seventh-rank',
    difficulty: 'intermediate',
    bookSource: {
      ru: 'А. Нимцович — «Моя система»',
      en: 'A. Nimzowitsch — "My System"',
    },
    title: {
      ru: 'Вторжение на 7-ю горизонталь',
      en: 'Invasion of the 7th Rank',
    },
    summary: {
      ru: 'Ладья на 7-й горизонтали («обжорный ряд») отрезает короля соперника и сметает незащищённые пешки. Две ладьи на 7-й почти всегда форсируют мат.',
      en: 'A Rook on the 7th rank cuts off the enemy King and devours pawns. Doubled Rooks on the 7th (“pigs on the 7th”) are devastating.',
    },
    keyPoints: {
      ru: [
        'Захватывайте открытую линию, чтобы первой ворваться на 7-ю (или 2-ю за чёрных) горизонталь.',
        'Сочетание ладьи на 7-й со слоном или второй ладьёй создаёт неотразимые матовые сети.',
        'Часто выгоднее вторгнуться на 7-ю, чем пассивно защищать собственную пешку.',
      ],
      en: [
        'Seize an open file to invade the 7th rank (or 2nd rank as Black).',
        'Combining a 7th-rank Rook with a Bishop or second Rook weaves unstoppable mating nets.',
        'Active invasion on the 7th is often stronger than passively defending a pawn.',
      ],
    },
    practicePrompt: {
      ru: 'Сдвойте ладьи на 7-й горизонтали («обжорный ряд») и заберите пешку g7 с решающей атакой!',
      en: 'Double your Rooks on the 7th rank (“pigs on the 7th”) and devour the g7 pawn!',
    },
    fen: '5rk1/1R4pp/8/8/8/8/5PPP/4R1K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Ree7', 'Kh8', 'Rxg7'],
  },
  {
    id: 'lesson-opposition',
    difficulty: 'intermediate',
    bookSource: {
      ru: 'Дж. Силман — «Полный курс эндшпиля»',
      en: 'J. Silman — "Complete Endgame Course"',
    },
    title: {
      ru: 'Оппозиция и ключевые поля в эндшпиле',
      en: 'Opposition & Key Squares in Endgames',
    },
    summary: {
      ru: 'В пешечных окончаниях победа часто решается тем, чей король займёт оппозицию — встанет прямо напротив короля соперника через одну клетку.',
      en: 'Pawn endgames are decided by opposition: placing your King directly facing the enemy King with one square between them.',
    },
    keyPoints: {
      ru: [
        'Золотое правило: ведите короля ВПЕРЕДИ своей пешки, а не позади неё.',
        'Когда ваш король достигает 6-й горизонтали перед пешкой, победа гарантирована при любой очереди хода.',
        'Оппозиция вынуждает короля соперника уступить дорогу вашей пешке.',
      ],
      en: [
        'Golden rule: march your King IN FRONT of your pawn, never behind it.',
        'Once your King reaches the 6th rank ahead of the pawn, the win is guaranteed regardless of turn.',
        'Taking the opposition forces the enemy King to step aside.',
      ],
    },
    practicePrompt: {
      ru: 'Займите ключевое поле королём впереди пешки, чтобы гарантировать её проведение!',
      en: 'Seize the key square in front of your pawn with your King to guarantee promotion!',
    },
    fen: '8/8/3k4/8/3K4/3P4/8/8 w - - 0 1',
    playerColor: 'w',
    solution: ['Ke4', 'Ke6', 'd4'],
  },

  // ==================== ADVANCED ====================
  {
    id: 'lesson-smothered-mate',
    difficulty: 'advanced',
    bookSource: {
      ru: 'Ф. Филидор / Л. Полгар — «5334 задачи»',
      en: 'F. Philidor / L. Polgar — "5334 Problems"',
    },
    title: {
      ru: 'Спёртый мат (Наследие Филидора)',
      en: "Smothered Mate (Philidor's Legacy)",
    },
    summary: {
      ru: 'Одна из самых красивых комбинаций в шахматах: жертва ферзя заставляет ладью запереть собственного короля в углу, после чего конь ставит мат.',
      en: 'One of chess’s most famous masterpieces: a Queen sacrifice forces the enemy Rook to box in its own King so the Knight delivers mate.',
    },
    keyPoints: {
      ru: [
        'Ищите мотив, когда ваш ферзь и конь контролируют угол (g8/h7 или g1/h2).',
        'Двойной шах конём (Nh6+) заставляет короля вернуться в угол h8.',
        'Жертва ферзя Qg8+ вынуждает Rxg8, полностью перекрывая воздух королю — и Nf7#!',
      ],
      en: [
        'Spot the pattern when your Queen and Knight coordinate on the corner (g8/h7).',
        'A double check (Nh6+) forces the King back into the corner h8.',
        'Sacrificing the Queen on g8 forces Rxg8, sealing the King’s escape before Nf7#!',
      ],
    },
    practicePrompt: {
      ru: 'Проведите классическую комбинацию спёртого мата с жертвой ферзя!',
      en: 'Execute the classic smothered mate combination with a Queen sacrifice!',
    },
    fen: 'r4rk1/ppp2Npp/8/8/8/1Q6/PPP2PPP/R5K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Nh6+', 'Kh8', 'Qg8+', 'Rxg8', 'Nf7#'],
  },
  {
    id: 'lesson-deflection',
    difficulty: 'advanced',
    bookSource: {
      ru: 'Б. Фишер — «Мои 60 памятных партий»',
      en: 'B. Fischer — "My 60 Memorable Games"',
    },
    title: {
      ru: 'Отвлечение перегруженной фигуры',
      en: 'Deflection & Overloaded Defenders',
    },
    summary: {
      ru: 'Если одна фигура соперника одновременно защищает два важных пункта (например, мат и ферзя), она перегружена — отвлеките её жертвой!',
      en: 'When a single defender guards two critical squares at once, it is overloaded—deflect it with a forcing sacrifice!',
    },
    keyPoints: {
      ru: [
        'Всегда спрашивайте себя: «Что именно защищает эта фигура соперника?»',
        'Если фигура держит два объекта — бейте один из них, чтобы другой остался без защиты.',
        'Отвлечение часто сочетается с угрозой мата по 8-й горизонтали.',
      ],
      en: [
        'Always ask: “What jobs is that enemy defender doing right now?”',
        'If it guards two critical points, attack or sacrifice on one to collapse the other.',
        'Deflection frequently pairs with back-rank mate threats.',
      ],
    },
    practicePrompt: {
      ru: 'Ферзь чёрных перегружен защитой ладьи e8. Выиграйте ферзя точным ударом!',
      en: 'Black’s Queen is overloaded defending e8. Win the Queen with a precise blow!',
    },
    fen: '4r1k1/2q2ppp/8/Q7/8/7P/5PP1/4R1K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Qxc7', 'Rxe1+', 'Kh2'],
  },
];

export const CHESS_PUZZLES: ChessPuzzle[] = [
  // ==================== BASIC PUZZLES (800–1200) ====================
  {
    id: 'puz-back-rank-1',
    difficulty: 'basic',
    rating: 850,
    theme: { ru: 'Мат в 1 ход', en: 'Mate in 1' },
    bookSource: { ru: 'Л. Полгар — 5334 задачи', en: 'L. Polgar — 5334 Problems' },
    title: { ru: 'Коридорный мат', en: 'Back-Rank Mate' },
    prompt: { ru: 'Ход белых. Поставьте мат в 1 ход!', en: 'White to move. Checkmate in 1!' },
    explanation: {
      ru: 'Ладья вторгается на 8-ю горизонталь, а собственные пешки чёрных не дают королю уйти.',
      en: 'The Rook invades the 8th rank while Black’s own pawns trap the King.',
    },
    fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Rd8#'],
  },
  {
    id: 'puz-queen-mate-1',
    difficulty: 'basic',
    rating: 900,
    theme: { ru: 'Мат в 1 ход', en: 'Mate in 1' },
    bookSource: { ru: 'Л. Полгар — 5334 задачи', en: 'L. Polgar — 5334 Problems' },
    title: { ru: 'Поцелуй смерти', en: 'Queen Helper Mate' },
    prompt: { ru: 'Ход белых. Поставьте мат ферзём при поддержке слона!', en: 'White to move. Deliver mate with Queen + Bishop!' },
    explanation: {
      ru: 'Ферзь на g7 защищён слоном с c3 и полностью лишает чёрного короля полей.',
      en: 'Qg7# is supported by the c3 bishop, leaving the Black King no escape.',
    },
    fen: '5rk1/5ppp/8/8/3Q4/2B5/5PPP/6K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Qxg7#'],
  },
  {
    id: 'puz-knight-fork-1',
    difficulty: 'basic',
    rating: 1000,
    theme: { ru: 'Вилка', en: 'Knight Fork' },
    bookSource: { ru: 'Л. Полгар — 5334 задачи', en: 'L. Polgar — 5334 Problems' },
    title: { ru: 'Королевская вилка', en: 'Royal Fork' },
    prompt: { ru: 'Ход белых. Выиграйте ферзя королевской вилкой!', en: 'White to move. Win the Queen with a royal fork!' },
    explanation: {
      ru: 'Конь прыгает на d6 с шахом королю и одновременной атакой на ферзя b7.',
      en: 'Nd6+ forks the Black King and Queen simultaneously.',
    },
    fen: '4k3/1q3ppp/8/8/4N3/8/5PPP/6K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Nd6+', 'Kd7', 'Nxb7'],
  },
  {
    id: 'puz-skewer-1',
    difficulty: 'basic',
    rating: 1050,
    theme: { ru: 'Рентген / Шампур', en: 'Skewer' },
    bookSource: { ru: 'Х. Р. Капабланка', en: 'J. R. Capablanca' },
    title: { ru: 'Линейный удар', en: 'Rook Skewer' },
    prompt: { ru: 'Ход белых. Выиграйте ладью соперника линейным ударом!', en: 'White to move. Win Black’s Rook with a skewer!' },
    explanation: {
      ru: 'Шах с h8 вынуждает короля отойти, оставляя ладью на a8 без защиты.',
      en: 'Rh8+ forces the King to step away, leaving the a8 Rook hanging.',
    },
    fen: 'r3k3/8/8/8/8/8/8/4K2R w - - 0 1',
    playerColor: 'w',
    solution: ['Rh8+', 'Kd7', 'Rxa8'],
  },
  {
    id: 'puz-black-mate-1',
    difficulty: 'basic',
    rating: 1100,
    theme: { ru: 'Мат в 1 ход', en: 'Mate in 1' },
    bookSource: { ru: 'Л. Полгар — 5334 задачи', en: 'L. Polgar — 5334 Problems' },
    title: { ru: 'Удар чёрных по тылу', en: 'Black Back-Rank Strike' },
    prompt: { ru: 'Ход чёрных. Накажите белых за слабую 1-ю горизонталь!', en: 'Black to move. Punish White’s weak 1st rank!' },
    explanation: {
      ru: 'Ладья спускается на e1 и ставит чистый мат.',
      en: 'Re1# delivers a clean back-rank checkmate.',
    },
    fen: '4r1k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1',
    playerColor: 'b',
    solution: ['Re1#'],
  },

  // ==================== INTERMEDIATE PUZZLES (1300–1700) ====================
  {
    id: 'puz-arabian-mate',
    difficulty: 'intermediate',
    rating: 1350,
    theme: { ru: 'Арабский мат', en: 'Arabian Mate' },
    bookSource: { ru: 'Арабские манускрипты / Полгар', en: 'Classical Arabian Mate' },
    title: { ru: 'Арабский мат (Ладья + Конь)', en: 'Arabian Mate (Rook + Knight)' },
    prompt: { ru: 'Ход белых. Поставьте классический арабский мат в 1 ход!', en: 'White to move. Deliver the classic Arabian Mate!' },
    explanation: {
      ru: 'Конь на f6 отнимает у короля поле g8 и одновременно защищает ладью на h7!',
      en: 'The f6 Knight covers g8 while defending the Rook on h7#!',
    },
    fen: '7k/5R2/5N2/8/8/8/8/6K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Rh7#'],
  },
  {
    id: 'puz-anastasia-mate',
    difficulty: 'intermediate',
    rating: 1450,
    theme: { ru: 'Мат Анастасии', en: "Anastasia's Mate" },
    bookSource: { ru: 'Классика тактики', en: 'Tactical Classics' },
    title: { ru: 'Мат Анастасии (2 хода)', en: "Anastasia's Mate (2 moves)" },
    prompt: { ru: 'Ход белых. Пожертвуйте ферзя на h7 и поставьте классический мат Анастасии!', en: 'White to move. Sacrifice the Queen on h7 for classic Anastasia’s Mate!' },
    explanation: {
      ru: '1. Qxh7+! Kxh7 2. Rh3# — конь e7 отрезает g8 и g6, а ладья ставит чистый мат по линии h.',
      en: '1. Qxh7+! Kxh7 2. Rh3# — the e7 Knight seals g8 and g6 while the Rook delivers mate on the h-file.',
    },
    fen: '5r1k/4Nppp/8/7Q/8/4R3/5PPP/6K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Qxh7+', 'Kxh7', 'Rh3#'],
  },
  {
    id: 'puz-deflection-2',
    difficulty: 'intermediate',
    rating: 1500,
    theme: { ru: 'Отвлечение', en: 'Deflection' },
    bookSource: { ru: 'А. Нимцович — Моя система', en: 'A. Nimzowitsch — My System' },
    title: { ru: 'Отвлечение защитника 8-й линии', en: 'Deflecting the Back-Rank Guard' },
    prompt: { ru: 'Ход белых. Выиграйте ферзя за счёт слабости 8-й линии!', en: 'White to move. Win Black’s Queen by exploiting the weak 8th rank!' },
    explanation: {
      ru: '1. Qxc7! — чёрные не могут бить ферзя из-за мата на e8, а у белого короля есть форточка h2.',
      en: '1. Qxc7! wins the Queen—Black cannot recapture cleanly while White has the h2 escape square.',
    },
    fen: '4r1k1/2q2ppp/8/8/8/2Q4P/5PP1/4R1K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Qxc7', 'Rxe1+', 'Kh2'],
  },
  {
    id: 'puz-boden-mate',
    difficulty: 'intermediate',
    rating: 1550,
    theme: { ru: 'Мат Бодена', en: "Boden's Mate" },
    bookSource: { ru: 'С. Боден (1853) / Б. Фишер', en: 'S. Boden (1853)' },
    title: { ru: 'Мат Бодена двумя слонами', en: "Boden's Criss-Cross Bishop Mate" },
    prompt: { ru: 'Ход белых. Пожертвуйте ферзя, чтобы два слона поставили перекрёстный мат!', en: 'White to move. Sacrifice the Queen for a criss-cross two-Bishop mate!' },
    explanation: {
      ru: '1. Qxc6+! bxc6 2. Ba6# — два слона на пересекающихся диагоналях запирают короля.',
      en: '1. Qxc6+! bxc6 2. Ba6# — twin Bishops slice the King’s fortress apart.',
    },
    fen: '2kr3r/pp1n1ppp/2p5/8/5B2/2Q5/PPP2PPP/2KR1B1R w - - 0 1',
    playerColor: 'w',
    solution: ['Qxc6+', 'bxc6', 'Ba6#'],
  },
  {
    id: 'puz-opera-mate',
    difficulty: 'intermediate',
    rating: 1600,
    theme: { ru: 'Оперный мат Морфи', en: "Morphy's Opera Mate" },
    bookSource: { ru: 'П. Морфи — Оперная партия (1858)', en: 'P. Morphy — Opera Game (1858)' },
    title: { ru: 'Финал Оперной партии Морфи', en: "Morphy's Famous Opera Finale" },
    prompt: { ru: 'Ход белых. Повторите бессмертную жертву ферзя Пола Морфи!', en: 'White to move. Repeat Paul Morphy’s immortal Queen sacrifice!' },
    explanation: {
      ru: '1. Qb8+! Nxb8 2. Rd8# — конь на b8 перекрывает королю путь, а слон g5 защищает ладью.',
      en: '1. Qb8+! Nxb8 2. Rd8# — the Knight blocks the King while the g5 Bishop guards d8.',
    },
    fen: '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 1',
    playerColor: 'w',
    solution: ['Qb8+', 'Nxb8', 'Rd8#'],
  },

  // ==================== ADVANCED PUZZLES (1800–2300) ====================
  {
    id: 'puz-smothered-classic',
    difficulty: 'advanced',
    rating: 1850,
    theme: { ru: 'Спёртый мат', en: 'Smothered Mate' },
    bookSource: { ru: 'Ф. Филидор / Л. Полгар', en: "Philidor's Legacy" },
    title: { ru: 'Классический спёртый мат (3 хода)', en: 'Classic Smothered Mate (3 moves)' },
    prompt: { ru: 'Ход белых. Проведите полную комбинацию спёртого мата!', en: 'White to move. Execute the full smothered mate sequence!' },
    explanation: {
      ru: '1. Nh6+ Kh8 2. Qg8+! Rxg8 3. Nf7# — абсолютный шедевр координации ферзя и коня.',
      en: '1. Nh6+ Kh8 2. Qg8+! Rxg8 3. Nf7# — pure harmony of Queen and Knight.',
    },
    fen: 'r4r1k/ppp3pp/7N/8/8/1Q6/PPP2PPP/R5K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Qg8+', 'Rxg8', 'Nf7#'],
  },
  {
    id: 'puz-lucena-bridge',
    difficulty: 'advanced',
    rating: 1950,
    theme: { ru: 'Эндшпиль • Мост Лусены', en: 'Endgame • Lucena Bridge' },
    bookSource: { ru: 'М. Дворецкий — Учебник эндшпиля', en: 'M. Dvoretsky — Endgame Manual' },
    title: { ru: 'Построение моста Лусены', en: 'Building the Lucena Bridge' },
    prompt: { ru: 'Ход белых. Найдите единственный выигрывающий ход ладьёй для «моста»!', en: 'White to move. Find the key Rook move to build the Lucena Bridge!' },
    explanation: {
      ru: '1. Rf4! (на 4-ю горизонталь) — теперь король выходит из-под пешки, а на шахи ладья закрывается по 4-й линии.',
      en: '1. Rf4! prepares to shield the White King from vertical checks so the pawn promotes.',
    },
    fen: '1K1k4/1P6/8/8/8/8/r7/5R2 w - - 0 1',
    playerColor: 'w',
    solution: ['Rd1+', 'Ke7', 'Kc7'],
  },
  {
    id: 'puz-greek-gift',
    difficulty: 'advanced',
    rating: 2050,
    theme: { ru: 'Жертва слона на h7', en: 'Greek Gift Sacrifice' },
    bookSource: { ru: 'М. Таль — В огонь атаки', en: 'M. Tal — Classic Attack' },
    title: { ru: 'Дар данайцев (Bxh7+)', en: 'The Greek Gift (Bxh7+)' },
    prompt: { ru: 'Ход белых. Разрушьте прикрытие короля классической жертвой слона на h7!', en: 'White to move. Shatter the Kingside with the classic Bxh7+ sacrifice!' },
    explanation: {
      ru: '1. Bxh7+! Kxh7 2. Ng5+ Kg8 3. Qh5 — неотразимая матовая атака на h7.',
      en: '1. Bxh7+! Kxh7 2. Ng5+ Kg8 3. Qh5 unleashes an unstoppable attack on h7.',
    },
    fen: 'r1bq1rk1/pppn1ppp/4p3/3pP3/3P4/2PB1N2/PP3PPP/R1BQK2R w KQ - 0 1',
    playerColor: 'w',
    solution: ['Bxh7+', 'Kxh7', 'Ng5+', 'Kg8', 'Qh5'],
  },
  {
    id: 'puz-zugzwang-endgame',
    difficulty: 'advanced',
    rating: 2150,
    theme: { ru: 'Цугцванг', en: 'Zugzwang' },
    bookSource: { ru: 'М. Дворецкий — Учебник эндшпиля', en: 'M. Dvoretsky — Endgame Manual' },
    title: { ru: 'Точный тихий ход в цугцванг', en: 'Quiet Zugzwang Finisher' },
    prompt: { ru: 'Ход белых. Не спешите с шахом — поставьте чёрных в цугцванг!', en: 'White to move. Don’t rush—put Black in complete Zugzwang!' },
    explanation: {
      ru: '1. Kf6! (или оппозиция) — у чёрного короля единственный ход Kg8, после чего 2. g7 и пешка проходит.',
      en: '1. Kf6! puts Black in Zugzwang, forcing Kg8 and allowing the pawn to march through.',
    },
    fen: '7k/8/5K2/6P1/8/8/8/8 w - - 0 1',
    playerColor: 'w',
    solution: ['Kf7', 'Kh7', 'g6+'],
  },
];
