import { Language, PieceColor } from '../types/chess';

export interface OpeningBranch {
  id: string;
  eco: string;
  name: Record<Language, string>;
  idea: Record<Language, string>;
  moves: string[]; // SAN moves from standard start position
}

export interface OpeningFamily {
  id: string;
  side: PieceColor; // Recommended training side ('w' or 'b')
  ecoRange: string;
  name: Record<Language, string>;
  summary: Record<Language, string>;
  branches: OpeningBranch[];
}

export const OPENING_CATALOG: OpeningFamily[] = [
  // ================= 1. SCOTCH GAME & SCOTCH GAMBIT (WHITE — 6 BRANCHES) =================
  {
    id: 'scotch',
    side: 'w',
    ecoRange: 'C44–C45',
    name: { ru: 'Шотландская партия и гамбит', en: 'Scotch Game & Gambit' },
    summary: {
      ru: 'Сразу вскрываем центр ходом 3. d4 — открытая фигурная игра, инициатива и острые гамбитные атаки без сухой теории.',
      en: 'Open the center immediately with 3. d4 — dynamic piece play, initiative, and razor-sharp gambit attacks.',
    },
    branches: [
      {
        id: 'scotch-classical',
        eco: 'C45',
        name: { ru: 'Классический вариант (4...Bc5)', en: 'Classical Variation (4...Bc5)' },
        idea: {
          ru: 'Укрепляем коня на d4 ходом Be3, защищаем центр и выводим ферзя на d2 с готовой рокировкой.',
          en: 'Support the d4 Knight with Be3, solidify the center, and prepare rapid queenside or kingside castling.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4', 'Bc5', 'Be3', 'Qf6', 'c3', 'Nge7', 'Bc4', 'O-O'],
      },
      {
        id: 'scotch-schmidt',
        eco: 'C45',
        name: { ru: 'Вариант Шмидта (4...Nf6 5. Nxc6)', en: 'Schmidt Variation (4...Nf6 5. Nxc6)' },
        idea: {
          ru: 'Меняем коней на c6, сдваивая пешки чёрных, и захватываем пространство ходом e5.',
          en: 'Trade on c6 to double Black’s pawns and seize central space with e5.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4', 'Nf6', 'Nxc6', 'bxc6', 'e5', 'Qe7', 'Qe2', 'Nd5', 'c4'],
      },
      {
        id: 'scotch-mieses',
        eco: 'C45',
        name: { ru: 'Вариант Мизеса (4...Nf6 5. Nc3)', en: 'Scotch Four Knights (4...Nf6 5. Nc3)' },
        idea: {
          ru: 'Спокойное гармоничное развитие коня на c3 с давлением на пункт d5 и быстрой рокировкой.',
          en: 'Harmonious development with Nc3, pressuring d5 and preparing fast castling.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4', 'Nf6', 'Nc3', 'Bb4', 'Nxc6', 'bxc6', 'Bd3', 'd5', 'exd5'],
      },
      {
        id: 'scotch-gambit-bc5',
        eco: 'C44',
        name: { ru: 'Шотландский гамбит (4. Bc4 Bc5)', en: 'Scotch Gambit (4. Bc4 Bc5)' },
        idea: {
          ru: 'Не тратим время на взятие d4: выводим слона на c4, рокируемся и подрываем центр ходом c3!',
          en: 'Skip recapturing on d4 immediately: deploy Bc4, castle quickly, and blast open the center with c3!',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Bc4', 'Bc5', 'c3', 'Nf6', 'cxd4', 'Bb4+', 'Bd2', 'Bxd2+', 'Nbxd2'],
      },
      {
        id: 'scotch-gambit-nf6',
        eco: 'C44',
        name: { ru: 'Шотландский гамбит: 4...Nf6 5. e5', en: 'Scotch Gambit: 4...Nf6 5. e5' },
        idea: {
          ru: 'Немедленный тычок e5 переводит игру в острую атаку против короля чёрных в центре.',
          en: 'Push e5 immediately to seize space and attack Black’s uncastled King.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Bc4', 'Nf6', 'e5', 'd5', 'Bb5', 'Ne4', 'Nxd4', 'Bd7', 'Bxc6'],
      },
      {
        id: 'scotch-goring',
        eco: 'C44',
        name: { ru: 'Гамбит Гёринга (4. c3)', en: 'Göring Gambit (4. c3)' },
        idea: {
          ru: 'Жертвуем 1–2 пешки ради бешенного опережения в развитии и открытых диагоналей на f7.',
          en: 'Sacrifice a pawn for explosive development and wide-open diagonals aimed at f7.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'c3', 'dxc3', 'Nxc3', 'Bb4', 'Bc4', 'Nf6', 'O-O', 'O-O', 'e5'],
      },
      {
        id: 'scotch-classical-nb3',
        eco: 'C45',
        name: { ru: 'Классический с 5. Nb3', en: 'Classical 5. Nb3 Variation' },
        idea: {
          ru: 'Отводим коня с темпом на b3, атакуя слона c5, и готовим связку Bg5 с давлением на d5.',
          en: 'Retreat the Knight with tempo against the c5 Bishop, then pin with Bg5 and pressure d5.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4', 'Bc5', 'Nb3', 'Bb6', 'Nc3', 'Nf6', 'Qe2', 'O-O', 'Bg5'],
      },
      {
        id: 'scotch-steinitz-qh4',
        eco: 'C45',
        name: { ru: 'Вариант Стейница (4...Qh4)', en: 'Steinitz Variation (4...Qh4)' },
        idea: {
          ru: 'Чёрные рано выводят ферзя за пешкой e4 — жертвуем её ради мощного вторжения Nb5 и атаки на короля!',
          en: 'Black grabs e4 early—sacrifice it for Nb5! and a ferocious lead in development.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4', 'Qh4', 'Nc3', 'Bb4', 'Be2', 'Qxe4', 'Nb5', 'Bxc3+', 'bxc3', 'Kd8', 'O-O'],
      },
      {
        id: 'scotch-four-knights',
        eco: 'C47',
        name: { ru: 'Шотландский дебют четырёх коней', en: 'Scotch Four Knights' },
        idea: {
          ru: 'Порядок ходов через 3. Nc3 Nf6 4. d4 — создаём гибкий центр и удобное развитие слонов.',
          en: 'Reach Scotch structures via Four Knights with harmonious piece development.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Nc3', 'Nf6', 'd4', 'exd4', 'Nxd4', 'Bb4', 'Nxc6', 'bxc6', 'Bd3', 'd5', 'exd5', 'cxd5', 'O-O'],
      },
      {
        id: 'scotch-gambit-dubois',
        eco: 'C44',
        name: { ru: 'Шотландский гамбит: прорыв 6. e5', en: 'Scotch Gambit: 6. e5 Thrust' },
        idea: {
          ru: 'После 4. Bc4 Bc5 5. c3 Nf6 немедленно толкаем e5, переходя к острой борьбе в стиле Итальянской.',
          en: 'Push e5 immediately after 5. c3 Nf6 to launch a razor-sharp central initiative.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Bc4', 'Bc5', 'c3', 'Nf6', 'e5', 'd5', 'Bb5', 'Ne4', 'cxd4', 'Bb4+', 'Nbd2'],
      },
      {
        id: 'scotch-goring-declined',
        eco: 'C44',
        name: { ru: 'Отказанный гамбит Гёринга (4...d5)', en: 'Göring Gambit Declined (4...d5)' },
        idea: {
          ru: 'Если чёрные отказываются от жертвы ходом 4...d5, вскрываем центр и получаем перевес в развитии.',
          en: 'When Black declines with 4...d5, open the center and exploit the exposed Black Queen.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'c3', 'd5', 'exd5', 'Qxd5', 'cxd4', 'Bg4', 'Be2', 'Bb4+', 'Nc3', 'Bxf3', 'Bxf3'],
      },
    ],
  },

  // ================= 2. QUEEN'S GAMBIT (WHITE — 11 BRANCHES) =================
  {
    id: 'queens-gambit',
    side: 'w',
    ecoRange: 'D06–D55',
    name: { ru: 'Ферзевый гамбит', en: "Queen's Gambit" },
    summary: {
      ru: 'Мощнейшее оружие за белых на 1. d4: полный контроль центра, гибкие планы и давление по всем линиям.',
      en: 'The premier 1. d4 repertoire: central control, flexible pawn breaks, and lasting positional pressure.',
    },
    branches: [
      {
        id: 'qg-declined-bg5',
        eco: 'D53',
        name: { ru: 'Отказанный: Связка Bg5', en: 'Declined: Classical Bg5' },
        idea: {
          ru: 'Связываем коня f6, усиливаем давление на d5 и готовим e3, Rc1 и Bd3.',
          en: 'Pin the f6 Knight, pile pressure onto d5, and follow up with e3, Rc1, and Bd3.',
        },
        moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Be7', 'e3', 'O-O', 'Nf3', 'h6', 'Bh4', 'b6'],
      },
      {
        id: 'qg-exchange',
        eco: 'D35',
        name: { ru: 'Разменный вариант (cxd5)', en: 'Exchange Variation (cxd5)' },
        idea: {
          ru: 'Фиксируем структуру и готовим атаку пешечного меньшинства (b4-b5) на ферзевом фланге.',
          en: 'Fix the center to launch the classic minority attack (b4-b5) on the queenside.',
        },
        moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'cxd5', 'exd5', 'Bg5', 'Be7', 'e3', 'c6', 'Bd3', 'Nbd7', 'Qc2'],
      },
      {
        id: 'qg-accepted',
        eco: 'D20',
        name: { ru: 'Принятый ферзевый гамбит (2...dxc4)', en: 'Accepted (2...dxc4)' },
        idea: {
          ru: 'Захватываем центр ходом e4 и с темпом отыгрываем пешку на c4 активными фигурами.',
          en: 'Claim the full center with e4 and recapture c4 with rapid piece development.',
        },
        moves: ['d4', 'd5', 'c4', 'dxc4', 'e4', 'Nf6', 'e5', 'Nd5', 'Bxc4', 'Nb6', 'Bb3', 'Nc6', 'Ne2'],
      },
      {
        id: 'qg-slav',
        eco: 'D15',
        name: { ru: 'Славянская защита (2...c6)', en: 'Slav Defense (2...c6)' },
        idea: {
          ru: 'Останавливаем ...b5 ходом a4, отыгрываем пешку c4 и доминируем в центре.',
          en: 'Stop ...b5 with a4, recover the c4 pawn, and maintain a dominant center.',
        },
        moves: ['d4', 'd5', 'c4', 'c6', 'Nf3', 'Nf6', 'Nc3', 'dxc4', 'a4', 'Bf5', 'e3', 'e6', 'Bxc4', 'Bb4', 'O-O'],
      },
      {
        id: 'qg-semi-slav',
        eco: 'D45',
        name: { ru: 'Полуславянская защита (e6 + c6)', en: 'Semi-Slav Defense (e6 + c6)' },
        idea: {
          ru: 'Укрепляем центр ходом e3 и готовим прорыв e4, пока белопольный слон чёрных заперт.',
          en: 'Build a sturdy center with e3 and prepare e4 while Black’s c8 Bishop stays hemmed in.',
        },
        moves: ['d4', 'd5', 'c4', 'c6', 'Nf3', 'Nf6', 'Nc3', 'e6', 'e3', 'Nbd7', 'Qc2', 'Bd6', 'Bd3', 'O-O', 'O-O'],
      },
      {
        id: 'qg-tarrasch',
        eco: 'D32',
        name: { ru: 'Защита Тарраша (3...c5)', en: 'Tarrasch Defense (3...c5)' },
        idea: {
          ru: 'Создаём чёрным изолированную пешку d5, блокируем её и фианкеттируем слона на g2.',
          en: 'Give Black an isolated d5 pawn, blockade d4, and fianchetto the Bishop on g2.',
        },
        moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'c5', 'cxd5', 'exd5', 'Nf3', 'Nc6', 'g3', 'Nf6', 'Bg2', 'Be7', 'O-O'],
      },
      {
        id: 'qg-ragozin',
        eco: 'D38',
        name: { ru: 'Защита Рагозина (4...Bb4)', en: 'Ragozin Defense (4...Bb4)' },
        idea: {
          ru: 'Связываем коня f6 ходом Bg5, переходим к активной фигурной игре с давлением по линии c.',
          en: 'Pin the f6 Knight with Bg5 and build strong queenside pressure along the c-file.',
        },
        moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Nf3', 'Bb4', 'Bg5', 'h6', 'Bxf6', 'Qxf6', 'e3', 'O-O', 'Rc1'],
      },
      {
        id: 'qg-vienna',
        eco: 'D37',
        name: { ru: 'Венский вариант (4...dxc4)', en: 'Vienna Variation (4...dxc4)' },
        idea: {
          ru: 'Чёрные берут на c4 в острый момент — отвечаем 5. e4!, захватывая весь центр и атакуя на королевском.',
          en: 'Meet 4...dxc4 with 5. e4! to seize a massive center and launch a sharp initiative.',
        },
        moves: ['d4', 'd5', 'c4', 'e6', 'Nf3', 'Nf6', 'Nc3', 'dxc4', 'e4', 'Bb4', 'Bg5', 'c5', 'Bxc4', 'cxd4', 'Nxd4'],
      },
      {
        id: 'qg-lasker',
        eco: 'D56',
        name: { ru: 'Вариант Ласкера (7...Ne4)', en: 'Lasker Defense (7...Ne4)' },
        idea: {
          ru: 'После массовых разменов сохраняем пространственный перевес в центре и играем на слабую пешку d5.',
          en: 'After Black’s simplifying ...Ne4, maintain a lasting central space advantage.',
        },
        moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Be7', 'e3', 'O-O', 'Nf3', 'h6', 'Bh4', 'Ne4', 'Bxe7', 'Qxe7', 'cxd5'],
      },
      {
        id: 'qg-albin',
        eco: 'D08',
        name: { ru: 'Против контргамбита Альбина (2...e5)', en: 'Vs Albin Countergambit (2...e5)' },
        idea: {
          ru: 'Фианкеттируем слона на g2, спокойно подрываем выскочившую пешку d4 и остаёмся с лишней пешкой.',
          en: 'Fianchetto on g2 to undermine Black’s d4 wedge and consolidate the extra pawn.',
        },
        moves: ['d4', 'd5', 'c4', 'e5', 'dxe5', 'd4', 'Nf3', 'Nc6', 'g3', 'Be6', 'Nbd2', 'Qd7', 'Bg2', 'O-O-O', 'O-O'],
      },
      {
        id: 'qg-chigorin',
        eco: 'D07',
        name: { ru: 'Против защиты Чигорина (2...Nc6)', en: 'Vs Chigorin Defense (2...Nc6)' },
        idea: {
          ru: 'Получаем пару слонов и мощный пешечный центр — идеальная позиция для методичного переигрывания.',
          en: 'Secure the bishop pair and a powerful central pawn mass against Black’s irregular setup.',
        },
        moves: ['d4', 'd5', 'c4', 'Nc6', 'Nf3', 'Bg4', 'cxd5', 'Bxf3', 'gxf3', 'Qxd5', 'e3', 'e5', 'Nc3', 'Bb4', 'Bd2'],
      },
    ],
  },

  // ================= 3. SICILIAN DEFENSE (BLACK — 11 BRANCHES) =================
  {
    id: 'sicilian',
    side: 'b',
    ecoRange: 'B20–B90',
    name: { ru: 'Сицилианская защита', en: 'Sicilian Defense' },
    summary: {
      ru: 'Главный боевой ответ на 1. e4: асимметрия, полуоткрытая линия c и мощная контригра на победу чёрными.',
      en: 'The fiercest reply to 1. e4: asymmetrical pawn structure, half-open c-file, and winning chances for Black.',
    },
    branches: [
      {
        id: 'sicilian-najdorf-e5',
        eco: 'B90',
        name: { ru: 'Найдорф: Главная линия (6. Be3 e5)', en: 'Najdorf: Main Line (6. Be3 e5)' },
        idea: {
          ru: 'Отбрасываем коня ходом ...e5, развиваем слона на e6 и готовим подрыв ...d5.',
          en: 'Kick the d4 Knight with ...e5, develop Be6, and prepare the freeing ...d5 break.',
        },
        moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6', 'Be3', 'e5', 'Nb3', 'Be6', 'f3', 'Be7'],
      },
      {
        id: 'sicilian-najdorf-bg5',
        eco: 'B96',
        name: { ru: 'Найдорф против 6. Bg5', en: 'Najdorf vs 6. Bg5' },
        idea: {
          ru: 'Надёжный ход 6...e6 прикрывает d5 и открывает ферзя на b6 или слона на e7.',
          en: 'Solid 6...e6 secures d5 and prepares ...Be7 or ...Nbd7 with sharp counterplay.',
        },
        moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6', 'Bg5', 'e6', 'f4', 'Be7', 'Qf3', 'Qc7'],
      },
      {
        id: 'sicilian-dragon',
        eco: 'B76',
        name: { ru: 'Вариант Дракона (5...g6)', en: 'Dragon Variation (5...g6)' },
        idea: {
          ru: 'Слон на g7 стреляет через всю доску — при разносторонних рокировках атакуем по линии c!',
          en: 'The g7 Dragon Bishop rules the long diagonal while Rooks storm down the c-file.',
        },
        moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'g6', 'Be3', 'Bg7', 'f3', 'O-O', 'Qd2', 'Nc6'],
      },
      {
        id: 'sicilian-sveshnikov',
        eco: 'B33',
        name: { ru: 'Вариант Свешникова (5...e5)', en: 'Sveshnikov Variation (5...e5)' },
        idea: {
          ru: 'Сознательно идём на ослабление d5 ради мощной динамики, двух слонов и прорыва ...f5.',
          en: 'Accept a backward d6 pawn for tremendous piece activity, the bishop pair, and ...f5!',
        },
        moves: ['e4', 'c5', 'Nf3', 'Nc6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'e5', 'Ndb5', 'd6', 'Bg5', 'a6', 'Na3', 'b5'],
      },
      {
        id: 'sicilian-alapin',
        eco: 'B22',
        name: { ru: 'Против Алапина (2. c3)', en: 'Vs Alapin (2. c3)' },
        idea: {
          ru: 'Немедленно атакуем e4 ходом 2...Nf6, затем разбиваем центр белых ходом ...d6.',
          en: 'Challenge e4 immediately with 2...Nf6 and dismantle White’s overextended center.',
        },
        moves: ['e4', 'c5', 'c3', 'Nf6', 'e5', 'Nd5', 'd4', 'cxd4', 'Nf3', 'Nc6', 'cxd4', 'd6', 'Bc4', 'Nb6'],
      },
      {
        id: 'sicilian-closed',
        eco: 'B23',
        name: { ru: 'Против Закрытой Сицилианки (2. Nc3)', en: 'Vs Closed Sicilian (2. Nc3)' },
        idea: {
          ru: 'Ставим фианкетто слона на g7, коня на e7 и накатываем пешки на ферзевом фланге (...Rb8 + ...b5).',
          en: 'Fianchetto on g7, put the Knight on e7, and expand rapidly on the queenside.',
        },
        moves: ['e4', 'c5', 'Nc3', 'Nc6', 'g3', 'g6', 'Bg2', 'Bg7', 'd3', 'd6', 'f4', 'e6', 'Nf3', 'Nge7'],
      },
      {
        id: 'sicilian-rossolimo',
        eco: 'B30',
        name: { ru: 'Против Атаки Россолимо (3. Bb5)', en: 'Vs Rossolimo (3. Bb5)' },
        idea: {
          ru: 'Спокойно развиваем слона на g7, сохраняя пару слонов и контроль над центральными полями.',
          en: 'Develop calmly with ...g6 and ...Bg7, keeping strong central control and the bishop pair.',
        },
        moves: ['e4', 'c5', 'Nf3', 'Nc6', 'Bb5', 'g6', 'O-O', 'Bg7', 'Re1', 'Nf6', 'c3', 'O-O', 'd4', 'd5'],
      },
      {
        id: 'sicilian-najdorf-sozin',
        eco: 'B87',
        name: { ru: 'Найдорф против Атаки Фишера–Созина (6. Bc4)', en: 'Najdorf vs Fischer–Sozin (6. Bc4)' },
        idea: {
          ru: 'Перекрываем диагональ слону ходом ...e6 и немедленно захватываем пространство на ферзевом фланге ходом ...b5!',
          en: 'Blunt the c4 Bishop with ...e6 and seize instant queenside space with ...b5!',
        },
        moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6', 'Bc4', 'e6', 'Bb3', 'b5', 'O-O', 'Be7'],
      },
      {
        id: 'sicilian-taimanov',
        eco: 'B48',
        name: { ru: 'Вариант Тайманова (2...e6 4...Nc6)', en: 'Taimanov Variation (2...e6 4...Nc6)' },
        idea: {
          ru: 'Гибкая расстановка с ...Qc7, ...a6 и ...Bb4 — создаём мгновенную контригру против центра e4.',
          en: 'Flexible ...Qc7, ...a6, and ...Bb4 setup generating immediate counterplay against e4.',
        },
        moves: ['e4', 'c5', 'Nf3', 'e6', 'd4', 'cxd4', 'Nxd4', 'Nc6', 'Nc3', 'Qc7', 'Be3', 'a6', 'Qd2', 'Nf6', 'O-O-O', 'Bb4'],
      },
      {
        id: 'sicilian-smith-morra',
        eco: 'B21',
        name: { ru: 'Против гамбита Смита–Морры (3. c3)', en: 'Vs Smith–Morra Gambit (3. c3)' },
        idea: {
          ru: 'Смело принимаем пешку и строим непробиваемую крепость ...e6, ...Nf6, ...Be7, ...O-O с лишней пешкой!',
          en: 'Accept the pawn confidently and build an unbreakable fortress with ...e6, ...Nf6, and ...Be7.',
        },
        moves: ['e4', 'c5', 'd4', 'cxd4', 'c3', 'dxc3', 'Nxc3', 'Nc6', 'Nf3', 'd6', 'Bc4', 'e6', 'O-O', 'Nf6', 'Qe2', 'Be7'],
      },
      {
        id: 'sicilian-moscow',
        eco: 'B52',
        name: { ru: 'Против Московского варианта (3. Bb5+)', en: 'Vs Moscow Variation (3. Bb5+)' },
        idea: {
          ru: 'Меняем белопольных слонов ходом 3...Bd7, спокойно развиваем фигуры и наносим контрудар ...d5 в центре.',
          en: 'Trade light-squared Bishops with 3...Bd7, develop smoothly, and strike back with ...d5.',
        },
        moves: ['e4', 'c5', 'Nf3', 'd6', 'Bb5+', 'Bd7', 'Bxd7+', 'Qxd7', 'O-O', 'Nf6', 'Qe2', 'Nc6', 'c3', 'e6', 'd4', 'cxd4'],
      },
    ],
  },

  // ================= 4. FRENCH DEFENSE (BLACK — 11 BRANCHES) =================
  {
    id: 'french',
    side: 'b',
    ecoRange: 'C00–C18',
    name: { ru: 'Французская защита', en: 'French Defense' },
    summary: {
      ru: 'Непробиваемый щит против 1. e4 и сокрушительный контрудар ...c5 и ...f6 по базе пешечной цепи белых.',
      en: 'A resilient counterattacking shield against 1. e4 built on striking White’s pawn chain with ...c5 and ...f6.',
    },
    branches: [
      {
        id: 'french-advance',
        eco: 'C02',
        name: { ru: 'Вариант продвижения (3. e5)', en: 'Advance Variation (3. e5)' },
        idea: {
          ru: 'Атакуем базу цепи d4 ходами ...c5, ...Nc6 и ...Qb6, не давая белым удержать центр.',
          en: 'Pile relentless pressure onto d4 with ...c5, ...Nc6, and ...Qb6.',
        },
        moves: ['e4', 'e6', 'd4', 'd5', 'e5', 'c5', 'c3', 'Nc6', 'Nf3', 'Qb6', 'a3', 'c4', 'Nbd2', 'Na5'],
      },
      {
        id: 'french-tarrasch-nf6',
        eco: 'C05',
        name: { ru: 'Тарраш: Закрытый (3. Nd2 Nf6)', en: 'Tarrasch: Closed (3. Nd2 Nf6)' },
        idea: {
          ru: 'Вызываем e5, отступаем конём на d7 и подрываем центр классическим ...c5.',
          en: 'Provoke e5, retreat ...Nfd7, and strike the center immediately with ...c5.',
        },
        moves: ['e4', 'e6', 'd4', 'd5', 'Nd2', 'Nf6', 'e5', 'Nfd7', 'Bd3', 'c5', 'c3', 'Nc6', 'Ne2', 'cxd4', 'cxd4', 'f6'],
      },
      {
        id: 'french-tarrasch-c5',
        eco: 'C07',
        name: { ru: 'Тарраш: Открытый (3. Nd2 c5)', en: 'Tarrasch: Open (3. Nd2 c5)' },
        idea: {
          ru: 'Немедленно вскрываем центр ходом 3...c5, получая свободную фигурную игру.',
          en: 'Immediately open the center with 3...c5 for free, active piece play.',
        },
        moves: ['e4', 'e6', 'd4', 'd5', 'Nd2', 'c5', 'exd5', 'Qxd5', 'Ngf3', 'cxd4', 'Bc4', 'Qd6', 'O-O', 'Nf6'],
      },
      {
        id: 'french-winawer',
        eco: 'C18',
        name: { ru: 'Вариант Винавера (3. Nc3 Bb4)', en: 'Winawer Variation (3. Nc3 Bb4)' },
        idea: {
          ru: 'Связываем коня c3, сдваиваем пешки белых и взрываем центр ходом ...c5!',
          en: 'Pin the c3 Knight, double White’s queenside pawns, and counterattack with ...c5!',
        },
        moves: ['e4', 'e6', 'd4', 'd5', 'Nc3', 'Bb4', 'e5', 'c5', 'a3', 'Bxc3+', 'bxc3', 'Ne7', 'Qg4', 'Qc7'],
      },
      {
        id: 'french-classical',
        eco: 'C11',
        name: { ru: 'Классический вариант (3. Nc3 Nf6)', en: 'Classical Variation (3. Nc3 Nf6)' },
        idea: {
          ru: 'Надежно развиваем слона на e7, уходим в рокировку и наносим удар ...c5.',
          en: 'Develop calmly with ...Be7, castle safely, and undermine the center with ...c5.',
        },
        moves: ['e4', 'e6', 'd4', 'd5', 'Nc3', 'Nf6', 'Bg5', 'Be7', 'e5', 'Nfd7', 'Bxe7', 'Qxe7', 'f4', 'O-O', 'Nf3', 'c5'],
      },
      {
        id: 'french-rubinstein',
        eco: 'C10',
        name: { ru: 'Вариант Рубинштейна (3...dxe4)', en: 'Rubinstein Variation (3...dxe4)' },
        idea: {
          ru: 'Убираем напряжение в центре и переводим игру в прочную структуру с ...Nd7 и ...Ngf6.',
          en: 'Release central tension cleanly and develop solidly with ...Nd7 and ...Ngf6.',
        },
        moves: ['e4', 'e6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nd7', 'Nf3', 'Ngf6', 'Nxf6+', 'Nxf6', 'Bd3', 'c5'],
      },
      {
        id: 'french-exchange',
        eco: 'C01',
        name: { ru: 'Разменный вариант (3. exd5 exd5)', en: 'Exchange Variation (3. exd5)' },
        idea: {
          ru: 'Освобождаем белопольного слона на f5/g4, быстро рокируемся и захватываем линию e.',
          en: 'Activate the light-squared Bishop freely, castle quickly, and contest the open e-file.',
        },
        moves: ['e4', 'e6', 'd4', 'd5', 'exd5', 'exd5', 'Nf3', 'Nf6', 'Bd3', 'Bd6', 'O-O', 'O-O', 'Bg5', 'Bg4'],
      },
      {
        id: 'french-winawer-poisoned',
        eco: 'C18',
        name: { ru: 'Винавер: отравленная пешка (7. Qg4)', en: 'Winawer Poisoned Pawn (7. Qg4)' },
        idea: {
          ru: 'Отдаём пешку g7 ради сокрушительной контригры по центру — белые теряют координацию, а чёрные атакуют!',
          en: 'Sacrifice g7 for devastating central counterplay with ...Qc7, ...Rg8, and ...cxd4!',
        },
        moves: ['e4', 'e6', 'd4', 'd5', 'Nc3', 'Bb4', 'e5', 'c5', 'a3', 'Bxc3+', 'bxc3', 'Ne7', 'Qg4', 'Qc7', 'Qxg7', 'Rg8', 'Qxh7', 'cxd4'],
      },
      {
        id: 'french-mccutcheon',
        eco: 'C12',
        name: { ru: 'Вариант Мак-Кэтчона (4. Bg5 Bb4)', en: 'McCutcheon Variation (4. Bg5 Bb4)' },
        idea: {
          ru: 'Вместо пассивного ...Be7 контратакуем коня c3, врываемся конём на e4 и переворачиваем игру!',
          en: 'Counter-pin with 4...Bb4! and leap into e4 for fierce, double-edged counterplay.',
        },
        moves: ['e4', 'e6', 'd4', 'd5', 'Nc3', 'Nf6', 'Bg5', 'Bb4', 'e5', 'h6', 'Bd2', 'Bxc3', 'bxc3', 'Ne4', 'Qg4', 'Kf8'],
      },
      {
        id: 'french-steinitz',
        eco: 'C11',
        name: { ru: 'Система Стейница (4. e5 Nfd7 5. f4)', en: 'Steinitz System (4. e5 Nfd7 5. f4)' },
        idea: {
          ru: 'Подрываем центр ходом ...c5, выводим слона на c5 с давлением на d4 и f2 и быстро рокируемся.',
          en: 'Strike at d4 with ...c5 and ...Nc6, activate the Bishop to c5, and castle safely.',
        },
        moves: ['e4', 'e6', 'd4', 'd5', 'Nc3', 'Nf6', 'e5', 'Nfd7', 'f4', 'c5', 'Nf3', 'Nc6', 'Be3', 'cxd4', 'Nxd4', 'Bc5'],
      },
      {
        id: 'french-kia',
        eco: 'C00',
        name: { ru: 'Против староиндийской атаки (2. d3)', en: "Vs King's Indian Attack (2. d3)" },
        idea: {
          ru: 'Захватываем пространство на ферзевом фланге с ...c5 и ...b5, опережая атаку белых на королевском.',
          en: 'Expand rapidly on the queenside with ...c5 and ...b5 before White’s kingside attack gets rolling.',
        },
        moves: ['e4', 'e6', 'd3', 'd5', 'Nd2', 'Nf6', 'Ngf3', 'c5', 'g3', 'Nc6', 'Bg2', 'Be7', 'O-O', 'O-O', 'Re1', 'b5'],
      },
    ],
  },

  // ================= 5. ITALIAN GAME & EVANS GAMBIT (WHITE — 7 BRANCHES) =================
  {
    id: 'italian-evans',
    side: 'w',
    ecoRange: 'C50–C59',
    name: { ru: 'Итальянская и Гамбит Эванса', en: 'Italian Game & Evans Gambit' },
    summary: {
      ru: 'Классика атаки на пункт f7: от спокойной Тишайшей игры до ураганного Гамбита Эванса (4. b4!) и Атаки Жареной печени.',
      en: 'Classic f7 attacks: from positional Giuoco Pianissimo to the explosive Evans Gambit (4. b4!) and Fried Liver.',
    },
    branches: [
      {
        id: 'italian-evans-accepted',
        eco: 'C52',
        name: { ru: 'Гамбит Эванса принятый (4. b4 Bxb4)', en: 'Evans Gambit Accepted (4. b4!)' },
        idea: {
          ru: 'Жертвуем пешку b4, чтобы с темпом построить мощный центр c3+d4 и обрушиться на короля чёрных!',
          en: 'Sacrifice the b4 pawn to build a steamrolling c3+d4 center with blazing tempo!',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4', 'Bxb4', 'c3', 'Ba5', 'd4', 'exd4', 'O-O', 'd6', 'cxd4'],
      },
      {
        id: 'italian-evans-declined',
        eco: 'C51',
        name: { ru: 'Гамбит Эванса отказанный (4...Bb6)', en: 'Evans Gambit Declined (4...Bb6)' },
        idea: {
          ru: 'Захватываем огромное пространство на ферзевом фланге ходами a4–a5 и душим фигуры чёрных.',
          en: 'Seize huge queenside space with a4–a5 and cramp Black’s pieces.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4', 'Bb6', 'a4', 'a6', 'Nc3', 'Nf6', 'Nd5', 'Nxd5', 'exd5'],
      },
      {
        id: 'italian-fried-liver',
        eco: 'C57',
        name: { ru: 'Атака Жареной печени (4. Ng5)', en: 'Fried Liver Attack (4. Ng5)' },
        idea: {
          ru: 'Если чёрные берут 5...Nxd5??, жертвуем коня на f7, вытаскиваем короля в центр и атакуем со всех сторон!',
          en: 'Punish 5...Nxd5 with 6. Nxf7! Kxf7 7. Qf3+, dragging Black’s King into a deadly crossfire.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'd5', 'exd5', 'Nxd5', 'Nxf7', 'Kxf7', 'Qf3+', 'Ke6', 'Nc3'],
      },
      {
        id: 'italian-polerio',
        eco: 'C58',
        name: { ru: 'Защита двух коней: 5...Na5 (Полэрио)', en: 'Two Knights: 5...Na5 (Polerio)' },
        idea: {
          ru: 'Даём шах Bb5+, сохраняем лишнюю пешку d5 и переводим ферзя на f3 для контроля ключевых полей.',
          en: 'Check with Bb5+, keep the extra pawn, and consolidate cleanly with Bd3 and Qf3.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'd5', 'exd5', 'Na5', 'Bb5+', 'c6', 'dxc6', 'bxc6', 'Be2'],
      },
      {
        id: 'italian-giuoco-piano',
        eco: 'C54',
        name: { ru: 'Тишайшая игра (Giuoco Pianissimo)', en: 'Giuoco Pianissimo (4. c3 Nf6 5. d3)' },
        idea: {
          ru: 'Современный гроссмейстерский выбор: медленно переводим коня Nbd2–f1–g3 и готовим прорыв d4.',
          en: 'Modern GM choice: maneuver Nbd2–f1–g3 and prepare a devastating central break.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd3', 'd6', 'O-O', 'a6', 'Re1', 'O-O', 'Bb3'],
      },
      {
        id: 'italian-center-attack',
        eco: 'C54',
        name: { ru: 'Классическая атака в центре (4. c3 Nf6 5. d4)', en: 'Classical Center Attack (5. d4)' },
        idea: {
          ru: 'Мгновенно вскрываем центр ходом d4 — динамичная позиция с активными слонами и ладьями.',
          en: 'Blast the center open immediately with d4 for rapid, open-file piece play.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd4', 'exd4', 'cxd4', 'Bb4+', 'Bd2', 'Bxd2+', 'Nbxd2'],
      },
      {
        id: 'italian-hungarian',
        eco: 'C50',
        name: { ru: 'Против Венгерской защиты (3...Be7)', en: 'Vs Hungarian Defense (3...Be7)' },
        idea: {
          ru: 'Чёрные играют пассивно — немедленно прорываемся ходом 4. d4! и захватываем центр.',
          en: 'Meet Black’s passive 3...Be7 with an immediate 4. d4! to dominate the center.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Be7', 'd4', 'd6', 'd5', 'Nb8', 'Bd3', 'Nf6', 'c4', 'O-O', 'Nc3'],
      },
    ],
  },

  // ================= 6. KING'S & VIENNA GAMBITS (WHITE — 6 BRANCHES) =================
  {
    id: 'kings-vienna-gambit',
    side: 'w',
    ecoRange: 'C25–C39',
    name: { ru: 'Королевский и Венский гамбиты', en: "King's & Vienna Gambits" },
    summary: {
      ru: 'Романтические и смертельно опасные гамбиты с f4: вскрываем вертикаль f, захватываем центр и штурмуем короля!',
      en: 'Romantic and lethal f4 gambits: blast open the f-file, seize the center, and storm the enemy King!',
    },
    branches: [
      {
        id: 'vienna-gambit-accepted',
        eco: 'C29',
        name: { ru: 'Венский гамбит принятый (3. f4 exf4?)', en: 'Vienna Gambit Accepted (3...exf4?)' },
        idea: {
          ru: 'На принятие гамбита мгновенно толкаем 4. e5!, сгоняя коня f6 обратно на g8 и захватывая всё пространство!',
          en: 'Punish 3...exf4? immediately with 4. e5! kicking the f6 Knight all the way back to g8!',
        },
        moves: ['e4', 'e5', 'Nc3', 'Nf6', 'f4', 'exf4', 'e5', 'Ng8', 'Nf3', 'd6', 'd4', 'dxe5', 'Qe2', 'Nc6', 'Bxf4'],
      },
      {
        id: 'vienna-gambit-main',
        eco: 'C29',
        name: { ru: 'Венский гамбит: главный ответ (3...d5)', en: 'Vienna Gambit Mainline (3...d5)' },
        idea: {
          ru: 'Против лучшего ответа 3...d5 бьём 4. fxe5 Nxe4 5. Qf3! и создаём острейшее давление на центр.',
          en: 'Meet the best defense 3...d5 with 4. fxe5 Nxe4 5. Qf3! for fierce tactical pressure.',
        },
        moves: ['e4', 'e5', 'Nc3', 'Nf6', 'f4', 'd5', 'fxe5', 'Nxe4', 'Qf3', 'f5', 'd3', 'Nxc3', 'bxc3', 'd4', 'Qg3'],
      },
      {
        id: 'vienna-copycat',
        eco: 'C26',
        name: { ru: 'Венская партия: гамбит против 2...Nc6', en: 'Vienna Game vs 2...Nc6 (3. Bc4)' },
        idea: {
          ru: 'Развиваем слона c4 и готовим удар f4 в нужный момент с мощной атакой на f7.',
          en: 'Develop Bc4 smoothly and unleash a timed f4 break against Black’s kingside.',
        },
        moves: ['e4', 'e5', 'Nc3', 'Nc6', 'Bc4', 'Nf6', 'd3', 'Bb4', 'Ne2', 'd5', 'exd5', 'Nxd5', 'O-O', 'Be6', 'f4'],
      },
      {
        id: 'kg-accepted-kieseritzky',
        eco: 'C39',
        name: { ru: 'Королевский гамбит: гамбит Кизерицкого', en: "King's Gambit: Kieseritzky (5. Ne5)" },
        idea: {
          ru: 'Классика XIX века: после 3. Nf3 g5 подрываем h4, забираем центр и атакуем по линии f.',
          en: 'Classic 19th-century romance: undermine g5 with h4 and leap into e5 for an all-out attack.',
        },
        moves: ['e4', 'e5', 'f4', 'exf4', 'Nf3', 'g5', 'h4', 'g4', 'Ne5', 'Nf6', 'd4', 'd6', 'Nd3', 'Nxe4', 'Bxf4'],
      },
      {
        id: 'kg-fischer',
        eco: 'C34',
        name: { ru: 'Королевский гамбит: защита Фишера (3...d6)', en: "King's Gambit: Fischer Defense (3...d6)" },
        idea: {
          ru: 'Против хладнокровной защиты Бобби Фишера захватываем центр d4 и развиваем слона c4 с атакой.',
          en: 'Counter Bobby Fischer’s 3...d6 with a classical d4 center and rapid development.',
        },
        moves: ['e4', 'e5', 'f4', 'exf4', 'Nf3', 'd6', 'd4', 'g5', 'h4', 'g4', 'Ng1', 'Bh6', 'Nc3', 'Nf6', 'Nge2'],
      },
      {
        id: 'kg-falkbeer',
        eco: 'C31',
        name: { ru: 'Против контргамбита Фалькбеера (2...d5)', en: 'Vs Falkbeer Countergambit (2...d5)' },
        idea: {
          ru: 'Принимаем вызов 3. exd5 e4 4. d3!, разрушая клин чёрных и оставаясь с лишней пешкой.',
          en: 'Break up Black’s e4 wedge immediately with 4. d3! and consolidate the extra pawn.',
        },
        moves: ['e4', 'e5', 'f4', 'd5', 'exd5', 'e4', 'd3', 'Nf6', 'dxe4', 'Nxe4', 'Nf3', 'Bc5', 'Qe2', 'Bf2+', 'Kd1'],
      },
    ],
  },

  // ================= 7. RUY LOPEZ / SPANISH GAME (WHITE — 6 BRANCHES) =================
  {
    id: 'ruy-lopez',
    side: 'w',
    ecoRange: 'C60–C99',
    name: { ru: 'Испанская партия (Руй Лопес)', en: 'Ruy Lopez (Spanish Game)' },
    summary: {
      ru: 'Король дебютов: глубокое стратегическое давление на центр и пункт e5, любимый дебют чемпионов мира.',
      en: 'The king of openings: deep strategic pressure on e5 and the center, favored by World Champions.',
    },
    branches: [
      {
        id: 'ruy-morphy-closed',
        eco: 'C84',
        name: { ru: 'Закрытая Испанка (3...a6 4. Ba4 Nf6)', en: 'Closed Ruy Lopez (Morphy Defense)' },
        idea: {
          ru: 'Классический план: рокировка, Re1, c3 и d4 — строим идеальный пешечный центр и атакуем короля.',
          en: 'Castle, play Re1, c3, and d4 to construct a textbook center and kingside attack.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7', 'Re1', 'b5', 'Bb3', 'd6', 'c3'],
      },
      {
        id: 'ruy-berlin',
        eco: 'C65',
        name: { ru: 'Против Берлинской стены (3...Nf6)', en: 'Vs Berlin Defense (3...Nf6)' },
        idea: {
          ru: 'Современная Анти-Берлинская система с 4. d3 — уходим от сухого эндшпиля и сохраняем фигуры для атаки.',
          en: 'Play the modern Anti-Berlin 4. d3 to keep Queens on the board and fight for a kingside attack.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'Nf6', 'd3', 'Bc5', 'c3', 'O-O', 'O-O', 'd6', 'h3', 'a6', 'Ba4'],
      },
      {
        id: 'ruy-exchange',
        eco: 'C68',
        name: { ru: 'Разменный вариант Фишера (4. Bxc6)', en: 'Exchange Variation (4. Bxc6)' },
        idea: {
          ru: 'Сдваиваем пешки чёрных и идём в выигранный пешечный эндшпиль 4 на 3 на королевском фланге.',
          en: 'Double Black’s c-pawns and play for a winning 4-vs-3 kingside pawn majority.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Bxc6', 'dxc6', 'O-O', 'f6', 'd4', 'exd4', 'Nxd4', 'c5', 'Nb3'],
      },
      {
        id: 'ruy-anti-marshall',
        eco: 'C88',
        name: { ru: 'Анти-Маршалл (8. a4)', en: 'Anti-Marshall (8. a4)' },
        idea: {
          ru: 'Предотвращаем острый гамбит Маршалла 8...d5 и забираем линию a в позиционной борьбе.',
          en: 'Sidestep Black’s sharp Marshall Attack with 8. a4 and fight for the a-file.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7', 'Re1', 'b5', 'Bb3', 'O-O', 'a4'],
      },
      {
        id: 'ruy-schliemann',
        eco: 'C63',
        name: { ru: 'Против гамбита Яниша / Шлимана (3...f5)', en: 'Vs Schliemann Gambit (3...f5)' },
        idea: {
          ru: 'Спокойно развиваемся ходом 4. Nc3!, избегая ловушек и наказывая ослабленную диагональ a2–g8.',
          en: 'Meet Black’s aggressive 3...f5 with 4. Nc3! to exploit the weakened kingside.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'f5', 'Nc3', 'fxe4', 'Nxe4', 'd5', 'Nxe5', 'dxe4', 'Nxc6', 'Qd5', 'c4'],
      },
      {
        id: 'ruy-steinitz',
        eco: 'C62',
        name: { ru: 'Против защиты Стейница (3...d6)', en: 'Vs Steinitz Defense (3...d6)' },
        idea: {
          ru: 'Чёрные играют тесно — немедленно вскрываем центр ходом 4. d4! и захватываем пространство.',
          en: 'Punish Black’s cramped 3...d6 with an immediate 4. d4! central strike.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'd6', 'd4', 'Bd7', 'Nc3', 'Nf6', 'O-O', 'Be7', 'Re1', 'exd4', 'Nxd4'],
      },
    ],
  },

  // ================= 8. LONDON SYSTEM & JOBAVA (WHITE — 5 BRANCHES) =================
  {
    id: 'london-system',
    side: 'w',
    ecoRange: 'D02',
    name: { ru: 'Лондонская система и Джобава', en: 'London System & Jobava' },
    summary: {
      ru: 'Сверхнадёжная универсальная система с Bf4 и мощный атакующий вариант Джобавы (2. Nc3 + 3. Bf4).',
      en: 'Rock-solid universal system with Bf4 plus the sharp attacking Jobava London (2. Nc3 + 3. Bf4).',
    },
    branches: [
      {
        id: 'london-classic',
        eco: 'D02',
        name: { ru: 'Классическая пирамида (d4-Bf4-e3-c3)', en: 'Classic London Pyramid' },
        idea: {
          ru: 'Строим железобетонную пешечную пирамиду и ставим коня на форпост e5 с атакой на короля.',
          en: 'Build the rock-solid pyramid and plant a monster Knight on e5 for a kingside attack.',
        },
        moves: ['d4', 'd5', 'Bf4', 'Nf6', 'e3', 'e6', 'Nd2', 'c5', 'c3', 'Nc6', 'Ngf3', 'Bd6', 'Bg3', 'O-O', 'Bd3'],
      },
      {
        id: 'london-vs-c5',
        eco: 'D02',
        name: { ru: 'Против раннего ...c5 и ...Qb6', en: 'Vs Early ...c5 & ...Qb6' },
        idea: {
          ru: 'Не боимся нападения на b2 — защищаем c3, развиваемся и захватываем центр.',
          en: 'Calmly meet ...Qb6 with Qb3 or c3, trading Queens or keeping a rock-solid structure.',
        },
        moves: ['d4', 'd5', 'Bf4', 'c5', 'e3', 'Nc6', 'c3', 'Nf6', 'Nd2', 'Qb6', 'Qb3', 'c4', 'Qc2', 'g6', 'e4'],
      },
      {
        id: 'london-jobava',
        eco: 'D00',
        name: { ru: 'Атака Джобавы (2. Nc3 + 3. Bf4)', en: 'Jobava London (2. Nc3 + 3. Bf4)' },
        idea: {
          ru: 'Грозим вилкой Nb5–c7+, играем агрессивно с e3, Qd2 и длинной рокировкой!',
          en: 'Threaten Nb5–c7+ immediately and launch an aggressive opposite-side castling attack!',
        },
        moves: ['d4', 'd5', 'Nc3', 'Nf6', 'Bf4', 'e6', 'Nb5', 'Na6', 'e3', 'c6', 'Nc3', 'Bb4', 'Bd3', 'O-O', 'Nf3'],
      },
      {
        id: 'london-vs-kid',
        eco: 'A48',
        name: { ru: 'Против Староиндийской (1...Nf6 2...g6)', en: "Vs King's Indian Setup (...g6)" },
        idea: {
          ru: 'Против ...g6–...Bg7 играем с Nc3, Qd2 и Bh6, меняя сильного слона чёрных и атакуя h4–h5!',
          en: 'Play Nc3, Qd2, and Bh6 to trade Black’s prized g7 Bishop and launch an h4–h5 storm!',
        },
        moves: ['d4', 'Nf6', 'Bf4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'Qd2', 'O-O', 'O-O-O', 'c6', 'Bh6', 'b5', 'f3'],
      },
      {
        id: 'london-vs-bf5',
        eco: 'D02',
        name: { ru: 'Симметричный Лондон (2...Bf5)', en: 'Symmetrical London (2...Bf5)' },
        idea: {
          ru: 'Если чёрные копируют Bf5, немедленно пробиваем c4! и Qb3, атакуя ослабленный пункт b7.',
          en: 'Punish Black’s symmetrical ...Bf5 with c4! and Qb3 targeting the undefended b7 pawn.',
        },
        moves: ['d4', 'd5', 'Bf4', 'Bf5', 'c4', 'e6', 'Nc3', 'Nf6', 'e3', 'c6', 'Qb3', 'Qb6', 'c5', 'Qxb3', 'axb3'],
      },
    ],
  },

  // ================= 9. STAFFORD GAMBIT & PETROFF (BLACK — 6 BRANCHES) =================
  {
    id: 'stafford-petroff',
    side: 'b',
    ecoRange: 'C42–C43',
    name: { ru: 'Гамбит Стаффорда и Русская партия', en: 'Stafford Gambit & Petroff' },
    summary: {
      ru: 'Два лица 2...Nf6: смертельный ловушечный Гамбит Стаффорда (3...Nc6!) и железобетонная Русская партия.',
      en: 'Two faces of 2...Nf6: the ultra-trappy Stafford Gambit (3...Nc6!) and the rock-solid Petroff Defense.',
    },
    branches: [
      {
        id: 'stafford-main-d3',
        eco: 'C42',
        name: { ru: 'Гамбит Стаффорда против 5. d3', en: 'Stafford Gambit vs 5. d3' },
        idea: {
          ru: 'Развиваем слона c5, прыгаем Ng4 и наносим сокрушительные удары по слабому пункту f2!',
          en: 'Unleash ...Bc5 and ...Ng4, piling relentless tactical threats onto White’s weak f2 square!',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nxc6', 'dxc6', 'd3', 'Bc5', 'Be2', 'h5', 'O-O', 'Ng4'],
      },
      {
        id: 'stafford-vs-nc3',
        eco: 'C42',
        name: { ru: 'Гамбит Стаффорда против 5. Nc3', en: 'Stafford Gambit vs 5. Nc3' },
        idea: {
          ru: 'Острейшая атака с ...Bc5, ...Ng4 и ...Qh4 — белые на волоске от мата на f2 и h2!',
          en: 'Launch a blistering ...Bc5, ...Ng4, and ...Qh4 attack targeting f2 and h2!',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nxc6', 'dxc6', 'Nc3', 'Bc5', 'Bc4', 'Ng4', 'O-O', 'Qh4'],
      },
      {
        id: 'stafford-vs-e5',
        eco: 'C42',
        name: { ru: 'Гамбит Стаффорда против 5. e5', en: 'Stafford Gambit vs 5. e5' },
        idea: {
          ru: 'Конь врывается на e4, а слон c5 нацелен на f2 — огромная компенсация и куча тактики!',
          en: 'Leap into e4 with the Knight while ...Bc5 eyes f2 for massive tactical compensation!',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nxc6', 'dxc6', 'e5', 'Ne4', 'd4', 'Qh4', 'Be3', 'Bf5'],
      },
      {
        id: 'petroff-classic',
        eco: 'C42',
        name: { ru: 'Русская партия: классическая (3...d6)', en: 'Petroff Defense: Classical (3...d6)' },
        idea: {
          ru: 'Точный порядок ходов: сначала 3...d6, затем 4...Nxe4 — полностью уравниваем и перехватываем центр.',
          en: 'Kick the Knight with 3...d6 before taking on e4, achieving effortless equality and active play.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'd6', 'Nf3', 'Nxe4', 'd4', 'd5', 'Bd3', 'Nc6', 'O-O', 'Be7'],
      },
      {
        id: 'petroff-cochrane',
        eco: 'C42',
        name: { ru: 'Против гамбита Кохрена (4. Nxf7)', en: 'Vs Cochrane Gambit (4. Nxf7)' },
        idea: {
          ru: 'Хладнокровно забираем коня, возвращаем короля в безопасность на g8 и реализуем лишнюю фигуру.',
          en: 'Accept the piece coolly, tuck the King safely away, and convert the extra piece.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'd6', 'Nxf7', 'Kxf7', 'd4', 'c5', 'Nc3', 'cxd4', 'Qxd4', 'Nc6'],
      },
      {
        id: 'petroff-steinitz-d4',
        eco: 'C43',
        name: { ru: 'Против атаки Стейница (3. d4)', en: 'Vs Steinitz Attack (3. d4)' },
        idea: {
          ru: 'Забираем на e4, укрепляем центр ходом ...d5 и быстро развиваем слонов.',
          en: 'Capture Nxe4, anchor the Knight with ...d5, and develop rapidly.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nf6', 'd4', 'Nxe4', 'Bd3', 'd5', 'Nxe5', 'Nd7', 'Nxd7', 'Bxd7', 'O-O', 'Bd6'],
      },
    ],
  },

  // ================= 10. CARO-KANN DEFENSE (BLACK — 6 BRANCHES) =================
  {
    id: 'caro-kann',
    side: 'b',
    ecoRange: 'B10–B19',
    name: { ru: 'Защита Каро–Канн', en: 'Caro-Kann Defense' },
    summary: {
      ru: 'Сверхпрочный дебют без «плохого слона»: белопольный слон выходит на f5/g4, а структура готова к эндшпилю.',
      en: 'Ultra-solid defense without a bad Bishop: activate the light-squared Bishop early and thrive in endgames.',
    },
    branches: [
      {
        id: 'caro-advance',
        eco: 'B12',
        name: { ru: 'Закрытый вариант (3. e5 Bf5)', en: 'Advance Variation (3. e5 Bf5)' },
        idea: {
          ru: 'Выводим слона на f5 до ...e6, затем подрываем центр ходом ...c5 и атакуем пешку d4.',
          en: 'Develop ...Bf5 before ...e6, then undermine White’s center with ...c5.',
        },
        moves: ['e4', 'c6', 'd4', 'd5', 'e5', 'Bf5', 'Nf3', 'e6', 'Be2', 'c5', 'Be3', 'Qb6', 'Nc3', 'Nc6'],
      },
      {
        id: 'caro-classical',
        eco: 'B18',
        name: { ru: 'Классический вариант (4...Bf5)', en: 'Classical Variation (4...Bf5)' },
        idea: {
          ru: 'Активный слон f5, надёжное развитие ...Nd7, ...Ngf6, ...e6 и прочная пешечная структура.',
          en: 'Place the Bishop actively on f5, follow with ...Nd7, ...Ngf6, and enjoy a rock-solid position.',
        },
        moves: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Bf5', 'Ng3', 'Bg6', 'h4', 'h6', 'Nf3', 'Nd7'],
      },
      {
        id: 'caro-tartakower',
        eco: 'B15',
        name: { ru: 'Вариант Тартаковера (4...Nf6 5. Nxf6+ exf6)', en: 'Tartakower Variation (5...exf6)' },
        idea: {
          ru: 'Динамичный выбор чемпионов: открываем линии для слонов, быстро рокируемся и атакуем в центре.',
          en: 'Dynamic championship choice: open lines for both Bishops and castle rapidly.',
        },
        moves: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Nxf6+', 'exf6', 'c3', 'Bd6', 'Bd3', 'O-O'],
      },
      {
        id: 'caro-exchange',
        eco: 'B13',
        name: { ru: 'Разменный вариант (3. exd5 cxd5)', en: 'Exchange Variation (3. exd5)' },
        idea: {
          ru: 'Атака пешечного меньшинства на ферзевом фланге и активная игра по полуоткрытой линии c.',
          en: 'Generate queenside counterplay along the half-open c-file with active minor pieces.',
        },
        moves: ['e4', 'c6', 'd4', 'd5', 'exd5', 'cxd5', 'Bd3', 'Nc6', 'c3', 'Nf6', 'Bf4', 'Bg4', 'Qb3', 'Qd7'],
      },
      {
        id: 'caro-panov',
        eco: 'B14',
        name: { ru: 'Против Атаки Панова (4. c4)', en: 'Vs Panov Attack (4. c4)' },
        idea: {
          ru: 'Останавливаем изолированную пешку d4, блокируем поле d5 и забираем инициативу в миттельшпиле.',
          en: 'Blockade White’s isolated d4 pawn on d5 and target it in the middlegame.',
        },
        moves: ['e4', 'c6', 'd4', 'd5', 'exd5', 'cxd5', 'c4', 'Nf6', 'Nc3', 'e6', 'Nf3', 'Bb4', 'cxd5', 'Nxd5'],
      },
      {
        id: 'caro-two-knights',
        eco: 'B11',
        name: { ru: 'Против Атаки двух коней (2. Nc3 d5 3. Nf3)', en: 'Vs Two Knights Attack (3. Nf3)' },
        idea: {
          ru: 'Связываем коня f3 ходом ...Bg4, упрощаем центр и получаем комфортную игру.',
          en: 'Pin the f3 Knight immediately with ...Bg4 and equalize comfortably.',
        },
        moves: ['e4', 'c6', 'Nc3', 'd5', 'Nf3', 'Bg4', 'h3', 'Bxf3', 'Qxf3', 'e6', 'd4', 'Nf6', 'Bd3', 'dxe4'],
      },
    ],
  },

  // ================= 11. KING'S INDIAN & BENKO GAMBIT (BLACK — 6 BRANCHES) =================
  {
    id: 'kid-benko',
    side: 'b',
    ecoRange: 'A57 / E60–E99',
    name: { ru: 'Староиндийская и Волжский гамбит', en: "King's Indian & Benko Gambit" },
    summary: {
      ru: 'Агрессивный репертуар против 1. d4: матовая атака на короля в Староиндийской и позиционный Волжский гамбит (...b5!).',
      en: 'Fierce counterattacking weapons vs 1. d4: King’s Indian kingside storms and the Benko Gambit (3...b5!).',
    },
    branches: [
      {
        id: 'kid-mar-del-plata',
        eco: 'E97',
        name: { ru: 'Староиндийская: Мар-дель-Плата (...f5)', en: 'KID Classical: Mar del Plata (...f5)' },
        idea: {
          ru: 'Белые атакуют на ферзевом, а мы обрушиваем пешечную лавину ...f5–...f4–...g5–...g4 прямо на короля!',
          en: 'While White pushes on the queenside, unleash a devastating ...f5–...f4–...g5 mating storm!',
        },
        moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'Nf3', 'O-O', 'Be2', 'e5', 'O-O', 'Nc6', 'd5', 'Ne7'],
      },
      {
        id: 'kid-samisch',
        eco: 'E81',
        name: { ru: 'Против системы Земиша (5. f3)', en: 'Vs Sämisch System (5. f3)' },
        idea: {
          ru: 'Подрываем жёсткий центр белых ходами ...c5 и ...a6–...b5, вскрывая игру на ферзевом фланге.',
          en: 'Undermine White’s rigid Sämisch center with ...c5 and rapid queenside counterplay.',
        },
        moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'f3', 'O-O', 'Be3', 'c5', 'Nge2', 'Nc6', 'd5', 'Ne5'],
      },
      {
        id: 'kid-four-pawns',
        eco: 'E76',
        name: { ru: 'Против Атаки четырёх пешек (5. f4)', en: 'Vs Four Pawns Attack (5. f4)' },
        idea: {
          ru: 'Белые перерастянули центр — немедленно взрываем его ходами ...c5 и ...e6!',
          en: 'White overextended their center—shatter it immediately with ...c5 and ...e6!',
        },
        moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'f4', 'O-O', 'Nf3', 'c5', 'd5', 'e6', 'Be2', 'exd5'],
      },
      {
        id: 'kid-fianchetto',
        eco: 'E62',
        name: { ru: 'Против фианкетто (g3 + Bg2)', en: 'Vs Fianchetto System (g3 + Bg2)' },
        idea: {
          ru: 'Укрепляем центр ходами ...Nc6 и ...e5, готовя активную фигурную игру и контрвыпады.',
          en: 'Counter the quiet Fianchetto with ...Nc6 and ...e5 for lively piece activity.',
        },
        moves: ['d4', 'Nf6', 'c4', 'g6', 'Nf3', 'Bg7', 'g3', 'O-O', 'Bg2', 'd6', 'O-O', 'Nc6', 'Nc3', 'a6', 'h3', 'Rb8'],
      },
      {
        id: 'benko-accepted',
        eco: 'A58',
        name: { ru: 'Волжский гамбит принятый (3...b5!)', en: 'Benko Gambit Accepted (3...b5!)' },
        idea: {
          ru: 'Жертвуем пешку навсегда ради вечного давления по открытым линиям a и b и мощнейшего слона g7!',
          en: 'Sacrifice a pawn for permanent pressure down the open a- and b-files plus a monster g7 Bishop!',
        },
        moves: ['d4', 'Nf6', 'c4', 'c5', 'd5', 'b5', 'cxb5', 'a6', 'bxa6', 'g6', 'Nc3', 'Bxa6', 'Nf3', 'd6', 'g3', 'Bg7'],
      },
      {
        id: 'benko-declined',
        eco: 'A57',
        name: { ru: 'Волжский гамбит отказанный (4. Nf3)', en: 'Benko Gambit Declined (4. Nf3)' },
        idea: {
          ru: 'Если белые отказываются от пешки, забираем на c4, фианкеттируем слона и давим на центр d5.',
          en: 'When White declines, seize queenside space and hammer the d5 pawn with ...Bg7 and ...d6.',
        },
        moves: ['d4', 'Nf6', 'c4', 'c5', 'd5', 'b5', 'Nf3', 'g6', 'cxb5', 'a6', 'b6', 'd6', 'Nc3', 'Bg7', 'e4', 'O-O'],
      },
      {
        id: 'kid-exchange',
        eco: 'E92',
        name: { ru: 'Староиндийская: Разменный вариант (7. dxe5)', en: 'KID Exchange Variation (7. dxe5)' },
        idea: {
          ru: 'Самый частый спокойный ответ в базе: после размена ферзей играем по линии d и занимаем поле d4 конём!',
          en: 'A top database reply: after trading Queens, fight for the d-file and plant a Knight on d4!',
        },
        moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'Nf3', 'O-O', 'Be2', 'e5', 'dxe5', 'dxe5', 'Qxd8', 'Rxd8'],
      },
      {
        id: 'kid-gligoric',
        eco: 'E92',
        name: { ru: 'Староиндийская: система Глигорича (7. Be3)', en: 'KID Gligoric System (7. Be3)' },
        idea: {
          ru: 'Популярнейшая линия мастеров: отвечаем ...Ng4 или ...Na6 с подрывом ...f5 и давлением на e4!',
          en: 'Top master choice: counter 7. Be3 with ...Ng4 or ...Na6 and a rapid ...f5 counterattack!',
        },
        moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'Nf3', 'O-O', 'Be2', 'e5', 'Be3', 'Ng4', 'Bg5', 'f6'],
      },
      {
        id: 'kid-petrosian',
        eco: 'E92',
        name: { ru: 'Староиндийская: система Петросяна (7. d5)', en: 'KID Petrosian System (7. d5)' },
        idea: {
          ru: 'Белые сразу закрывают центр — фиксируем ферзевый фланг ходом ...a5!, уводим коня и готовим ...f5.',
          en: 'When White locks the center early with 7. d5, clamp the queenside with ...a5! and prepare ...f5.',
        },
        moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'Nf3', 'O-O', 'Be2', 'e5', 'd5', 'a5', 'Bg5', 'h6'],
      },
      {
        id: 'kid-averbakh',
        eco: 'E73',
        name: { ru: 'Староиндийская: атака Авербаха (6. Bg5)', en: 'KID Averbakh System (6. Bg5)' },
        idea: {
          ru: 'Слон g5 мешает ...e5, поэтому бьём по центру ходом ...c5! и вскрываем диагональ слона g7.',
          en: 'Since Bg5 stops ...e5, strike immediately with ...c5! to unleash the g7 Bishop.',
        },
        moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'Be2', 'O-O', 'Bg5', 'c5', 'd5', 'e6', 'Qd2', 'exd5'],
      },
      {
        id: 'kid-vs-london',
        eco: 'A48',
        name: { ru: 'Староиндийская против Лондона (2. Bf4)', en: 'KID vs London System (2. Bf4)' },
        idea: {
          ru: 'Самый частый соперник в онлайн-базе! Спокойно рокируемся и взрываем центр ходами ...c5 или ...e5.',
          en: 'The #1 online opponent! Castle calmly and blow up White’s pyramid with ...c5 and ...Qb6.',
        },
        moves: ['d4', 'Nf6', 'Bf4', 'g6', 'e3', 'Bg7', 'Nf3', 'O-O', 'Be2', 'd6', 'O-O', 'c5', 'c3', 'Qb6', 'Qb3', 'Be6'],
      },
    ],
  },

  // ================= 12. SCANDINAVIAN, ENGLUND & BUDAPEST GAMBITS (BLACK — 6 BRANCHES) =================
  {
    id: 'scandinavian-gambits',
    side: 'b',
    ecoRange: 'B01 / A40 / A52',
    name: { ru: 'Скандинавская, Энглунд и Будапешт', en: 'Scandinavian, Englund & Budapest' },
    summary: {
      ru: 'Острые и нестандартные гамбиты чёрных: Скандинавская защита, Исландский гамбит, дерзкий Энглунд и Будапешт!',
      en: 'Sharp surprise weapons for Black: Scandinavian Defense, Icelandic Gambit, Englund, and Budapest Gambit!',
    },
    branches: [
      {
        id: 'scandi-qa5',
        eco: 'B01',
        name: { ru: 'Скандинавская: классика (3...Qa5)', en: 'Scandinavian Mainline (3...Qa5)' },
        idea: {
          ru: 'Сразу разрушаем центр e4, выводим слона на f5/g4 и строим крепчайшую структуру ...c6–...e6.',
          en: 'Eliminate White’s e4 pawn on move 1, activate ...Bf5, and build a rock-solid ...c6–...e6 shell.',
        },
        moves: ['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qa5', 'd4', 'Nf6', 'Nf3', 'Bf5', 'Bc4', 'e6', 'Bd2', 'c6'],
      },
      {
        id: 'scandi-qd6',
        eco: 'B01',
        name: { ru: 'Скандинавская: современный 3...Qd6', en: 'Scandinavian Modern (3...Qd6)' },
        idea: {
          ru: 'Гибкий отход ферзя на d6 — готовим ...a6, ...Nf6, ...Bg4 и длинную рокировку с контратакой!',
          en: 'Flexible 3...Qd6 prepares ...a6, ...Nf6, ...Bg4, and dynamic queenside castling.',
        },
        moves: ['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qd6', 'd4', 'Nf6', 'Nf3', 'a6', 'g3', 'Bg4', 'Bg2', 'Nc6'],
      },
      {
        id: 'scandi-icelandic',
        eco: 'B01',
        name: { ru: 'Исландский гамбит (2...Nf6 3. c4 e6!)', en: 'Icelandic Gambit (2...Nf6 3. c4 e6!)' },
        idea: {
          ru: 'Жертвуем пешку ради молниеносного развития слонов и атаки на незащищённого белого короля!',
          en: 'Sacrifice a pawn for lightning development and fierce tactical pressure on White’s center!',
        },
        moves: ['e4', 'd5', 'exd5', 'Nf6', 'c4', 'e6', 'dxe6', 'Bxe6', 'd4', 'Bb4+', 'Nc3', 'Ne4', 'Bd2', 'Qxd4'],
      },
      {
        id: 'scandi-portuguese',
        eco: 'B01',
        name: { ru: 'Португальский гамбит (2...Nf6 3. d4 Bg4)', en: 'Portuguese Gambit (3. d4 Bg4)' },
        idea: {
          ru: 'Отдаём пешку d5 ради связки ...Bg4, быстрой длинной рокировки и ураганной атаки!',
          en: 'Gambit the d5 pawn for an immediate ...Bg4 pin, rapid ...O-O-O, and a fierce attack!',
        },
        moves: ['e4', 'd5', 'exd5', 'Nf6', 'd4', 'Bg4', 'f3', 'Bf5', 'c4', 'e6', 'dxe6', 'Nc6', 'exf7+', 'Kxf7'],
      },
      {
        id: 'englund-gambit',
        eco: 'A40',
        name: { ru: 'Гамбит Энглунда (1. d4 e5?! 2. dxe5 Nc6)', en: 'Englund Gambit (1. d4 e5 2. dxe5 Nc6)' },
        idea: {
          ru: 'Знаменитый блиц-гамбит: атакуем пешку e5 с ...Qe7 и ...Qb4+, ловя белых на тактических ударах!',
          en: 'Famous blitz gambit: attack e5 with ...Qe7 and ...Qb4+, setting deadly tactical traps!',
        },
        moves: ['d4', 'e5', 'dxe5', 'Nc6', 'Nf3', 'Qe7', 'Bf4', 'Qb4+', 'Bd2', 'Qxb2', 'Nc3', 'Bb4', 'Rb1', 'Qa3'],
      },
      {
        id: 'budapest-gambit',
        eco: 'A52',
        name: { ru: 'Будапештский гамбит (1. d4 Nf6 2. c4 e5)', en: 'Budapest Gambit (2...e5!)' },
        idea: {
          ru: 'Немедленный контрудар по центру: конь прыгает на g4, слон выходит на c5, а пешку e5 легко отыграть!',
          en: 'Immediate central counterstrike: leap ...Ng4 and ...Bc5 to regain e5 with surging activity!',
        },
        moves: ['d4', 'Nf6', 'c4', 'e5', 'dxe5', 'Ng4', 'Bf4', 'Nc6', 'Nf3', 'Bb4+', 'Nbd2', 'Qe7', 'a3', 'Ngxe5'],
      },
    ],
  },

  // ================= 13. GÖRING GAMBIT (WHITE — 8 POPULAR DB BRANCHES) =================
  {
    id: 'goring-gambit',
    side: 'w',
    ecoRange: 'C44',
    name: { ru: 'Гамбит Гёринга (4. c3!)', en: 'Göring Gambit (4. c3!)' },
    summary: {
      ru: 'Один из самых результативных гамбитов в базе партий: жертвуем 1 или 2 пешки ради бешенного темпа и атаки на короля!',
      en: 'One of the highest-scoring gambits in the database: sacrifice 1 or 2 pawns for explosive development and king attacks!',
    },
    branches: [
      {
        id: 'goring-main-bb4',
        eco: 'C44',
        name: { ru: 'Принятый: главный вариант (5...Bb4)', en: 'Accepted Mainline (5...Bb4)' },
        idea: {
          ru: 'Самый популярный ответ в базе: развиваем слона c4, рокируемся и прорываемся e5 с мощной атакой!',
          en: 'Most popular database response: develop Bc4, castle fast, and crash through with e5!',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'c3', 'dxc3', 'Nxc3', 'Bb4', 'Bc4', 'd6', 'O-O', 'Nf6', 'Qb3'],
      },
      {
        id: 'goring-double-sac',
        eco: 'C44',
        name: { ru: 'Двойная жертва пешки (5. Bc4 cxb2 6. Bxb2)', en: 'Double Pawn Gambit (5. Bc4 cxb2)' },
        idea: {
          ru: 'Чистый романтический Гёринг: оба слона как лазеры режут королевский фланг чёрных!',
          en: 'Pure romantic Göring: twin laser Bishops slice straight into Black’s kingside!',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'c3', 'dxc3', 'Bc4', 'cxb2', 'Bxb2', 'Bb4+', 'Nc3', 'Nf6', 'Qc2'],
      },
      {
        id: 'goring-vs-d6',
        eco: 'C44',
        name: { ru: 'Принятый против 5...d6 (атака на f7)', en: 'Accepted vs 5...d6 (f7 Attack)' },
        idea: {
          ru: 'Строим батарею Bc4 + Qb3 — чёрным невероятно трудно защитить слабый пункт f7!',
          en: 'Build the lethal Bc4 + Qb3 battery hammering Black’s vulnerable f7 square!',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'c3', 'dxc3', 'Nxc3', 'd6', 'Bc4', 'Nf6', 'Qb3', 'Qd7', 'Ng5'],
      },
      {
        id: 'goring-vs-nf6',
        eco: 'C44',
        name: { ru: 'Принятый против 5...Nf6', en: 'Accepted vs 5...Nf6' },
        idea: {
          ru: 'Быстрое развитие Bc4, O-O и e5 — конь f6 вынужден отступать, а наши фигуры нависают над королём.',
          en: 'Develop rapidly with Bc4, O-O, and e5, driving the f6 Knight back in chaos.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'c3', 'dxc3', 'Nxc3', 'Nf6', 'Bc4', 'Bb4', 'O-O', 'O-O', 'e5'],
      },
      {
        id: 'goring-declined-d5',
        eco: 'C44',
        name: { ru: 'Отказанный: 4...d5 (главный у мастеров)', en: 'Declined: 4...d5 (Masters #1)' },
        idea: {
          ru: 'Лучший ответ мастеров — спокойно берём exd5, выгоняем ферзя с темпом и получаем перевес в развитии.',
          en: 'Masters’ top defense: capture exd5, gain tempo on Black’s Queen, and seize the initiative.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'c3', 'd5', 'exd5', 'Qxd5', 'cxd4', 'Bg4', 'Be2', 'Bb4+', 'Nc3'],
      },
      {
        id: 'goring-declined-nf6',
        eco: 'C44',
        name: { ru: 'Отказанный: 4...Nf6 (прорыв 5. e5)', en: 'Declined: 4...Nf6 (5. e5!)' },
        idea: {
          ru: 'На 4...Nf6 сразу толкаем 5. e5!, сгоняя коня и захватывая полный контроль над центром.',
          en: 'Punish 4...Nf6 with 5. e5!, grabbing space and seizing central dominance.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'c3', 'Nf6', 'e5', 'Ne4', 'cxd4', 'd5', 'Bb5', 'Bb4+', 'Nbd2'],
      },
      {
        id: 'goring-declined-d3',
        eco: 'C44',
        name: { ru: 'Отказанный: 4...d3 (частый в блице)', en: 'Declined: 4...d3 (Blitz Favorite)' },
        idea: {
          ru: 'Бесплатно развиваем слона Bxd3, строим мощный центр и быстро рокируемся с отличной игрой.',
          en: 'Develop the Bishop for free with Bxd3 and enjoy effortless central control.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'c3', 'd3', 'Bxd3', 'Bc5', 'O-O', 'd6', 'h3', 'Nf6', 'Nbd2'],
      },
      {
        id: 'goring-declined-bc5',
        eco: 'C44',
        name: { ru: 'Отказанный: 4...Bc5 (захват центра)', en: 'Declined: 4...Bc5 (Center Grab)' },
        idea: {
          ru: 'Чёрные не бьют на c3 — строим идеальный пешечный центр c3+d4 с темпом на слона!',
          en: 'Black refuses c3—build an ideal central pawn duo with tempo against the c5 Bishop!',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'c3', 'Bc5', 'cxd4', 'Bb4+', 'Bd2', 'Bxd2+', 'Qxd2', 'd5', 'exd5'],
      },
    ],
  },

  // ================= 14. SMITH-MORRA GAMBIT (WHITE vs SICILIAN — 6 BRANCHES) =================
  {
    id: 'smith-morra-white',
    side: 'w',
    ecoRange: 'B21',
    name: { ru: 'Гамбит Смита–Морры (против Сицилианки)', en: 'Smith–Morra Gambit (vs Sicilian)' },
    summary: {
      ru: 'Смертельное оружие против 1...c5: отдаём пешку ради открытых линий c и d, слона на c4 и разгрома в миттельшпиле!',
      en: 'Lethal anti-Sicilian weapon: sacrifice a pawn for open c- and d-files, Bc4, and crushing middlegame attacks!',
    },
    branches: [
      {
        id: 'morra-main-nc6',
        eco: 'B21',
        name: { ru: 'Принятый: классика (4...Nc6 5. Nf3 e6)', en: 'Accepted Classical (4...Nc6 5. Nf3 e6)' },
        idea: {
          ru: 'Ставим фигуры на идеальные поля: Bc4, O-O, Qe2, Rd1 — и взрываем позицию жертвой на d5 или e5!',
          en: 'Deploy Bc4, O-O, Qe2, Rd1 and look for explosive Nd5 or e5 sacrifices!',
        },
        moves: ['e4', 'c5', 'd4', 'cxd4', 'c3', 'dxc3', 'Nxc3', 'Nc6', 'Nf3', 'e6', 'Bc4', 'd6', 'O-O', 'Nf6', 'Qe2'],
      },
      {
        id: 'morra-siberian-counter',
        eco: 'B21',
        name: { ru: 'Против Сибирской ловушки (4...e6 + ...Nf6)', en: 'Vs Siberian Trap Setup' },
        idea: {
          ru: 'Играем точно h3! перед Qe2, полностью лишая чёрных ловушки ...Ng4 и сохраняя ураганную атаку.',
          en: 'Insert the crucial h3! to shut down ...Ng4 traps while keeping a raging initiative.',
        },
        moves: ['e4', 'c5', 'd4', 'cxd4', 'c3', 'dxc3', 'Nxc3', 'Nc6', 'Nf3', 'e6', 'Bc4', 'Qc7', 'O-O', 'Nf6', 'Qe2'],
      },
      {
        id: 'morra-fianchetto',
        eco: 'B21',
        name: { ru: 'Принятый против фианкетто (...g6)', en: 'Accepted vs Fianchetto (...g6)' },
        idea: {
          ru: 'Против ...g6 играем Bc4, O-O, Qe2 и Rd1 с немедленным ударом e5 по центру!',
          en: 'Punish Black’s slow ...g6 with rapid development and a crushing e5 central break!',
        },
        moves: ['e4', 'c5', 'd4', 'cxd4', 'c3', 'dxc3', 'Nxc3', 'd6', 'Nf3', 'g6', 'Bc4', 'Bg7', 'O-O', 'Nc6', 'Qe2'],
      },
      {
        id: 'morra-declined-nf6',
        eco: 'B22',
        name: { ru: 'Отказанный: 3...Nf6 (переход в Алапин)', en: 'Declined: 3...Nf6 (Alapin)' },
        idea: {
          ru: 'Толкаем 4. e5 Nd5 5. Nf3 и получаем комфортную версию варианта Алапина с лишним пространством.',
          en: 'Push 4. e5 Nd5 5. Nf3 to reach a space-rich Alapin structure.',
        },
        moves: ['e4', 'c5', 'd4', 'cxd4', 'c3', 'Nf6', 'e5', 'Nd5', 'Nf3', 'Nc6', 'cxd4', 'd6', 'Bc4', 'Nb6', 'Bb5'],
      },
      {
        id: 'morra-declined-d5',
        eco: 'B22',
        name: { ru: 'Отказанный: 3...d5 (контрудар)', en: 'Declined: 3...d5 (Counterstrike)' },
        idea: {
          ru: 'Забираем exd5 Qxd5 5. cxd4 — у чёрных рано вышел ферзь, а наши фигуры развиваются с темпом!',
          en: 'Capture exd5 and cxd4, gaining easy tempo on Black’s exposed Queen.',
        },
        moves: ['e4', 'c5', 'd4', 'cxd4', 'c3', 'd5', 'exd5', 'Qxd5', 'cxd4', 'Nc6', 'Nf3', 'Bg4', 'Be2', 'e6', 'Nc3'],
      },
      {
        id: 'morra-declined-d3',
        eco: 'B21',
        name: { ru: 'Отказанный: 3...d3 (частый в блице)', en: 'Declined: 3...d3 (Blitz)' },
        idea: {
          ru: 'Берём Bxd3, затем c4! — строим знаменитые «клещи Мароци» и душим чёрных по всей доске.',
          en: 'Recapture Bxd3 and play c4! to lock Black into a suffocating Maróczy Bind.',
        },
        moves: ['e4', 'c5', 'd4', 'cxd4', 'c3', 'd3', 'Bxd3', 'Nc6', 'c4', 'g6', 'Nf3', 'Bg7', 'O-O', 'd6', 'Nc3'],
      },
    ],
  },

  // ================= 15. DANISH GAMBIT & PONZIANI (WHITE — 6 BRANCHES) =================
  {
    id: 'danish-ponziani',
    side: 'w',
    ecoRange: 'C21 / C44',
    name: { ru: 'Датский гамбит и Понциани', en: 'Danish Gambit & Ponziani' },
    summary: {
      ru: 'Ультра-агрессивный Датский гамбит (2. d4 exd4 3. c3!) с двумя слонами-убийцами и коварный дебют Понциани (3. c3).',
      en: 'Ultra-aggressive Danish Gambit (3. c3!) with twin killer Bishops plus the super-trappy Ponziani Opening!',
    },
    branches: [
      {
        id: 'danish-accepted-full',
        eco: 'C21',
        name: { ru: 'Датский гамбит: полный принятый (5. Bxb2)', en: 'Danish Gambit Full Accepted' },
        idea: {
          ru: 'Отдали 2 пешки — получили 2 слона на b2 и c4, открытый центр и мгновенную атаку на короля!',
          en: 'Two pawns down for two monster Bishops aiming straight at Black’s King!',
        },
        moves: ['e4', 'e5', 'd4', 'exd4', 'c3', 'dxc3', 'Bc4', 'cxb2', 'Bxb2', 'Nf6', 'Nc3', 'Bb4', 'Ne2', 'O-O', 'O-O'],
      },
      {
        id: 'danish-schlechter',
        eco: 'C21',
        name: { ru: 'Датский против защиты Шлехтера (5...d5)', en: 'Danish vs Schlechter (5...d5)' },
        idea: {
          ru: 'Чёрные возвращают пешку ходом 5...d5 — забираем Bxd5 и сохраняем инициативу и активные фигуры.',
          en: 'Black returns a pawn with 5...d5—capture Bxd5 and keep surging piece activity.',
        },
        moves: ['e4', 'e5', 'd4', 'exd4', 'c3', 'dxc3', 'Bc4', 'cxb2', 'Bxb2', 'd5', 'Bxd5', 'Nf6', 'Bxf7+', 'Kxf7', 'Qxd8'],
      },
      {
        id: 'danish-declined-d5',
        eco: 'C21',
        name: { ru: 'Датский отказанный: 3...d5 (Сёренсен)', en: 'Danish Declined: 3...d5' },
        idea: {
          ru: 'Забираем exd5 Qxd5 5. cxd4 и развиваемся с темпом против ферзя чёрных.',
          en: 'Take exd5 and cxd4, developing smoothly with tempo on the Black Queen.',
        },
        moves: ['e4', 'e5', 'd4', 'exd4', 'c3', 'd5', 'exd5', 'Qxd5', 'cxd4', 'Nc6', 'Nf3', 'Bg4', 'Be2', 'Bb4+', 'Nc3'],
      },
      {
        id: 'ponziani-main-nf6',
        eco: 'C44',
        name: { ru: 'Дебют Понциани: против 3...Nf6', en: 'Ponziani vs 3...Nf6 (4. d4!)' },
        idea: {
          ru: 'Главный ответ в базе: играем 4. d4 Nxe4 5. d5! — конь c6 вылетает, а мы забираем инициативу!',
          en: 'Main DB reply: play 4. d4 Nxe4 5. d5! kicking the c6 Knight and seizing the center!',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'c3', 'Nf6', 'd4', 'Nxe4', 'd5', 'Ne7', 'Nxe5', 'Ng6', 'Bd3', 'Nf6', 'O-O'],
      },
      {
        id: 'ponziani-vs-d5',
        eco: 'C44',
        name: { ru: 'Понциани против 3...d5 (4. Qa4!)', en: 'Ponziani vs 3...d5 (4. Qa4!)' },
        idea: {
          ru: 'Связываем коня c6 ходом 4. Qa4! и создаём двойное давление на пешку e5 и центр!',
          en: 'Pin the c6 Knight with 4. Qa4! to pile immediate pressure onto e5!',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'c3', 'd5', 'Qa4', 'f6', 'Bb5', 'Ne7', 'exd5', 'Qxd5', 'O-O', 'Bd7', 'd4'],
      },
      {
        id: 'ponziani-vs-bc5',
        eco: 'C44',
        name: { ru: 'Понциани против 3...Bc5 (захват центра)', en: 'Ponziani vs 3...Bc5 (4. d4!)' },
        idea: {
          ru: 'Если чёрные просто выводят слона, немедленно пробиваем 4. d4! с мощнейшим пешечным центром.',
          en: 'Punish casual 3...Bc5 with 4. d4! building a steamrolling center with tempo.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'c3', 'Bc5', 'd4', 'exd4', 'cxd4', 'Bb4+', 'Bd2', 'Bxd2+', 'Nbxd2', 'd5', 'exd5'],
      },
    ],
  },

  // ================= 16. CATALAN & ENGLISH OPENING (WHITE — 6 BRANCHES) =================
  {
    id: 'catalan-english',
    side: 'w',
    ecoRange: 'A10–A39 / E00–E09',
    name: { ru: 'Каталонское и Английское начала', en: 'Catalan & English Opening' },
    summary: {
      ru: 'Элитный позиционный репертуар Магнуса Карлсена и Дин Лижэня: мощный слон g2 и удушающий контроль центра.',
      en: 'Elite positional weapons of Carlsen & Ding: the monster g2 Catalan Bishop and flexible English structures.',
    },
    branches: [
      {
        id: 'catalan-open',
        eco: 'E04',
        name: { ru: 'Открытый Каталон (4...dxc4)', en: 'Open Catalan (4...dxc4)' },
        idea: {
          ru: 'Отдаём пешку c4 ради доминирования слона g2 по всей большой диагонали a8–h1!',
          en: 'Gambit c4 temporarily so the g2 Bishop dominates the entire h1–a8 diagonal!',
        },
        moves: ['d4', 'Nf6', 'c4', 'e6', 'g3', 'd5', 'Bg2', 'dxc4', 'Nf3', 'Be7', 'O-O', 'O-O', 'Qc2', 'a6', 'Qxc4'],
      },
      {
        id: 'catalan-closed',
        eco: 'E06',
        name: { ru: 'Закрытый Каталон (4...Be7 5. Nf3 O-O)', en: 'Closed Catalan (4...Be7)' },
        idea: {
          ru: 'Методично давим на ферзевый фланг чёрных с Qc2, Bf4/Bg5 и Rd1 — классическое позиционное сжатие.',
          en: 'Squeeze Black’s queenside methodically with Qc2, Bf4, and Rd1.',
        },
        moves: ['d4', 'Nf6', 'c4', 'e6', 'g3', 'd5', 'Bg2', 'Be7', 'Nf3', 'O-O', 'O-O', 'dxc4', 'Qc2', 'a6', 'a4'],
      },
      {
        id: 'english-reversed-sicilian',
        eco: 'A20',
        name: { ru: 'Английское против 1...e5 (Обратная Сицилианка)', en: 'English vs 1...e5 (Reversed Sicilian)' },
        idea: {
          ru: 'Играем Сицилианскую защиту с лишним темпом: Nc3, g3, Bg2 и мощный контроль поля d5!',
          en: 'Play a Sicilian Dragon with an extra tempo: Nc3, g3, Bg2, and iron control of d5!',
        },
        moves: ['c4', 'e5', 'Nc3', 'Nf6', 'g3', 'd5', 'cxd5', 'Nxd5', 'Bg2', 'Nb6', 'Nf3', 'Nc6', 'O-O', 'Be7', 'd3'],
      },
      {
        id: 'english-symmetrical',
        eco: 'A30',
        name: { ru: 'Симметричное Английское (1. c4 c5)', en: 'Symmetrical English (1. c4 c5)' },
        idea: {
          ru: 'Фианкеттируем слона на g2 и готовим прорыв d4 или b4 в нужный момент.',
          en: 'Fianchetto on g2 and prepare a timely d4 or b4 queenside break.',
        },
        moves: ['c4', 'c5', 'Nc3', 'Nc6', 'g3', 'g6', 'Bg2', 'Bg7', 'Nf3', 'Nf6', 'O-O', 'O-O', 'd4', 'cxd4', 'Nxd4'],
      },
      {
        id: 'english-four-knights',
        eco: 'A28',
        name: { ru: 'Английское: вариант четырёх коней', en: 'English Four Knights (2. Nc3 Nf6 3. Nf3 Nc6)' },
        idea: {
          ru: 'Гибкая схема с 4. g3 или 4. e3 — сохраняем контроль над центром и переходим к активной игре.',
          en: 'Flexible Four Knights setup with 4. g3 Bb4 5. Bg2 O-O 6. O-O.',
        },
        moves: ['c4', 'e5', 'Nc3', 'Nf6', 'Nf3', 'Nc6', 'g3', 'Bb4', 'Bg2', 'O-O', 'O-O', 'e4', 'Ng5', 'Bxc3', 'bxc3'],
      },
      {
        id: 'english-vs-nf6',
        eco: 'A15',
        name: { ru: 'Английское против 1...Nf6 (2. Nc3 e6 3. e4)', en: 'English vs 1...Nf6 (3. e4!)' },
        idea: {
          ru: 'Агрессивный выпад 3. e4! захватывает пространство и навязывает острую борьбу с первых ходов.',
          en: 'Seize instant central space with 3. e4! for dynamic piece play.',
        },
        moves: ['c4', 'Nf6', 'Nc3', 'e6', 'e4', 'd5', 'e5', 'd4', 'exf6', 'dxc3', 'bxc3', 'Qxf6', 'd4', 'c5', 'Nf3'],
      },
    ],
  },

  // ================= 17. NIMZO-INDIAN & QUEEN'S INDIAN (BLACK — 6 BRANCHES) =================
  {
    id: 'nimzo-indian',
    side: 'b',
    ecoRange: 'E12–E59',
    name: { ru: 'Защита Нимцовича и Новоиндийская', en: "Nimzo-Indian & Queen's Indian" },
    summary: {
      ru: 'Золотой стандарт борьбы против 1. d4 на всех уровнях: связываем коня c3, сдваиваем пешки белых и контролируем e4!',
      en: 'The gold-standard defense vs 1. d4 at every level: pin Nc3, damage White’s pawns, and control e4!',
    },
    branches: [
      {
        id: 'nimzo-rubinstein',
        eco: 'E54',
        name: { ru: 'Система Рубинштейна (4. e3 O-O)', en: 'Rubinstein System (4. e3 O-O)' },
        idea: {
          ru: 'Самый частый вариант в базе: быстро рокируемся, бьём по центру ...d5 и ...c5 с отличной фигурной игрой.',
          en: 'Most frequent DB line: castle fast and strike the center with ...d5 and ...c5.',
        },
        moves: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4', 'e3', 'O-O', 'Bd3', 'd5', 'Nf3', 'c5', 'O-O', 'Nc6'],
      },
      {
        id: 'nimzo-classical',
        eco: 'E32',
        name: { ru: 'Классическая система (4. Qc2 O-O)', en: 'Classical System (4. Qc2 O-O)' },
        idea: {
          ru: 'Белые защищаются от сдвоения — немедленно атакуем центр ходами ...d5 и ...c5!',
          en: 'White avoids doubled pawns—strike the center immediately with ...d5 and ...c5!',
        },
        moves: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4', 'Qc2', 'O-O', 'a3', 'Bxc3+', 'Qxc3', 'b6', 'Bg5', 'Bb7'],
      },
      {
        id: 'nimzo-samisch',
        eco: 'E24',
        name: { ru: 'Против варианта Земиша (4. a3)', en: 'Vs Sämisch Variation (4. a3)' },
        idea: {
          ru: 'Сдваиваем пешки белых 4...Bxc3+ и методично атакуем слабую пешку c4 ходами ...c5, ...Nc6, ...Ba6!',
          en: 'Double White’s c-pawns and blockade c4 with ...c5, ...Nc6, ...b6, and ...Ba6!',
        },
        moves: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4', 'a3', 'Bxc3+', 'bxc3', 'c5', 'e3', 'Nc6', 'Bd3', 'O-O'],
      },
      {
        id: 'nimzo-kasparov',
        eco: 'E21',
        name: { ru: 'Против варианта Каспарова (4. Nf3)', en: 'Vs Kasparov Variation (4. Nf3)' },
        idea: {
          ru: 'Отвечаем 4...b6! или 4...c5 — контролируем центр e4 и выводим слона на большую диагональ.',
          en: 'Counter with 4...b6! and ...Bb7 to clamp down on the e4 square.',
        },
        moves: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4', 'Nf3', 'b6', 'Bg5', 'Bb7', 'e3', 'h6', 'Bh4', 'g5'],
      },
      {
        id: 'nimzo-fianchetto',
        eco: 'E20',
        name: { ru: 'Против варианта Романовского (4. g3)', en: 'Vs Romanishin (4. g3)' },
        idea: {
          ru: 'Наносим удар ...d5! и ...c5, захватывая центр раньше, чем белые завершат развитие.',
          en: 'Strike back with ...d5 and ...c5 before White’s kingside finishes developing.',
        },
        moves: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4', 'g3', 'O-O', 'Bg2', 'd5', 'Nf3', 'dxc4', 'O-O', 'Nc6'],
      },
      {
        id: 'queens-indian-main',
        eco: 'E15',
        name: { ru: 'Новоиндийская защита (3. Nf3 b6)', en: "Queen's Indian (3. Nf3 b6)" },
        idea: {
          ru: 'Когда белые уклоняются от Нимцовича ходом 3. Nf3, выводим слона на a6/b7 и давим на c4 и e4!',
          en: 'When White avoids the Nimzo with 3. Nf3, deploy ...b6 and ...Ba6! to hammer c4.',
        },
        moves: ['d4', 'Nf6', 'c4', 'e6', 'Nf3', 'b6', 'g3', 'Ba6', 'b3', 'Bb4+', 'Bd2', 'Be7', 'Bg2', 'c6'],
      },
    ],
  },

  // ================= 18. GRÜNFELD DEFENSE (BLACK — 6 BRANCHES) =================
  {
    id: 'grunfeld',
    side: 'b',
    ecoRange: 'D70–D99',
    name: { ru: 'Защита Грюнфельда', en: 'Grünfeld Defense' },
    summary: {
      ru: 'Любимое оружие Каспарова, Фишера и Свидлера: отдаём белым центр, чтобы затем разнести его в щепки слоном g7 и ходом ...c5!',
      en: 'Weapon of Kasparov, Fischer & Svidler: let White build a big center, then blow it apart with ...Bg7 and ...c5!',
    },
    branches: [
      {
        id: 'grunfeld-exchange',
        eco: 'D85',
        name: { ru: 'Разменный вариант (4. cxd5 Nxd5 5. e4)', en: 'Exchange Variation (5. e4)' },
        idea: {
          ru: 'Главная линия всей теории: бьём ...Nxc3, ставим слона на g7 и взрываем центр ходом ...c5!',
          en: 'The iconic mainline: capture ...Nxc3, unleash ...Bg7, and smash the center with ...c5!',
        },
        moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'd5', 'cxd5', 'Nxd5', 'e4', 'Nxc3', 'bxc3', 'Bg7', 'Nf3', 'c5'],
      },
      {
        id: 'grunfeld-russian',
        eco: 'D97',
        name: { ru: 'Русская система (4. Nf3 Bg7 5. Qb3)', en: 'Russian System (5. Qb3)' },
        idea: {
          ru: 'На выпад ферзя спокойно берём 5...dxc4 6. Qxc4 O-O и атакуем центр ходами ...a6, ...b5 или ...Na6–...c5.',
          en: 'Meet 5. Qb3 calmly with 5...dxc4 6. Qxc4 O-O and active queenside counterplay.',
        },
        moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'd5', 'Nf3', 'Bg7', 'Qb3', 'dxc4', 'Qxc4', 'O-O', 'e4', 'a6'],
      },
      {
        id: 'grunfeld-bf4',
        eco: 'D82',
        name: { ru: 'Против варианта 4. Bf4', en: 'Vs 4. Bf4 System' },
        idea: {
          ru: 'Смело играем ...Bg7, ...O-O и ...c5! — динамичная борьба с мощным давлением на d4.',
          en: 'Play ...Bg7, ...O-O, and ...c5! immediately to challenge White’s central structure.',
        },
        moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'd5', 'Bf4', 'Bg7', 'e3', 'O-O', 'Nf3', 'c5', 'dxc5', 'Qa5'],
      },
      {
        id: 'grunfeld-bg5',
        eco: 'D80',
        name: { ru: 'Против 4. Bg5 (выпад ...Ne4!)', en: 'Vs 4. Bg5 (...Ne4!)' },
        idea: {
          ru: 'Немедленный контрудар 4...Ne4! — атакуем слона g5 и коня c3, перехватывая инициативу!',
          en: 'Counterpunch immediately with 4...Ne4! attacking both Bg5 and Nc3!',
        },
        moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'd5', 'Bg5', 'Ne4', 'Bh4', 'Nxc3', 'bxc3', 'dxc4', 'e3', 'Be6'],
      },
      {
        id: 'grunfeld-fianchetto',
        eco: 'D78',
        name: { ru: 'Нео-Грюнфельд (3. g3 d5)', en: 'Neo-Grünfeld (3. g3 d5)' },
        idea: {
          ru: 'Против спокойного фианкетто укрепляем d5 ходом ...c6 и получаем гармоничную игру.',
          en: 'Anchor d5 cleanly with ...c6 against White’s quiet g3 Fianchetto.',
        },
        moves: ['d4', 'Nf6', 'c4', 'g6', 'g3', 'Bg7', 'Bg2', 'd5', 'cxd5', 'Nxd5', 'Nf3', 'O-O', 'O-O', 'Nb6'],
      },
      {
        id: 'grunfeld-bd2',
        eco: 'D85',
        name: { ru: 'Разменный с 7. Bc4 (атака ...c5 + ...Nc6)', en: 'Exchange 7. Bc4 (...c5 & ...Nc6)' },
        idea: {
          ru: 'Максимально давим на пешку d4 всеми фигурами: ...c5, ...Nc6, ...Bg4 и ...Qa5!',
          en: 'Pile every piece onto d4 with ...c5, ...Nc6, ...Bg4, and ...O-O!',
        },
        moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'd5', 'cxd5', 'Nxd5', 'e4', 'Nxc3', 'bxc3', 'Bg7', 'Bc4', 'c5', 'Ne2', 'Nc6'],
      },
    ],
  },

  // ================= 19. PIRC & ALEKHINE DEFENSE (BLACK — 6 BRANCHES) =================
  {
    id: 'pirc-alekhine',
    side: 'b',
    ecoRange: 'B02–B09',
    name: { ru: 'Защита Пирца–Уфимцева и Алехина', en: 'Pirc & Alekhine Defense' },
    summary: {
      ru: 'Гипермодернистские дебюты против 1. e4: провоцируем белых надвинуть пешки и затем сокрушаем их центр контратакой!',
      en: 'Hypermodern defenses vs 1. e4: provoke White’s pawns forward, then shatter their overextended center!',
    },
    branches: [
      {
        id: 'pirc-austrian',
        eco: 'B09',
        name: { ru: 'Пирц: против Австрийской атаки (4. f4)', en: 'Pirc vs Austrian Attack (4. f4)' },
        idea: {
          ru: 'Самая острая ветка в базе: рокируемся и бьём по перерастянутому центру ходами ...c5 или ...e5!',
          en: 'Sharpest database battleground: castle and smash White’s center with ...c5!',
        },
        moves: ['e4', 'd6', 'd4', 'Nf6', 'Nc3', 'g6', 'f4', 'Bg7', 'Nf3', 'O-O', 'Bd3', 'Na6', 'O-O', 'c5'],
      },
      {
        id: 'pirc-classical',
        eco: 'B08',
        name: { ru: 'Пирц: Классическая система (4. Nf3)', en: 'Pirc Classical (4. Nf3 Bg7 5. Be2)' },
        idea: {
          ru: 'Против спокойного развития сами захватываем центр ходом ...e5! или ...c5 и активируем слона g7.',
          en: 'Meet White’s quiet setup with a timely ...e5 or ...c5 break.',
        },
        moves: ['e4', 'd6', 'd4', 'Nf6', 'Nc3', 'g6', 'Nf3', 'Bg7', 'Be2', 'O-O', 'O-O', 'Bg4', 'Be3', 'Nc6'],
      },
      {
        id: 'pirc-150-attack',
        eco: 'B07',
        name: { ru: 'Пирц: против Атаки 150 (Be3 + Qd2)', en: 'Pirc vs 150 Attack (Be3 + Qd2)' },
        idea: {
          ru: 'Белые готовят Bh6 и h4 — отвечаем мгновенным ...c6, ...b5 и ...Nbd7, опережая на ферзевом фланге!',
          en: 'Counter White’s kingside storm with rapid ...c6 and ...b5 queenside expansion!',
        },
        moves: ['e4', 'd6', 'd4', 'Nf6', 'Nc3', 'g6', 'Be3', 'Bg7', 'Qd2', 'c6', 'f3', 'b5', 'O-O-O', 'Nbd7'],
      },
      {
        id: 'alekhine-modern',
        eco: 'B04',
        name: { ru: 'Защита Алехина: Современный вариант', en: 'Alekhine Modern (4. Nf3 Bg4)' },
        idea: {
          ru: 'Выманиваем пешки на e5 и d4, связываем коня f3 ходом ...Bg4 и подрываем центр ходом ...e6 и ...c5!',
          en: 'Lure White’s pawns forward, pin Nf3 with ...Bg4, and undermine the center!',
        },
        moves: ['e4', 'Nf6', 'e5', 'Nd5', 'd4', 'd6', 'Nf3', 'Bg4', 'Be2', 'e6', 'O-O', 'Be7', 'c4', 'Nb6'],
      },
      {
        id: 'alekhine-four-pawns',
        eco: 'B03',
        name: { ru: 'Алехин: против Атаки четырёх пешек (5. f4)', en: 'Alekhine vs Four Pawns (5. f4)' },
        idea: {
          ru: 'Белые бросили 4 пешки вперёд — бьём ...dxe5 и ...Nc6, разваливая их центр под огнём фигур!',
          en: 'White pushed four pawns—strike ...dxe5 and ...Nc6 to topple the overextended center!',
        },
        moves: ['e4', 'Nf6', 'e5', 'Nd5', 'd4', 'd6', 'c4', 'Nb6', 'f4', 'dxe5', 'fxe5', 'Nc6', 'Be3', 'Bf5'],
      },
      {
        id: 'alekhine-exchange',
        eco: 'B03',
        name: { ru: 'Алехин: Разменный вариант (5. exd6)', en: 'Alekhine Exchange (5. exd6)' },
        idea: {
          ru: 'Забираем 5...cxd6! (или ...exd6), строим активную структуру с ...g6–...Bg7 и давим на d4!',
          en: 'Recapture 5...cxd6! and aim ...g6, ...Bg7, and ...Nc6 straight at White’s d4 pawn!',
        },
        moves: ['e4', 'Nf6', 'e5', 'Nd5', 'd4', 'd6', 'c4', 'Nb6', 'exd6', 'cxd6', 'Nc3', 'g6', 'Be3', 'Bg7'],
      },
    ],
  },
];
