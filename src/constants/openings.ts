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
];
