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
  // ================= WHITE REPERTOIRE =================
  {
    id: 'italian',
    side: 'w',
    ecoRange: 'C50–C54',
    name: { ru: 'Итальянская партия', en: 'Italian Game' },
    summary: {
      ru: 'Быстрое развитие фигур, давление на пункт f7 и борьба за центр.',
      en: 'Rapid development, pressure on f7, and central control.',
    },
    branches: [
      {
        id: 'italian-giuoco-piano',
        eco: 'C54',
        name: { ru: 'Тишайшая игра (Giuoco Piano)', en: 'Giuoco Piano' },
        idea: {
          ru: 'Подготовка d2-d4 через c2-c3 с крепким центром и безопасной рокировкой.',
          en: 'Prepare d2-d4 via c2-c3 with a solid center and safe castling.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd3', 'd6', 'O-O', 'a6'],
      },
      {
        id: 'italian-evans',
        eco: 'C51',
        name: { ru: 'Гамбит Эванса (4. b4)', en: 'Evans Gambit (4. b4)' },
        idea: {
          ru: 'Жертва пешки b4 ради темпа, захвата центра ходом d4 и стремительной атаки.',
          en: 'Sacrifice the b4 pawn for tempo, rapid central expansion with d4, and a fierce attack.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4', 'Bxb4', 'c3', 'Ba5', 'd4', 'exd4', 'O-O'],
      },
      {
        id: 'italian-fried-liver',
        eco: 'C57',
        name: { ru: 'Атака Ng5 (Защита двух коней)', en: 'Two Knights Attack (4. Ng5)' },
        idea: {
          ru: 'Немедленный нажим на слабый пункт f7 с острой тактической борьбой.',
          en: 'Immediate pressure on the vulnerable f7 square leading to sharp tactics.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'd5', 'exd5', 'Na5', 'Bb5+', 'c6', 'dxc6', 'bxc6'],
      },
    ],
  },
  {
    id: 'ruy-lopez',
    side: 'w',
    ecoRange: 'C65–C88',
    name: { ru: 'Испанская партия', en: 'Ruy Lopez' },
    summary: {
      ru: 'Классика мировых первенств: долгосрочное давление на центр и королевский фланг.',
      en: 'World Championship classic: lasting central pressure and kingside initiative.',
    },
    branches: [
      {
        id: 'ruy-morphy',
        eco: 'C78',
        name: { ru: 'Защита Морфи (Основная)', en: 'Morphy Defense (Main Line)' },
        idea: {
          ru: 'Сохраняем слона на b3, рокируемся и готовим c3 + d4.',
          en: 'Preserve the Spanish bishop on b3, castle, and prepare c3 + d4.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7', 'Re1', 'b5', 'Bb3', 'd6', 'c3'],
      },
      {
        id: 'ruy-exchange',
        eco: 'C68',
        name: { ru: 'Разменный вариант (4. Bxc6)', en: 'Exchange Variation (4. Bxc6)' },
        idea: {
          ru: 'Сдваиваем пешки чёрных на линии c ради выгодного пешечного эндшпиля.',
          en: 'Damage Black’s queenside pawn structure for a favorable endgame.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Bxc6', 'dxc6', 'O-O', 'f6', 'd4', 'exd4', 'Nxd4'],
      },
      {
        id: 'ruy-berlin',
        eco: 'C65',
        name: { ru: 'Берлинская защита (3...Nf6)', en: 'Berlin Defense (3...Nf6)' },
        idea: {
          ru: 'Солидная игра через d3 с сохранением фигур и маневренной борьбой.',
          en: 'Solid anti-Berlin d3 setup keeping pieces on the board for a rich middlegame.',
        },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'Nf6', 'd3', 'Bc5', 'c3', 'O-O', 'O-O', 'd6'],
      },
    ],
  },
  {
    id: 'queens-gambit',
    side: 'w',
    ecoRange: 'D06–D37',
    name: { ru: 'Ферзевый гамбит', en: "Queen's Gambit" },
    summary: {
      ru: 'Борьба за полный контроль центра ходом 2. c4 с мощной позиционной базой.',
      en: 'Fight for central dominance with 2. c4 and rich positional play.',
    },
    branches: [
      {
        id: 'qg-declined',
        eco: 'D37',
        name: { ru: 'Отказанный (2...e6)', en: 'Declined (2...e6)' },
        idea: {
          ru: 'Развиваем коней и слона на f4/g5, давя на пункт d5.',
          en: 'Develop knights and bishop to f4/g5 to pressure the d5 point.',
        },
        moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Nf3', 'Be7', 'Bf4', 'O-O', 'e3'],
      },
      {
        id: 'qg-accepted',
        eco: 'D20',
        name: { ru: 'Принятый (2...dxc4)', en: 'Accepted (2...dxc4)' },
        idea: {
          ru: 'Захватываем центр ходом e4 и легко отыгрываем пешку на c4.',
          en: 'Seize the full center with e4 and recapture the c4 pawn with active pieces.',
        },
        moves: ['d4', 'd5', 'c4', 'dxc4', 'e4', 'Nf6', 'e5', 'Nd5', 'Bxc4', 'Nb6', 'Bb3'],
      },
      {
        id: 'qg-slav',
        eco: 'D11',
        name: { ru: 'Славянская защита (2...c6)', en: 'Slav Defense (2...c6)' },
        idea: {
          ru: 'Гармоничное развитие Nf3, Nc3, e3 с контролем поля e4.',
          en: 'Harmonious development with Nf3, Nc3, and e3 controlling e4.',
        },
        moves: ['d4', 'd5', 'c4', 'c6', 'Nf3', 'Nf6', 'Nc3', 'dxc4', 'a4', 'Bf5', 'e3', 'e6', 'Bxc4'],
      },
    ],
  },
  {
    id: 'london',
    side: 'w',
    ecoRange: 'D02',
    name: { ru: 'Лондонская система', en: 'London System' },
    summary: {
      ru: 'Универсальная крепкая схема (Bf4 + e3 + c3) против почти любых ответов чёрных.',
      en: 'Universal solid system (Bf4 + e3 + c3) reliable against almost any Black setup.',
    },
    branches: [
      {
        id: 'london-classic',
        eco: 'D02',
        name: { ru: 'Классическая пирамида', en: 'Classic Pyramid' },
        idea: {
          ru: 'Выводим слона на f4 до e3, строим треугольник c3-d4-e3 и занимаем поле e5.',
          en: 'Develop Bf4 before e3, build the c3-d4-e3 pyramid, and plant a knight on e5.',
        },
        moves: ['d4', 'd5', 'Bf4', 'Nf6', 'e3', 'e6', 'Nd2', 'c5', 'c3', 'Nc6', 'Ngf3', 'Bd6', 'Bg3'],
      },
      {
        id: 'london-jobava',
        eco: 'D00',
        name: { ru: 'Лондон Джобавы (2. Nc3 + Bf4)', en: 'Jobava London (Nc3 + Bf4)' },
        idea: {
          ru: 'Агрессивная угроза Nb5 с давлением на c7 и быстрой атакой.',
          en: 'Aggressive Nb5 threats targeting c7 with fast tactical pressure.',
        },
        moves: ['d4', 'd5', 'Nc3', 'Nf6', 'Bf4', 'e6', 'e3', 'Bd6', 'Bg3', 'O-O', 'Bd3'],
      },
    ],
  },

  // ================= BLACK REPERTOIRE =================
  {
    id: 'sicilian',
    side: 'b',
    ecoRange: 'B20–B90',
    name: { ru: 'Сицилианская защита', en: 'Sicilian Defense' },
    summary: {
      ru: 'Самый острый и боевой ответ на 1. e4: асимметричная борьба на победу чёрными.',
      en: 'The sharpest, most ambitious reply to 1. e4: asymmetrical play for a win.',
    },
    branches: [
      {
        id: 'sicilian-najdorf',
        eco: 'B90',
        name: { ru: 'Вариант Найдорфа (5...a6)', en: 'Najdorf Variation (5...a6)' },
        idea: {
          ru: 'Ходом a6 берём под контроль b5 и готовим мощную контригру ...e5 или ...b5.',
          en: '5...a6 controls b5 and prepares dynamic counterplay with ...e5 or ...b5.',
        },
        moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6', 'Be3', 'e5', 'Nb3', 'Be6'],
      },
      {
        id: 'sicilian-dragon',
        eco: 'B70',
        name: { ru: 'Вариант Дракона (5...g6)', en: 'Dragon Variation (5...g6)' },
        idea: {
          ru: 'Фианкетто слона на g7 создаёт мощную диагональ h8–a1 и атаку по линии c.',
          en: 'Fianchetto the bishop on g7 to dominate the long diagonal and attack on the c-file.',
        },
        moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'g6', 'Be3', 'Bg7', 'f3', 'O-O'],
      },
      {
        id: 'sicilian-alapin',
        eco: 'B22',
        name: { ru: 'Против Алапина (2. c3)', en: 'Vs Alapin (2. c3)' },
        idea: {
          ru: 'Немедленный контрудар 2...Nf6 или 2...d5 сразу разрушает центр белых.',
          en: 'Strike back immediately with 2...Nf6 to challenge White’s e4 pawn.',
        },
        moves: ['e4', 'c5', 'c3', 'Nf6', 'e5', 'Nd5', 'd4', 'cxd4', 'Nf3', 'Nc6', 'cxd4', 'd6'],
      },
    ],
  },
  {
    id: 'caro-kann',
    side: 'b',
    ecoRange: 'B12–B18',
    name: { ru: 'Защита Каро-Канн', en: 'Caro-Kann Defense' },
    summary: {
      ru: 'Железобетонная пешечная структура и свободный белопольный слон против 1. e4.',
      en: 'Rock-solid pawn structure and an active light-squared bishop against 1. e4.',
    },
    branches: [
      {
        id: 'caro-advance',
        eco: 'B12',
        name: { ru: 'Вариант продвижения (3. e5)', en: 'Advance Variation (3. e5)' },
        idea: {
          ru: 'Выводим слона на f5 до ...e6, затем подрываем центр белых ходом ...c5.',
          en: 'Develop Bf5 before ...e6, then undermine White’s center with ...c5.',
        },
        moves: ['e4', 'c6', 'd4', 'd5', 'e5', 'Bf5', 'Nf3', 'e6', 'Be2', 'c5', 'O-O', 'Nc6'],
      },
      {
        id: 'caro-classical',
        eco: 'B18',
        name: { ru: 'Классический вариант (3. Nc3)', en: 'Classical Variation (3. Nc3)' },
        idea: {
          ru: 'Меняем пешки на e4, выводим слона на f5 и строим непробиваемую позицию.',
          en: 'Trade on e4, activate the bishop to f5, and build an unbreakable setup.',
        },
        moves: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Bf5', 'Ng3', 'Bg6', 'h4', 'h6', 'Nf3', 'Nd7'],
      },
    ],
  },
  {
    id: 'french',
    side: 'b',
    ecoRange: 'C00–C11',
    name: { ru: 'Французская защита', en: 'French Defense' },
    summary: {
      ru: 'Надёжный центр и резкий контрудар ...c5 по базе пешечной цепи белых.',
      en: 'Resilient center paired with a sharp ...c5 strike against White’s pawn chain.',
    },
    branches: [
      {
        id: 'french-advance',
        eco: 'C02',
        name: { ru: 'Вариант продвижения (3. e5)', en: 'Advance Variation (3. e5)' },
        idea: {
          ru: 'Наваливаемся на пешку d4 ходами ...c5, ...Nc6 и ...Qb6.',
          en: 'Pile pressure onto White’s d4 base with ...c5, ...Nc6, and ...Qb6.',
        },
        moves: ['e4', 'e6', 'd4', 'd5', 'e5', 'c5', 'c3', 'Nc6', 'Nf3', 'Qb6', 'a3', 'c4'],
      },
      {
        id: 'french-tarrasch',
        eco: 'C05',
        name: { ru: 'Вариант Тарраша (3. Nd2)', en: 'Tarrasch Variation (3. Nd2)' },
        idea: {
          ru: 'Контратакуем центр ходом 3...Nf6 или 3...c5, получая активную фигурную игру.',
          en: 'Challenge the center immediately with 3...Nf6 for active piece play.',
        },
        moves: ['e4', 'e6', 'd4', 'd5', 'Nd2', 'Nf6', 'e5', 'Nfd7', 'Bd3', 'c5', 'c3', 'Nc6'],
      },
    ],
  },
  {
    id: 'kings-indian',
    side: 'b',
    ecoRange: 'E60–E97',
    name: { ru: 'Староиндийская защита', en: "King's Indian Defense" },
    summary: {
      ru: 'Гипермодернизм против 1. d4: отдаём центр, чтобы взорвать его и атаковать короля!',
      en: 'Hypermodern counterattack against 1. d4: yield the center to unleash a kingside storm!',
    },
    branches: [
      {
        id: 'kid-classical',
        eco: 'E97',
        name: { ru: 'Классическая атака (...e5 + ...f5)', en: 'Classical Attack (...e5 + ...f5)' },
        idea: {
          ru: 'После закрытия центра d5 переводим коня и толкаем ...f5 с матовой атакой.',
          en: 'Once White closes the center with d5, reroute the knight and launch ...f5!',
        },
        moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'Nf3', 'O-O', 'Be2', 'e5', 'O-O', 'Nc6', 'd5', 'Ne7'],
      },
      {
        id: 'kid-saemisch',
        eco: 'E81',
        name: { ru: 'Против Земиша (5. f3)', en: 'Vs Sämisch (5. f3)' },
        idea: {
          ru: 'Подрываем центр ходом ...c5 и открываем линии для ферзя и слона g7.',
          en: 'Strike with ...c5 to open lines for the g7 bishop and queenside counterplay.',
        },
        moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'f3', 'O-O', 'Be3', 'e5', 'd5', 'c6'],
      },
    ],
  },
];
