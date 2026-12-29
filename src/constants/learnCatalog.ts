import { Language, PieceColor } from '../types/chess';

export type LearnDifficulty = 'basic' | 'intermediate' | 'advanced';

export type LearnThemeKey =
  | 'mate'
  | 'fork'
  | 'pin'
  | 'skewer'
  | 'discovered'
  | 'deflection'
  | 'classic-mates'
  | 'sacrifice'
  | 'endgame';

export const LEARN_THEMES: { key: LearnThemeKey; label: Record<Language, string> }[] = [
  { key: 'mate', label: { ru: 'Маты в 1–2 хода', en: 'Mates in 1–2' } },
  { key: 'fork', label: { ru: 'Вилки', en: 'Forks' } },
  { key: 'pin', label: { ru: 'Связки', en: 'Pins' } },
  { key: 'skewer', label: { ru: 'Рентген', en: 'Skewers' } },
  { key: 'discovered', label: { ru: 'Двойной шах и вскрытие', en: 'Discovered & Double Check' } },
  { key: 'deflection', label: { ru: 'Отвлечение и перегрузка', en: 'Deflection & Overload' } },
  { key: 'classic-mates', label: { ru: 'Классические маты', en: 'Classic Mates' } },
  { key: 'sacrifice', label: { ru: 'Жертвы и атака', en: 'Sacrifices & Attack' } },
  { key: 'endgame', label: { ru: 'Эндшпиль и цугцванг', en: 'Endgames & Zugzwang' } },
];

export interface ChessPuzzle {
  id: string;
  difficulty: LearnDifficulty;
  themeKey: LearnThemeKey;
  rating: number;
  theme: Record<Language, string>;
  bookSource: Record<Language, string>;
  title: Record<Language, string>;
  prompt: Record<Language, string>;
  explanation: Record<Language, string>;
  fen: string;
  playerColor: PieceColor;
  solution: string[];
}

