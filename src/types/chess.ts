export type Language = 'ru' | 'en';
export type ThemeMode = 'light' | 'dark';
export type BoardThemeId = 'slate' | 'tournament' | 'walnut' | 'stone';
export type WorkspaceTab = 'home' | 'play' | 'analysis' | 'editor' | 'bots' | 'modes';

export type PieceColor = 'w' | 'b';
export type PieceRole = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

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
  /** Key identifying the exact game state that was analyzed */
  signature: string;
  moves: AnalyzedMoveRecord[];
  /** Precomputed position evaluations for every ply 0..N so stepping is 0ms O(1) */
  plyEvals: LiveEvalResult[];
  accuracyWhite: number;
  accuracyBlack: number;
  counts: Record<PieceColor, Record<MoveClassification, number>>;
}

export interface BotProfile {
  id: string;
  elo: number | string;
  styleTag: 'balanced' | 'aggressive' | 'tactical' | 'chaotic' | 'human';
  available: boolean;
  avatarText: string;
  accentClass: string;
  name: Record<Language, string>;
  subtitle: Record<Language, string>;
  description: Record<Language, string>;
}

export interface GameModeDefinition {
  id: string;
  available: boolean;
  badge?: Record<Language, string>;
  iconName: 'crown' | 'sparkles' | 'flame' | 'shuffle' | 'shield' | 'layers';
  name: Record<Language, string>;
  description: Record<Language, string>;
}
