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
];
