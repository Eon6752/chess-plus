export type Language = 'ru' | 'en';
export type ThemeMode = 'light' | 'dark';
export type BoardThemeId =
  | 'slate'
  | 'tournament'
  | 'walnut'
  | 'stone'
  | 'obsidian-gold'
  | 'cyber-lavender';
export type AvatarId =
  | 'initials'
  | 'piece-knight'
  | 'piece-queen'
  | 'piece-king'
  | 'piece-rook'
  | 'piece-bishop'
  | 'piece-pawn'
  | 'piece-gold-king'
  | 'piece-cyber-queen'
  | 'boss-queen';

export type WorkspaceTab =
  | 'home'
  | 'online'
  | 'play'
  | 'analysis'
  | 'openings'
  | 'learn'
  | 'editor'
  | 'bots'
  | 'modes'
  | 'personalize';

export type PieceColor = 'w' | 'b';
export type PieceRole = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type ColorPreference = 'w' | 'b' | 'random';

export interface BoardPiece {
  color: PieceColor;
  type: PieceRole;
}

export type AnnotationColor = 'green' | 'red' | 'blue' | 'amber' | 'engine';

export interface BoardArrow {
  from: string;
  to: string;
  color: AnnotationColor;
}

export interface HighlightedSquare {
  square: string;
  color: AnnotationColor;
}

export type EditorTool =
  | { kind: 'pointer' }
  | { kind: 'trash' }
  | { kind: 'piece'; piece: BoardPiece };

export type MoveClassification =
  | 'brilliant'
  | 'tricky'
  | 'best'
  | 'excellent'
  | 'good'
  | 'inaccuracy'
  | 'mistake'
  | 'blunder';

export interface LiveEvalResult {
  evalWhiteCp: number;
  mateIn: number | null;
  bestMoveSan: string | null;
  bestMoveFrom: string | null;
  bestMoveTo: string | null;
  topLines: { san: string; from: string; to: string; evalWhiteCp: number }[];
}

export interface AnalyzedMoveRecord {
  ply: number;
  san: string;
  from: string;
  to: string;
  color: PieceColor;
  fenBefore: string;
  fenAfter: string;
  evalAfterWhiteCp: number;
  mateIn: number | null;
  bestMoveSan: string;
  bestMoveFrom: string;
  bestMoveTo: string;
  classification: MoveClassification;
  cpLoss: number;
}

export interface GameReviewSummary {
  signature: string;
  moves: AnalyzedMoveRecord[];
  plyEvals: LiveEvalResult[];
  accuracyWhite: number;
  accuracyBlack: number;
  counts: Record<PieceColor, Record<MoveClassification, number>>;
}

export interface BotProfile {
  id: string;
  elo: number | string;
  chessiksReward?: number;
  styleTag: 'balanced' | 'aggressive' | 'tactical' | 'chaotic' | 'human';
  available: boolean;
  avatarText: string;
  avatarImage?: string;
  accentClass: string;
  name: Record<Language, string>;
  subtitle: Record<Language, string>;
  description: Record<Language, string>;
}

export type GameModeId =
  | 'standard'
  | 'spell-chess'
  | 'fog-of-war'
  | 'crazyhouse'
  | 'king-of-the-hill'
  | 'three-check'
  | 'chess960';

export interface GameModeDefinition {
  id: GameModeId;
  available: boolean;
  badge?: Record<Language, string>;
  iconName: 'crown' | 'eye-off' | 'sparkles' | 'flame' | 'shuffle' | 'layers';
  name: Record<Language, string>;
  description: Record<Language, string>;
  winCondition: Record<Language, string>;
  rules: Record<Language, string[]>;
}

// ================= ONLINE MULTIPLAYER & AUTH TYPES =================

export interface UserProfile {
  id: string;
  username: string;
  elo: number;
  chessiks: number;
  avatar_id: AvatarId;
  is_guest: boolean;
  games_played: number;
  games_won: number;
}

export interface OnlinePresenceUser {
  userId: string;
  username: string;
  elo: number;
  avatarId?: AvatarId;
  isGuest: boolean;
  status: 'available' | 'playing';
  joinedAt: number;
}

export interface SerializedMove {
  from: string;
  to: string;
  promotion?: PieceRole;
  dropPiece?: Exclude<PieceRole, 'k'>;
  san: string;
  captured?: PieceRole;
  flags?: string;
}

export interface OnlineGameRow {
  id: string;
  room_code: string | null;
  mode_id?: GameModeId;
  creator_id: string;
  white_id: string | null;
  black_id: string | null;
  white_name: string | null;
  black_name: string | null;
  start_fen: string;
  current_fen: string;
  moves_json: SerializedMove[];
  turn: PieceColor;
  status: 'waiting' | 'active' | 'finished';
  result_text: string | null;
  win_reason: string | null;
  winner_color: 'w' | 'b' | 'draw' | null;
  created_at: string;
  updated_at: string;
}

export interface ChallengeRow {
  id: string;
  mode_id?: GameModeId;
  from_user_id: string;
  from_username: string;
  from_elo: number;
  to_user_id: string;
  to_username: string;
  challenger_color: ColorPreference;
  start_fen: string;
  is_custom_fen: boolean;
  status: 'pending' | 'accepted' | 'declined' | 'cancelled';
  game_id: string | null;
  created_at: string;
}