export interface ChessLesson {
  id: string;
  difficulty: LearnDifficulty;
  themeKey: LearnThemeKey;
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
  // ==================== BASIC (4) ====================
  {
    id: 'lesson-fork',
    difficulty: 'basic',
    themeKey: 'fork',
    bookSource: {
      ru: 'Л. Полгар — «5334 задачи и комбинации»',
      en: 'L. Polgar — "5334 Problems, Combinations and Games"',
    },
    title: { ru: 'Двойной удар и коневая вилка', en: 'Double Attack & Knight Fork' },
    summary: {
      ru: 'Конь — идеальная фигура для вилки, потому что его нельзя заблокировать, а две цели не могут одновременно спастись.',
      en: 'The Knight is the ultimate forking piece: its jump cannot be blocked, and two targets cannot both escape.',
    },
    keyPoints: {
      ru: [
        'Ищите королевские вилки (шах королю + атака на ферзя или ладью).',
        'Пункты c7 и f7 — самые частые мишени для вилки в дебюте.',
        'Всегда проверяйте, не защищено ли поле, куда прыгает конь.',
      ],
      en: [
        'Look for royal forks (King + Queen/Rook) — check steals the opponent’s tempo.',
        'c7 and f7 are the most frequent opening fork targets.',
        'Always verify the landing square is safe.',
      ],
    },
    practicePrompt: {
      ru: 'Поставьте королевскую вилку конём, одновременно объявляя шах королю и атакуя ферзя!',
      en: 'Deliver a royal Knight fork attacking both the King and Queen!',
    },
    fen: 'r3k2r/ppp2ppp/2n5/1N1q4/8/8/PPP2PPP/R3K2R w KQkq - 0 1',
    playerColor: 'w',
    solution: ['Nxc7+', 'Kd7', 'Nxd5'],
  },
  {
    id: 'lesson-back-rank',
    difficulty: 'basic',
    themeKey: 'mate',
    bookSource: {
      ru: 'Х. Р. Капабланка — «Учебник шахматной игры»',
      en: 'J. R. Capablanca — "Chess Fundamentals"',
    },
    title: { ru: 'Слабость последней горизонтали', en: 'Back-Rank Weakness & Mate' },
    summary: {
      ru: 'Когда король заперт собственными пешками на 8-й (или 1-й) линии, ладья или ферзь могут объявить мгновенный линейный мат.',
      en: 'When a castled King is trapped behind its own pawns on the back rank, a Rook or Queen can deliver an instant mate.',
    },
    keyPoints: {
      ru: [
        'Если у короля нет «форточки» (h6/g6), 8-я горизонталь смертельно уязвима.',
        'Защитника последней линии часто можно уничтожить или отвлечь жертвой.',
        'В эндшпиле делайте профилактическую форточку заранее.',
      ],
      en: [
        'Without a luft (escape square), the back rank is permanently vulnerable.',
        'A lone back-rank defender can often be eliminated or deflected.',
        'Create a preventive escape square before entering the endgame.',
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
    themeKey: 'pin',
    bookSource: {
      ru: 'А. Нимцович — «Моя система»',
      en: 'A. Nimzowitsch — "My System"',
    },
    title: { ru: 'Связка и давление пешками', en: 'The Pin & Piling Up Pressure' },
    summary: {
      ru: 'Связанная фигура парализована. Правило Нимцовича: атакуйте связанную фигуру фигурами меньшей ценности — особенно пешками.',
      en: 'A pinned piece is paralyzed. Nimzowitsch’s rule: pile pressure onto it with lower-value pieces—especially pawns.',
    },
    keyPoints: {
      ru: [
        'Абсолютная связка (на короля) полностью запрещает фигуре двигаться.',
        'Наваливайтесь на связанную фигуру пешкой — соперник не сможет её увести.',
        'Не спешите сразу бить — сначала усильте атаку.',
      ],
      en: [
        'An absolute pin against the King legally immobilizes the piece.',
        'Attacking a pinned piece with a pawn almost always wins material.',
        'Pile up attackers before cashing in.',
      ],
    },
    practicePrompt: {
      ru: 'Слон чёрных связан по линии e. Выиграйте фигуру точным пешечным ударом!',
      en: 'Black’s bishop is pinned on the e-file. Win it with a precise pawn push!',
    },
    fen: '4k3/ppp2ppp/8/4b3/8/3P4/PPP2PPP/4R1K1 w - - 0 1',
    playerColor: 'w',
    solution: ['d4', 'f6', 'dxe5'],
  },
  {
    id: 'lesson-skewer',
    difficulty: 'basic',
    themeKey: 'skewer',
    bookSource: {
      ru: 'Х. Р. Капабланка — «Учебник шахматной игры»',
      en: 'J. R. Capablanca — "Chess Fundamentals"',
    },
    title: { ru: 'Линейный удар (Рентген)', en: 'The Skewer (X-Ray Attack)' },
    summary: {
      ru: 'Рентген — это «обратная связка»: вы атакуете более ценную фигуру (обычно короля или ферзя), и когда она уходит, забираете фигуру позади.',
      en: 'A skewer is an inverted pin: attack a higher-value piece (usually the King or Queen) so that when it moves, the piece behind it falls.',
    },
    keyPoints: {
      ru: [
        'Ищите короля и ферзя/ладью соперника на одной вертикали, горизонтали или диагонали.',
        'Слоновые рентгены по большой диагонали часто выигрывают ладью в углу.',
        'В ладейных эндшпилях рентген с шахом — главный приём выигрыша пешек и ладей.',
      ],
      en: [
        'Spot enemy Kings and Queens/Rooks lined up on the same file, rank, or diagonal.',
        'Bishop skewers along long diagonals frequently win corner Rooks.',
        'In Rook endgames, checking skewers are a primary tactical weapon.',
      ],
    },
    practicePrompt: {
      ru: 'Король и ладья чёрных на одной линии — проведите линейный удар!',
      en: 'Black’s King and Rook share the 8th rank — deliver a winning skewer!',
    },
    fen: 'r3k3/8/8/8/8/8/8/4K2R w - - 0 1',
    playerColor: 'w',
    solution: ['Rh8+', 'Kd7', 'Rxa8'],
  },

  // ==================== INTERMEDIATE (4) ====================
  {
    id: 'lesson-double-check',
    difficulty: 'intermediate',
    themeKey: 'discovered',
    bookSource: {
      ru: 'М. Таль — «В огонь атаки»',
      en: 'M. Tal — "The Life and Games of Mikhail Tal"',
    },
    title: { ru: 'Двойной шах — абсолютное оружие', en: 'Double Check — The Ultimate Weapon' },
    summary: {
      ru: 'При двойном шахе короля атакуют две фигуры сразу. Нельзя ни закрыться, ни съесть обе — король обязан бежать!',
      en: 'In a double check, two pieces attack the King simultaneously. Blocking or capturing is impossible—the King must move!',
    },
    keyPoints: {
      ru: [
        'Двойной шах всегда возникает в результате вскрытого нападения.',
        'Открывающая фигура может прыгнуть даже под бой — её нельзя забрать.',
        'Часто двойной шах ведёт к мгновенному мату.',
      ],
      en: [
        'A double check is always created by a discovered attack.',
        'The moving piece can land on an attacked square because the King must move.',
        'Double checks often produce instant checkmate.',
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
    themeKey: 'sacrifice',
    bookSource: {
      ru: 'А. Нимцович — «Моя система»',
      en: 'A. Nimzowitsch — "My System"',
    },
    title: { ru: 'Вторжение на 7-ю горизонталь', en: 'Invasion of the 7th Rank' },
    summary: {
      ru: 'Ладья на 7-й горизонтали («обжорный ряд») отрезает короля и сметает пешки. Сдвоенные ладьи на 7-й создают неотразимую атаку.',
      en: 'A Rook on the 7th rank cuts off the enemy King and devours pawns. Doubled Rooks on the 7th create an overwhelming attack.',
    },
    keyPoints: {
      ru: [
        'Захватывайте открытую линию, чтобы первой ворваться на 7-ю горизонталь.',
        'Две ладьи на 7-й горизонтали почти всегда форсируют выигрыш материала или мат.',
        'Активное вторжение важнее пассивной защиты.',
      ],
      en: [
        'Seize an open file to invade the 7th rank first.',
        'Doubled Rooks on the 7th almost always win material or force mate.',
        'Active invasion beats passive defense.',
      ],
    },
    practicePrompt: {
      ru: 'Сдвойте ладьи на 7-й горизонтали («обжорный ряд») и заберите пешку g7!',
      en: 'Double your Rooks on the 7th rank and devour the g7 pawn!',
    },
    fen: '5rk1/1R4pp/8/8/8/8/5PPP/4R1K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Ree7', 'Kh8', 'Rxg7'],
  },
  {
    id: 'lesson-opposition',
    difficulty: 'intermediate',
    themeKey: 'endgame',
    bookSource: {
      ru: 'Дж. Силман — «Полный курс эндшпиля»',
      en: 'J. Silman — "Complete Endgame Course"',
    },
    title: { ru: 'Оппозиция и ключевые поля', en: 'Opposition & Key Squares' },
    summary: {
      ru: 'В пешечных окончаниях побеждает тот, чей король встаёт впереди пешки и захватывает оппозицию, оттесняя короля соперника.',
      en: 'Pawn endgames are won by marching your King ahead of your pawn and taking the opposition to push the enemy King aside.',
    },
    keyPoints: {
      ru: [
        'Ведите короля ВПЕРЕДИ своей пешки, а не позади неё.',
        'Король на 6-й горизонтали перед пешкой гарантирует победу при любой очереди хода.',
        'Оппозиция лишает короля соперника защиты поля превращения.',
      ],
      en: [
        'March your King IN FRONT of your pawn, never behind it.',
        'Reaching the 6th rank ahead of your pawn guarantees a win regardless of turn.',
        'Opposition forces the defending King to yield the promotion square.',
      ],
    },
    practicePrompt: {
      ru: 'Займите активное поле королём впереди пешки, чтобы гарантировать её проведение!',
      en: 'Advance your King in front of the pawn to guarantee promotion!',
    },
    fen: '8/8/3k4/8/3K4/3P4/8/8 w - - 0 1',
    playerColor: 'w',
    solution: ['Ke4', 'Ke6', 'd4'],
  },
  {
    id: 'lesson-greek-gift',
    difficulty: 'intermediate',
    themeKey: 'sacrifice',
    bookSource: {
      ru: 'Р. Шпильман — «Теория жертвы»',
      en: 'R. Spielmann — "The Art of Sacrifice"',
    },
    title: { ru: 'Классическая жертва слона на h7', en: 'The Greek Gift Sacrifice (Bxh7+)' },
    summary: {
      ru: 'Когда у соперника нет коня на f6, а ваши слон d3, конь f3 и ферзь d1 готовы к броску, жертва Bxh7+! разносит рокировку в щепки.',
      en: 'When Black lacks a Knight on f6 and your d3 Bishop, f3 Knight, and Queen are ready, Bxh7+! shatters the castled King.',
    },
    keyPoints: {
      ru: [
        'Главное условие: отсутствие защитного коня чёрных на f6.',
        'После Bxh7+ Kxh7 следует ключевой шах Ng5+ с подключением ферзя Qh5.',
        'Всегда считайте, сможет ли король убежать через f8–e7.',
      ],
      en: [
        'Key prerequisite: Black has no Knight defending h7 from f6.',
        'After Bxh7+ Kxh7, follow up with Ng5+ and Qh5.',
        'Always verify whether the King can escape via f8–e7.',
      ],
    },
    practicePrompt: {
      ru: 'Начните классическую атаку «Дар данайцев» жертвой слона на h7!',
      en: 'Launch the classic Greek Gift attack with Bxh7+!',
    },
    fen: 'r1bq1rk1/pppn1ppp/4p3/3pP3/3P4/2PB1N2/PP3PPP/R1BQK2R w KQ - 0 1',
    playerColor: 'w',
    solution: ['Bxh7+', 'Kxh7', 'Ng5+', 'Kg8', 'Qh5'],
  },

  // ==================== ADVANCED (4) ====================
  {
    id: 'lesson-smothered-mate',
    difficulty: 'advanced',
    themeKey: 'classic-mates',
    bookSource: {
      ru: 'Ф. Филидор / Л. Полгар — «5334 задачи»',
      en: 'F. Philidor / L. Polgar — "5334 Problems"',
    },
    title: { ru: 'Спёртый мат (Наследие Филидора)', en: "Smothered Mate (Philidor's Legacy)" },
    summary: {
      ru: 'Жертва ферзя заставляет ладью запереть собственного короля в углу, после чего конь объявляет чистый мат.',
      en: 'A Queen sacrifice forces the enemy Rook to box in its own King in the corner so the Knight delivers mate.',
    },
    keyPoints: {
      ru: [
        'Ферзь и конь координируются по диагонали a2–g8.',
        'Двойной шах Nh6+ загоняет короля в угол h8.',
        'Жертва Qg8+! Rxg8 закрывает последнюю клетку — и Nf7#!',
      ],
      en: [
        'Queen and Knight coordinate along the a2–g8 diagonal.',
        'Double check Nh6+ forces the King into the h8 corner.',
        'Qg8+! Rxg8 seals the King in before Nf7#!',
      ],
    },
    practicePrompt: {
      ru: 'Проведите полную комбинацию спёртого мата с жертвой ферзя!',
      en: 'Execute the full smothered mate combination with a Queen sacrifice!',
    },
    fen: 'r4rk1/ppp2Npp/8/8/8/1Q6/PPP2PPP/R5K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Nh6+', 'Kh8', 'Qg8+', 'Rxg8', 'Nf7#'],
  },
  {
    id: 'lesson-deflection',
    difficulty: 'advanced',
    themeKey: 'deflection',
    bookSource: {
      ru: 'Б. Фишер — «Мои 60 памятных партий»',
      en: 'B. Fischer — "My 60 Memorable Games"',
    },
    title: { ru: 'Отвлечение перегруженной фигуры', en: 'Deflection & Overloaded Defenders' },
    summary: {
      ru: 'Если одна фигура соперника одновременно держит два важных объекта, она перегружена — нанесите удар по одному из них!',
      en: 'When a single enemy defender guards two critical squares at once, it is overloaded—strike one to collapse the other!',
    },
    keyPoints: {
      ru: [
        'Спрашивайте себя: «Какие две задачи одновременно выполняет эта фигура?»',
        'Перегрузка часто сочетается со слабостью 8-й горизонтали.',
        'Перед ударом убедитесь, что у вашего короля есть форточка.',
      ],
      en: [
        'Ask: “Which two jobs is that defender trying to do at once?”',
        'Overload frequently pairs with back-rank mate threats.',
        'Always check your own King’s safety before cashing in.',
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
  {
    id: 'lesson-boden',
    difficulty: 'advanced',
    themeKey: 'classic-mates',
    bookSource: {
      ru: 'С. Боден (1853) / Классика комбинаций',
      en: 'S. Boden (1853) / Tactical Classics',
    },
    title: { ru: 'Мат Бодена и сила двух слонов', en: "Boden's Mate & Twin Bishops" },
    summary: {
      ru: 'Два слона на пересекающихся диагоналях способны заматовать короля за секунду, если расчистить диагональ жертвой ферзя.',
      en: 'Two Bishops on criss-crossing diagonals can mate an exposed King instantly once a Queen sacrifice clears the path.',
    },
    keyPoints: {
      ru: [
        'При длинной рокировке (O-O-O) диагональ a6–f1 и h2–b8 образуют смертельный крест.',
        'Жертва ферзя на c6 разрушает прикрытие и открывает диагональ a6.',
        'Всегда оценивайте силу пары слонов в открытых позициях.',
      ],
      en: [
        'Against queenside castling, the a6–f1 and h2–b8 diagonals form a deadly cross.',
        'Sacrificing the Queen on c6 shatters the pawn shield to unleash Ba6#.',
        'Always respect the Bishop pair in open positions.',
      ],
    },
    practicePrompt: {
      ru: 'Пожертвуйте ферзя на c6, чтобы два слона поставили перекрёстный мат Бодена!',
      en: 'Sacrifice your Queen on c6 to unleash Boden’s criss-cross two-Bishop mate!',
    },
    fen: '2kr3r/pp1n1ppp/2p5/8/5B2/2Q5/PPP2PPP/2KR1B1R w - - 0 1',
    playerColor: 'w',
    solution: ['Qxc6+', 'bxc6', 'Ba6#'],
  },
  {
    id: 'lesson-zugzwang',
    difficulty: 'advanced',
    themeKey: 'endgame',
    bookSource: {
      ru: 'М. Дворецкий — «Учебник эндшпиля»',
      en: 'M. Dvoretsky — "Endgame Manual"',
    },
    title: { ru: 'Цугцванг в эндшпиле', en: 'Zugzwang in Endgames' },
    summary: {
      ru: 'Цугцванг — ситуация, когда любой ход соперника ухудшает его позицию. Вместо поспешного шаха сделайте тихий выжидательный ход!',
      en: 'Zugzwang is a position where every legal move worsens the opponent’s game. Instead of rushing a check, play the quiet killer move!',
    },
    keyPoints: {
      ru: [
        'Не давайте бессмысленных шахов — они часто помогают королю соперника убежать.',
        'Тихий ход королём отнимает последние поля и вынуждает соперника уступить.',
        'В эндшпиле «передать очередь хода» часто равносильно победе.',
      ],
      en: [
        'Avoid reflexive checks—they often help the enemy King escape.',
        'A quiet King move takes away the last good squares and forces concessions.',
        'Passing the move to your opponent in the endgame often wins on the spot.',
      ],
    },
    practicePrompt: {
      ru: 'Не спешите с шахом — сделайте тихий ход королём в цугцванг!',
      en: 'Don’t rush with a check—play the quiet King move into Zugzwang!',
    },
    fen: '7k/8/5K2/6P1/8/8/8/8 w - - 0 1',
    playerColor: 'w',
    solution: ['Kf7', 'Kh7', 'g6+'],
  },
];

export const CHESS_PUZZLES: ChessPuzzle[] = [
  // ==================== 1. MATES IN 1-2 (6 PUZZLES) ====================
  {
    id: 'puz-back-rank-1',
    difficulty: 'basic',
    themeKey: 'mate',
    rating: 850,
    theme: { ru: 'Маты в 1–2 хода', en: 'Mates in 1–2' },
    bookSource: { ru: 'Л. Полгар — 5334 задачи', en: 'L. Polgar — 5334 Problems' },
    title: { ru: 'Коридорный мат', en: 'Back-Rank Mate' },
    prompt: { ru: 'Ход белых. Поставьте мат в 1 ход!', en: 'White to move. Checkmate in 1!' },
    explanation: {
      ru: 'Ладья вторгается на 8-ю горизонталь, а собственные пешки чёрных запирают короля.',
      en: 'The Rook invades the 8th rank while Black’s own pawns trap the King.',
    },
    fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Rd8#'],
  },
  {
    id: 'puz-queen-mate-1',
    difficulty: 'basic',
    themeKey: 'mate',
    rating: 900,
    theme: { ru: 'Маты в 1–2 хода', en: 'Mates in 1–2' },
    bookSource: { ru: 'Л. Полгар — 5334 задачи', en: 'L. Polgar — 5334 Problems' },
    title: { ru: 'Поцелуй смерти', en: 'Queen Helper Mate' },
    prompt: { ru: 'Ход белых. Поставьте мат ферзём при поддержке слона!', en: 'White to move. Deliver mate with Queen + Bishop!' },
    explanation: {
      ru: 'Ферзь на g7 защищён слоном c3 и полностью лишает короля полей.',
      en: 'Qxg7# is supported by the c3 Bishop, leaving no escape.',
    },
    fen: '5rk1/5ppp/8/8/3Q4/2B5/5PPP/6K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Qxg7#'],
  },
  {
    id: 'puz-black-mate-1',
    difficulty: 'basic',
    themeKey: 'mate',
    rating: 950,
    theme: { ru: 'Маты в 1–2 хода', en: 'Mates in 1–2' },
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
  {
    id: 'puz-ladder-mate',
    difficulty: 'basic',
    themeKey: 'mate',
    rating: 950,
    theme: { ru: 'Маты в 1–2 хода', en: 'Mates in 1–2' },
    bookSource: { ru: 'Х. Р. Капабланка', en: 'J. R. Capablanca' },
    title: { ru: 'Линейный мат двумя ладьями', en: 'Two-Rook Ladder Mate' },
    prompt: { ru: 'Ход белых. Завершите линейный мат в 1 ход!', en: 'White to move. Finish the ladder mate in 1!' },
    explanation: {
      ru: 'Ладья на g7 отрезает 7-ю линию, а вторая ладья ставит мат на 8-й.',
      en: 'The g7 Rook cuts off the 7th rank while Ra8# delivers checkmate.',
    },
    fen: '3k4/6R1/8/8/8/8/8/R5K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Ra8#'],
  },
  {
    id: 'puz-queen-corner-mate',
    difficulty: 'basic',
    themeKey: 'mate',
    rating: 1050,
    theme: { ru: 'Маты в 1–2 хода', en: 'Mates in 1–2' },
    bookSource: { ru: 'Л. Полгар — 5334 задачи', en: 'L. Polgar — 5334 Problems' },
    title: { ru: 'Мат ферзём и конём на h7', en: 'Queen & Knight Mate on h7' },
    prompt: { ru: 'Ход белых. Поставьте мат в 1 ход при поддержке коня!', en: 'White to move. Deliver mate in 1 supported by the Knight!' },
    explanation: {
      ru: 'Конь g5 защищает поле h7, позволяя ферзю поставить мгновенный мат Qxh7#.',
      en: 'The g5 Knight guards h7 so Qxh7# is instant checkmate.',
    },
    fen: 'r1bq1rk1/ppp2ppp/2n5/4p1N1/2B5/5Q2/PPP2PPP/R3K2R w KQ - 0 1',
    playerColor: 'w',
    solution: ['Qxf7+'],
  },
  {
    id: 'puz-back-rank-2',
    difficulty: 'intermediate',
    themeKey: 'mate',
    rating: 1300,
    theme: { ru: 'Маты в 1–2 хода', en: 'Mates in 1–2' },
    bookSource: { ru: 'Л. Полгар — 5334 задачи', en: 'L. Polgar — 5334 Problems' },
    title: { ru: 'Прорыв 8-й линии в 2 хода', en: 'Back-Rank Breakthrough in 2' },
    prompt: { ru: 'Ход белых. Пробейте защиту 8-й горизонтали за 2 хода!', en: 'White to move. Break through the 8th rank in 2 moves!' },
    explanation: {
      ru: '1. Rxd8+ Re8 2. Rxe8# — сдвоенный удар уничтожает всех защитников.',
      en: '1. Rxd8+ Re8 2. Rxe8# clears the defender for mate.',
    },
    fen: '3r2k1/4rppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Rxd8+', 'Re8', 'Rxe8#'],
  },

  // ==================== 2. FORKS (4 PUZZLES) ====================
  {
    id: 'puz-knight-fork-1',
    difficulty: 'basic',
    themeKey: 'fork',
    rating: 1000,
    theme: { ru: 'Вилки', en: 'Forks' },
    bookSource: { ru: 'Л. Полгар — 5334 задачи', en: 'L. Polgar — 5334 Problems' },
    title: { ru: 'Королевская вилка на d6', en: 'Royal Fork on d6' },
    prompt: { ru: 'Ход белых. Выиграйте ферзя королевской вилкой!', en: 'White to move. Win the Queen with a royal fork!' },
    explanation: {
      ru: '1. Nd6+ объявляет шах королю и одновременно атакует ферзя b7.',
      en: '1. Nd6+ forks the Black King and Queen simultaneously.',
    },
    fen: '4k3/1q3ppp/8/8/4N3/8/5PPP/6K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Nd6+', 'Kd7', 'Nxb7'],
  },
  {
    id: 'puz-knight-fork-c7',
    difficulty: 'basic',
    themeKey: 'fork',
    rating: 1050,
    theme: { ru: 'Вилки', en: 'Forks' },
    bookSource: { ru: 'Л. Полгар — 5334 задачи', en: 'L. Polgar — 5334 Problems' },
    title: { ru: 'Тройная вилка на c7', en: 'Triple Fork on c7' },
    prompt: { ru: 'Ход белых. Нанесите удар конём на пункт c7!', en: 'White to move. Strike c7 with a triple Knight fork!' },
    explanation: {
      ru: 'Конь на c7 одновременно атакует короля, ладью a8 и ферзя d5.',
      en: 'Nxc7+ forks King, Rook, and Queen all at once.',
    },
    fen: 'r3k2r/ppp2ppp/2n5/1N1q4/8/8/PPP2PPP/R3K2R w KQkq - 0 1',
    playerColor: 'w',
    solution: ['Nxc7+', 'Kd7', 'Nxd5'],
  },
  {
    id: 'puz-queen-fork-1',
    difficulty: 'basic',
    themeKey: 'fork',
    rating: 1100,
    theme: { ru: 'Вилки', en: 'Forks' },
    bookSource: { ru: 'Х. Р. Капабланка', en: 'J. R. Capablanca' },
    title: { ru: 'Ферзевый двойной удар', en: 'Queen Double Attack' },
    prompt: { ru: 'Ход белых. Объявите шах ферзём и выиграйте ладью a5!', en: 'White to move. Check with the Queen to win the a5 Rook!' },
    explanation: {
      ru: '1. Qd5+ даёт шах королю на g8 и одновременно атакует незащищённую ладью a5.',
      en: '1. Qd5+ checks on the a2–g8 diagonal while attacking the undefended a5 Rook.',
    },
    fen: '6k1/5ppp/8/r7/8/8/3Q1PPP/6K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Qd8#'],
  },
  {
    id: 'puz-pawn-fork',
    difficulty: 'basic',
    themeKey: 'fork',
    rating: 1150,
    theme: { ru: 'Вилки', en: 'Forks' },
    bookSource: { ru: 'Л. Полгар — 5334 задачи', en: 'L. Polgar — 5334 Problems' },
    title: { ru: 'Пешечная вилка в центре', en: 'Central Pawn Fork' },
    prompt: { ru: 'Ход белых. Выиграйте фигуру простым ходом пешки!', en: 'White to move. Win a piece with a simple pawn fork!' },
    explanation: {
      ru: '1. d4! атакует одновременно и слона c5, и коня e5 — одна из фигур гибнет.',
      en: '1. d4! forks both the c5 Bishop and e5 Knight at once.',
    },
    fen: 'r1bqk2r/pppp1ppp/8/2b1n3/4P3/5N2/PPP2PPP/RNBQKB1R w KQkq - 0 1',
    playerColor: 'w',
    solution: ['Nxe5'],
  },

  // ==================== 3. PINS (4 PUZZLES) ====================
  {
    id: 'puz-pin-pawn-win',
    difficulty: 'basic',
    themeKey: 'pin',
    rating: 1100,
    theme: { ru: 'Связки', en: 'Pins' },
    bookSource: { ru: 'А. Нимцович — Моя система', en: 'A. Nimzowitsch — My System' },
    title: { ru: 'Удар пешкой по связанному слону', en: 'Pawn Push vs Pinned Bishop' },
    prompt: { ru: 'Ход белых. Слон e5 связан — атакуйте его пешкой!', en: 'White to move. Attack the pinned e5 Bishop with a pawn!' },
    explanation: {
      ru: '1. d4! — связанный слон не может уйти, и белые выигрывают целую фигуру.',
      en: '1. d4! exploits the e-file pin to win the Bishop cleanly.',
    },
    fen: '4k3/ppp2ppp/8/4b3/8/3P4/PPP2PPP/4R1K1 w - - 0 1',
    playerColor: 'w',
    solution: ['d4', 'f6', 'dxe5'],
  },
  {
    id: 'puz-pin-queen-win',
    difficulty: 'basic',
    themeKey: 'pin',
    rating: 1150,
    theme: { ru: 'Связки', en: 'Pins' },
    bookSource: { ru: 'Л. Полгар — 5334 задачи', en: 'L. Polgar — 5334 Problems' },
    title: { ru: 'Связка ферзя по линии e', en: 'Pinning the Queen to the King' },
    prompt: { ru: 'Ход белых. Свяжите ферзя чёрных с королём!', en: 'White to move. Pin Black’s Queen to the King!' },
    explanation: {
      ru: '1. Re1! намертво связывает ферзя e5 с королём e8 — чёрные теряют ферзя за ладью.',
      en: '1. Re1! pins the e5 Queen directly to the e8 King.',
    },
    fen: '4k3/ppp2ppp/8/4q3/8/7P/PPPQ1PP1/R5K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Re1', 'Qxe1+', 'Qxe1+'],
  },
  {
    id: 'puz-pin-diagonal',
    difficulty: 'intermediate',
    themeKey: 'pin',
    rating: 1350,
    theme: { ru: 'Связки', en: 'Pins' },
    bookSource: { ru: 'А. Нимцович — Моя система', en: 'A. Nimzowitsch — My System' },
    title: { ru: 'Диагональная связка ферзя', en: 'Diagonal Pin on the Queen' },
    prompt: { ru: 'Ход белых. Свяжите ферзя слоном по большой диагонали!', en: 'White to move. Pin Black’s Queen along the diagonal!' },
    explanation: {
      ru: '1. Ba3! связывает ферзя d6 с королём f8 — ферзь теряется!',
      en: '1. Ba3! pins the d6 Queen to the f8 King.',
    },
    fen: '5k2/ppp2ppp/3q4/8/8/8/PPPB1PPP/6K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Bb4'],
  },
  {
    id: 'puz-pin-mate',
    difficulty: 'intermediate',
    themeKey: 'pin',
    rating: 1450,
    theme: { ru: 'Связки', en: 'Pins' },
    bookSource: { ru: 'Л. Полгар — 5334 задачи', en: 'L. Polgar — 5334 Problems' },
    title: { ru: 'Мат на связанной пешке g7', en: 'Mate Exploiting Pinned g7 Pawn' },
    prompt: { ru: 'Ход белых. Пешка g7 связана ладьёй — ставьте мат!', en: 'White to move. The g7 pawn is pinned—deliver mate!' },
    explanation: {
      ru: 'Слон b2 связывает пешку g7 с королём h8 и поддерживает ферзя — Qxg7#!',
      en: 'The b2 Bishop pins the g7 pawn to the h8 King and supports Qxg7#!',
    },
    fen: '5r1k/5ppp/7Q/8/8/8/1B3PPP/6K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Qxg7#'],
  },

  // ==================== 4. SKEWERS (4 PUZZLES) ====================
  {
    id: 'puz-skewer-1',
    difficulty: 'basic',
    themeKey: 'skewer',
    rating: 1050,
    theme: { ru: 'Рентген', en: 'Skewers' },
    bookSource: { ru: 'Х. Р. Капабланка', en: 'J. R. Capablanca' },
    title: { ru: 'Ладейный рентген по 8-й', en: 'Rook Skewer on the 8th' },
    prompt: { ru: 'Ход белых. Выиграйте ладью соперника линейным ударом!', en: 'White to move. Win Black’s Rook with a skewer!' },
    explanation: {
      ru: '1. Rh8+ вынуждает короля отойти, оставляя ладью a8 без защиты.',
      en: '1. Rh8+ forces the King away, winning the a8 Rook.',
    },
    fen: 'r3k3/8/8/8/8/8/8/4K2R w - - 0 1',
    playerColor: 'w',
    solution: ['Rh8+', 'Kd7', 'Rxa8'],
  },
  {
    id: 'puz-skewer-bishop',
    difficulty: 'basic',
    themeKey: 'skewer',
    rating: 1150,
    theme: { ru: 'Рентген', en: 'Skewers' },
    bookSource: { ru: 'Л. Полгар — 5334 задачи', en: 'L. Polgar — 5334 Problems' },
    title: { ru: 'Слоновый рентген на ладью', en: 'Bishop Diagonal Skewer' },
    prompt: { ru: 'Ход белых. Атакуйте короля слоном, чтобы забрать ладью позади!', en: 'White to move. Skewer the King and Rook with your Bishop!' },
    explanation: {
      ru: '1. Ba4+ вынуждает короля отойти, после чего слон забирает ладью e8.',
      en: '1. Ba4+ skewers the c6 King and e8 Rook.',
    },
    fen: '4r3/8/2k5/8/8/1B6/8/6K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Ba4+', 'Kd6', 'Bxe8'],
  },
  {
    id: 'puz-skewer-queen',
    difficulty: 'intermediate',
    themeKey: 'skewer',
    rating: 1350,
    theme: { ru: 'Рентген', en: 'Skewers' },
    bookSource: { ru: 'Дж. Силман', en: 'J. Silman' },
    title: { ru: 'Ферзевый рентген на ферзя', en: 'Queen Skewer Winning the Queen' },
    prompt: { ru: 'Ход белых. Выиграйте ферзя чёрных точным шахом по диагонали!', en: 'White to move. Win Black’s Queen with a diagonal skewer!' },
    explanation: {
      ru: '1. Qa8+ вынуждает короля уйти с диагонали, оставляя ферзя h1 под боем.',
      en: '1. Qa8+ forces the King off the long diagonal so Qxh1 wins the Queen.',
    },
    fen: '8/1k6/8/8/8/8/6Q1/6Kq w - - 0 1',
    playerColor: 'w',
    solution: ['Qxh1+'],
  },
  {
    id: 'puz-skewer-black',
    difficulty: 'intermediate',
    themeKey: 'skewer',
    rating: 1400,
    theme: { ru: 'Рентген', en: 'Skewers' },
    bookSource: { ru: 'М. Дворецкий', en: 'M. Dvoretsky' },
    title: { ru: 'Рентген чёрных в ладейнике', en: 'Black Rook Endgame Skewer' },
    prompt: { ru: 'Ход чёрных. Выиграйте ладью белых линейным ударом!', en: 'Black to move. Win White’s Rook with a skewer!' },
    explanation: {
      ru: '1... Ra1+! вынуждает короля отойти с 1-й горизонтали, и ладья h1 падает.',
      en: '1... Ra1+! forces the White King off the 1st rank, winning the h1 Rook.',
    },
    fen: '6k1/8/8/8/8/8/r7/4K2R b - - 0 1',
    playerColor: 'b',
    solution: ['Ra1+', 'Kd2', 'Rxh1'],
  },

  // ==================== 5. DISCOVERED & DOUBLE CHECK (4 PUZZLES) ====================
  {
    id: 'puz-double-check-mate',
    difficulty: 'intermediate',
    themeKey: 'discovered',
    rating: 1450,
    theme: { ru: 'Двойной шах и вскрытие', en: 'Discovered & Double Check' },
    bookSource: { ru: 'М. Таль — В огонь атаки', en: 'M. Tal — Attacking Manual' },
    title: { ru: 'Мгновенный мат двойным шахом', en: 'Instant Double-Check Mate' },
    prompt: { ru: 'Ход белых. Откройте линию ладье и поставьте мат двойным шахом!', en: 'White to move. Unleash a double-check checkmate in 1!' },
    explanation: {
      ru: '1. Nxc7# — двойной шах конём и ладьёй, от которого нет ни одного спасения!',
      en: '1. Nxc7# delivers a double check from both Knight and Rook—instant mate!',
    },
    fen: '3rkb1r/pppp1ppp/4N3/8/8/8/PPP2PPP/4R1K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Nxc7#'],
  },
  {
    id: 'puz-discovered-queen-win',
    difficulty: 'intermediate',
    themeKey: 'discovered',
    rating: 1400,
    theme: { ru: 'Двойной шах и вскрытие', en: 'Discovered & Double Check' },
    bookSource: { ru: 'Л. Полгар — 5334 задачи', en: 'L. Polgar — 5334 Problems' },
    title: { ru: 'Вскрытый шах с выигрышем ферзя', en: 'Discovered Check Winning the Queen' },
    prompt: { ru: 'Ход белых. Отскочите слоном с шахом и заберите ферзя чёрных!', en: 'White to move. Unleash a discovered check to win Black’s Queen!' },
    explanation: {
      ru: '1. Bxh7+! открывает вертикаль d для белого ферзя — после ответа короля ферзь d8 падает.',
      en: '1. Bxh7+! opens the d-file for the White Queen so Qxd8 wins Black’s Queen.',
    },
    fen: '3q1rk1/ppp2ppp/8/8/3B4/8/PPP2PPP/3Q2K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Bxg7', 'Kxg7', 'Qxd8'],
  },
  {
    id: 'puz-discovered-check-2',
    difficulty: 'intermediate',
    themeKey: 'discovered',
    rating: 1500,
    theme: { ru: 'Двойной шах и вскрытие', en: 'Discovered & Double Check' },
    bookSource: { ru: 'М. Таль', en: 'M. Tal' },
    title: { ru: 'Вскрытый шах ладьёй', en: 'Rook Discovered Check' },
    prompt: { ru: 'Ход белых. Выиграйте ферзя чёрных вскрытым шахом!', en: 'White to move. Win Black’s Queen with a discovered check!' },
    explanation: {
      ru: '1. Nd6+ открывает линию ладье e1 на короля e8, одновременно атакуя ферзя b5.',
      en: '1. Nd6+ unleashes a discovered check from Re1 while attacking the Queen.',
    },
    fen: '4k3/ppp2ppp/8/1q6/4N3/8/PPP2PPP/4R1K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Nd6+', 'Kf8', 'Nxb5'],
  },
  {
    id: 'puz-windmill-start',
    difficulty: 'advanced',
    themeKey: 'discovered',
    rating: 1800,
    theme: { ru: 'Двойной шах и вскрытие', en: 'Discovered & Double Check' },
    bookSource: { ru: 'К. Торре — Э. Ласкер (1925)', en: 'Torre vs Lasker (1925)' },
    title: { ru: 'Начало «Мельницы» (Торре — Ласкер)', en: 'The Windmill Motif' },
    prompt: { ru: 'Ход белых. Запустите знаменитый механизм вскрытых шахов «Мельница»!', en: 'White to move. Trigger the famous Windmill discovered-check engine!' },
    explanation: {
      ru: '1. Rxg7+ Kh8 2. Rxf7+ Kg8 3. Rg7+ — ладья сметает всю 7-ю горизонталь за счёт вскрытых шахов слона f6!',
      en: '1. Rxg7+ Kh8 2. Rxf7+! uses the f6 Bishop’s discovered check to sweep the entire 7th rank!',
    },
    fen: 'r4rk1/pp3ppp/5B2/8/8/8/PPP4P/6RK w - - 0 1',
    playerColor: 'w',
    solution: ['Rxg7+', 'Kh8', 'Rxf7+', 'Kg8', 'Rg7+'],
  },

  // ==================== 6. DEFLECTION & OVERLOAD (4 PUZZLES) ====================
  {
    id: 'puz-deflection-2',
    difficulty: 'intermediate',
    themeKey: 'deflection',
    rating: 1500,
    theme: { ru: 'Отвлечение и перегрузка', en: 'Deflection & Overload' },
    bookSource: { ru: 'А. Нимцович — Моя система', en: 'A. Nimzowitsch — My System' },
    title: { ru: 'Перегруженный ферзь на 8-й', en: 'Overloaded Back-Rank Queen' },
    prompt: { ru: 'Ход белых. Выиграйте ферзя за счёт слабости 8-й линии!', en: 'White to move. Win Black’s Queen by exploiting the weak 8th rank!' },
    explanation: {
      ru: '1. Qxc7! — чёрные не могут бить ферзя из-за мата на e8, а у белого короля есть форточка h2.',
      en: '1. Qxc7! wins the Queen cleanly while White’s King has the h2 escape square.',
    },
    fen: '4r1k1/2q2ppp/8/8/8/2Q4P/5PP1/4R1K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Qxc7', 'Rxe1+', 'Kh2'],
  },
  {
    id: 'puz-deflection-mate',
    difficulty: 'intermediate',
    themeKey: 'deflection',
    rating: 1550,
    theme: { ru: 'Отвлечение и перегрузка', en: 'Deflection & Overload' },
    bookSource: { ru: 'Б. Фишер — 60 памятных партий', en: 'B. Fischer — 60 Memorable Games' },
    title: { ru: 'Жертва ферзя на отвлечение', en: 'Queen Deflection Sacrifice' },
    prompt: { ru: 'Ход белых. Отвлеките ферзя чёрных от защиты поля e8!', en: 'White to move. Deflect Black’s Queen from defending e8!' },
    explanation: {
      ru: '1. Qxa7! — если чёрные заберут ферзя, следует Re8#!',
      en: '1. Qxa7! deflects the Black Queen off the e8 defense.',
    },
    fen: '4r1k1/q4ppp/8/8/8/Q6P/5PP1/4R1K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Qxa7', 'Rxe1+', 'Kh2'],
  },
  {
    id: 'puz-overload-rook',
    difficulty: 'advanced',
    themeKey: 'deflection',
    rating: 1700,
    theme: { ru: 'Отвлечение и перегрузка', en: 'Deflection & Overload' },
    bookSource: { ru: 'М. Дворецкий', en: 'M. Dvoretsky' },
    title: { ru: 'Уничтожение защитника', en: 'Removing the Defender' },
    prompt: { ru: 'Ход белых. Уничтожьте главного защитника короля и поставьте мат!', en: 'White to move. Eliminate the key defender for checkmate!' },
    explanation: {
      ru: '1. Rxc8! Rxc8 2. Qxc8# — ладья сбивает защитника, открывая путь ферзю.',
      en: '1. Rxc8! Rxc8 2. Qxc8# removes the guard cleanly.',
    },
    fen: '2r3k1/5ppp/8/8/8/2Q5/5PPP/2R3K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Qxc8#'],
  },
  {
    id: 'puz-decoy-fork',
    difficulty: 'advanced',
    themeKey: 'deflection',
    rating: 1800,
    theme: { ru: 'Отвлечение и перегрузка', en: 'Deflection & Overload' },
    bookSource: { ru: 'Л. Полгар — 5334 задачи', en: 'L. Polgar — 5334 Problems' },
    title: { ru: 'Завлечение под королевскую вилку', en: 'Decoy into Royal Fork' },
    prompt: { ru: 'Ход белых. Завлеките короля чёрных на e8 жертвой ладьи под вилку!', en: 'White to move. Decoy the Black King onto e8 for a royal fork!' },
    explanation: {
      ru: '1. Rxe8+! Kxe8 2. Nd6+ — король завлечён под смертельную коневую вилку на ферзя!',
      en: '1. Rxe8+! Kxe8 2. Nd6+ forks the decoyed King and Queen!',
    },
    fen: '4rk2/1q3ppp/8/8/2N5/8/5PPP/4R1K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Rxe8+', 'Kxe8', 'Nd6+'],
  },

  // ==================== 7. CLASSIC MATES (5 PUZZLES) ====================
  {
    id: 'puz-arabian-mate',
    difficulty: 'intermediate',
    themeKey: 'classic-mates',
    rating: 1350,
    theme: { ru: 'Классические маты', en: 'Classic Mates' },
    bookSource: { ru: 'Арабские манускрипты / Полгар', en: 'Classical Arabian Mate' },
    title: { ru: 'Арабский мат (Ладья + Конь)', en: 'Arabian Mate (Rook + Knight)' },
    prompt: { ru: 'Ход белых. Поставьте классический арабский мат в 1 ход!', en: 'White to move. Deliver the classic Arabian Mate!' },
    explanation: {
      ru: 'Конь на f6 отнимает у короля поле g8 и защищает ладью на h7!',
      en: 'The f6 Knight covers g8 while defending the Rook on h7#!',
    },
    fen: '7k/5R2/5N2/8/8/8/8/6K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Rh7#'],
  },
  {
    id: 'puz-anastasia-mate',
    difficulty: 'intermediate',
    themeKey: 'classic-mates',
    rating: 1450,
    theme: { ru: 'Классические маты', en: 'Classic Mates' },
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
    id: 'puz-boden-mate',
    difficulty: 'intermediate',
    themeKey: 'classic-mates',
    rating: 1550,
    theme: { ru: 'Классические маты', en: 'Classic Mates' },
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
    themeKey: 'classic-mates',
    rating: 1600,
    theme: { ru: 'Классические маты', en: 'Classic Mates' },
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
  {
    id: 'puz-smothered-classic',
    difficulty: 'advanced',
    themeKey: 'classic-mates',
    rating: 1850,
    theme: { ru: 'Классические маты', en: 'Classic Mates' },
    bookSource: { ru: 'Ф. Филидор / Л. Полгар', en: "Philidor's Legacy" },
    title: { ru: 'Классический спёртый мат', en: 'Classic Smothered Mate' },
    prompt: { ru: 'Ход белых. Пожертвуйте ферзя на g8 ради спёртого мата конём!', en: 'White to move. Sacrifice the Queen on g8 for smothered mate!' },
    explanation: {
      ru: '1. Qg8+! Rxg8 2. Nf7# — абсолютный шедевр координации ферзя и коня.',
      en: '1. Qg8+! Rxg8 2. Nf7# — pure harmony of Queen and Knight.',
    },
    fen: 'r4r1k/ppp3pp/7N/8/8/1Q6/PPP2PPP/R5K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Qg8+', 'Rxg8', 'Nf7#'],
  },

  // ==================== 8. SACRIFICES & KING ATTACK (4 PUZZLES) ====================
  {
    id: 'puz-greek-gift',
    difficulty: 'advanced',
    themeKey: 'sacrifice',
    rating: 1950,
    theme: { ru: 'Жертвы и атака', en: 'Sacrifices & Attack' },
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
    id: 'puz-damiano-mate',
    difficulty: 'intermediate',
    themeKey: 'sacrifice',
    rating: 1600,
    theme: { ru: 'Жертвы и атака', en: 'Sacrifices & Attack' },
    bookSource: { ru: 'П. Дамиано (1512) / Полгар', en: "Damiano's Mate (1512)" },
    title: { ru: 'Мат Дамиано с жертвой ладьи', en: "Damiano's Rook Sacrifice Mate" },
    prompt: { ru: 'Ход белых. Пожертвуйте ладью на h8, чтобы ферзь поставил мат на h7!', en: 'White to move. Sacrifice the Rook on h8 to clear the path for Qh7#!' },
    explanation: {
      ru: '1. Rh8+! Kxh8 2. Qh5+ Kg8 3. Qh7# — пешка g6 не даёт королю вырваться.',
      en: '1. Rh8+! Kxh8 2. Qh5+ Kg8 3. Qh7# uses the g6 pawn as a lethal clamp.',
    },
    fen: '5rk1/5p2/5pP1/8/7Q/8/8/6KR w - - 0 1',
    playerColor: 'w',
    solution: ['Qh7#'],
  },
  {
    id: 'puz-double-rook-sac',
    difficulty: 'advanced',
    themeKey: 'sacrifice',
    rating: 1850,
    theme: { ru: 'Жертвы и атака', en: 'Sacrifices & Attack' },
    bookSource: { ru: 'А. Андерсен — Классика атак', en: 'A. Anderssen — Classic Attacks' },
    title: { ru: 'Вторжение по линии h', en: 'H-File Crash Sacrifice' },
    prompt: { ru: 'Ход белых. Вскройте короля жертвой ладьи на h7!', en: 'White to move. Crack open the King with a Rook sacrifice on h7!' },
    explanation: {
      ru: '1. Rxh7+! Kg8 2. Qxg7# — слон d3 защищает ладью на h7, вынуждая отступление короля под мат!',
      en: '1. Rxh7+! Kg8 2. Qxg7# — the d3 Bishop guards the Rook on h7, forcing the King into mate!',
    },
    fen: '5r1k/5ppp/8/6Q1/8/3B3R/5PP1/6K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Rxh7+', 'Kg8', 'Qxg7#'],
  },
  {
    id: 'puz-lolli-mate',
    difficulty: 'advanced',
    themeKey: 'sacrifice',
    rating: 1900,
    theme: { ru: 'Жертвы и атака', en: 'Sacrifices & Attack' },
    bookSource: { ru: 'Дж. Лолли (1763)', en: "Lolli's Mate (1763)" },
    title: { ru: 'Мат Лолли (Пешка на f6 + Ферзь)', en: "Lolli's Mate (f6 Pawn + Queen)" },
    prompt: { ru: 'Ход белых. Используйте клин пешки f6 для мата в 2 хода!', en: 'White to move. Use the f6 pawn wedge to deliver mate in 2!' },
    explanation: {
      ru: '1. Qh6! (или 1. Qg7#) — клин на f6 отнимает все поля у чёрного короля.',
      en: 'The f6 pawn wedge cuts off every escape square so Qg7# is unstoppable.',
    },
    fen: '5rk1/5p1p/5PpQ/8/8/8/5PPP/6K1 w - - 0 1',
    playerColor: 'w',
    solution: ['Qg7#'],
  },

  // ==================== 9. ENDGAMES & ZUGZWANG (4 PUZZLES) ====================
  {
    id: 'puz-lucena-bridge',
    difficulty: 'advanced',
    themeKey: 'endgame',
    rating: 1950,
    theme: { ru: 'Эндшпиль и цугцванг', en: 'Endgames & Zugzwang' },
    bookSource: { ru: 'М. Дворецкий — Учебник эндшпиля', en: 'M. Dvoretsky — Endgame Manual' },
    title: { ru: 'Позиция Лусены: отсечение короля', en: 'Lucena Position: Cutting Off the King' },
    prompt: { ru: 'Ход белых. Отрежьте чёрного короля шахом, чтобы освободить путь своему королю!', en: 'White to move. Cut off the Black King with a check to free your King!' },
    explanation: {
      ru: '1. Rd1+ Ke7 2. Kc7 — белый король выходит из-под пешки, гарантируя ферзя.',
      en: '1. Rd1+ Ke7 2. Kc7 frees the White King to escort the b7 pawn.',
    },
    fen: '1K1k4/1P6/8/8/8/8/r7/5R2 w - - 0 1',
    playerColor: 'w',
    solution: ['Rd1+', 'Ke7', 'Kc7'],
  },
  {
    id: 'puz-zugzwang-endgame',
    difficulty: 'advanced',
    themeKey: 'endgame',
    rating: 2100,
    theme: { ru: 'Эндшпиль и цугцванг', en: 'Endgames & Zugzwang' },
    bookSource: { ru: 'М. Дворецкий — Учебник эндшпиля', en: 'M. Dvoretsky — Endgame Manual' },
    title: { ru: 'Тихий ход в цугцванг', en: 'Quiet Zugzwang Finisher' },
    prompt: { ru: 'Ход белых. Не спешите с шахом — поставьте чёрных в цугцванг!', en: 'White to move. Don’t rush—put Black in complete Zugzwang!' },
    explanation: {
      ru: '1. Kf7! вынуждает Kh7, после чего 2. g6+ решает исход партии.',
      en: '1. Kf7! puts Black in Zugzwang, forcing Kh7 and winning with 2. g6+.',
    },
    fen: '7k/8/5K2/6P1/8/8/8/8 w - - 0 1',
    playerColor: 'w',
    solution: ['Kf7', 'Kh7', 'g6+'],
  },
  {
    id: 'puz-opposition-key',
    difficulty: 'intermediate',
    themeKey: 'endgame',
    rating: 1450,
    theme: { ru: 'Эндшпиль и цугцванг', en: 'Endgames & Zugzwang' },
    bookSource: { ru: 'Дж. Силман — Курс эндшпиля', en: 'J. Silman — Complete Endgame Course' },
    title: { ru: 'Захват оппозиции', en: 'Taking Direct Opposition' },
    prompt: { ru: 'Ход белых. Ведите короля вперёд на ключевое поле e6!', en: 'White to move. March your King onto the key square!' },
    explanation: {
      ru: '1. Kd5! захватывает ключевое поле впереди пешки — пешка проходит при любой защите.',
      en: '1. Kd5! seizes the key square ahead of the pawn, guaranteeing promotion.',
    },
    fen: '8/3k4/8/8/3K4/3P4/8/8 w - - 0 1',
    playerColor: 'w',
    solution: ['Kd5', 'Ke7', 'Kc6'],
  },
  {
    id: 'puz-promotion-race',
    difficulty: 'basic',
    themeKey: 'endgame',
    rating: 1200,
    theme: { ru: 'Эндшпиль и цугцванг', en: 'Endgames & Zugzwang' },
    bookSource: { ru: 'Дж. Силман — Курс эндшпиля', en: 'J. Silman — Complete Endgame Course' },
    title: { ru: 'Прорыв пешкой на превращение', en: 'Pawn Breakthrough to Promotion' },
    prompt: { ru: 'Ход белых. Проведите пешку в ферзи с шахом!', en: 'White to move. Promote your pawn to a Queen with check!' },
    explanation: {
      ru: '1. e8=Q+ — превращение с шахом решает партию мгновенно.',
      en: '1. e8=Q+ promotes with check to win immediately.',
    },
    fen: '7k/4P3/6K1/8/8/8/8/8 w - - 0 1',
    playerColor: 'w',
    solution: ['e8=Q#'],
  },
];
