import React, { useRef, useState, useEffect, useCallback } from 'react';
import { BarChart3, CloudFog, Crosshair, Crown, RotateCcw, Shield, Snowflake, Sparkles, X } from 'lucide-react';
import { BOARD_THEMES } from '../constants/boardThemes';
import {
  AnnotationColor,
  BoardArrow,
  BoardPiece,
  BoardThemeId,
  EditorTool,
  HighlightedSquare,
  MoveClassification,
  PieceColor,
  PieceRole,
} from '../types/chess';
import { CLASSIFICATION_META } from '../utils/analysisEngine';
import { FILES, RANKS } from '../utils/fenEditor';
import { HILL_SQUARES } from '../utils/variantEngine';
import { BoardVfxEvent, BoardVfxOverlay } from './BoardVfxOverlay';
import { PieceSvg } from './ChessPieces';

interface ChessBoardProps {
  pieces: Record<string, BoardPiece>;
  orientation: PieceColor;
  boardTheme: BoardThemeId;
  isEditorMode: boolean;
  editorTool: EditorTool;
  legalTargetsByFrom: Record<string, { to: string; isCapture: boolean; isPromotion: boolean }[]>;
  lastMove: { from: string; to: string; key: number } | null;
  moveBadge?: { square: string; classification: MoveClassification } | null;
  postGameModal?: {
    title: string;
    subtitle: string;
    reviewLabel: string;
    rematchLabel: string;
    onRunReview: () => void;
    onRematch: () => void;
    onDismiss: () => void;
  } | null;
  kingInCheckSquare: string | null;
  visibleSquares?: Set<string> | null;
  showHillZones?: boolean;
  canPremove?: boolean;
  premoveColor?: PieceColor;
  queuedPremove?: { from: string; to: string } | null;
  onSetPremove?: (premove: { from: string; to: string } | null) => void;
  dropTargets?: string[];
  onDropPieceOnSquare?: (square: string) => void;
  disabled?: boolean;
  promotionTitle: string;
  arrows: BoardArrow[];
  highlights: HighlightedSquare[];
  onArrowsChange: (arrows: BoardArrow[]) => void;
  onHighlightsChange: (highlights: HighlightedSquare[]) => void;
  onPlayMove: (from: string, to: string, promotion?: PieceRole) => boolean;
  onEditorSquareAction: (square: string, action: { type: 'applyTool' } | { type: 'movePiece'; from: string }) => void;
  onEditorRemovePiece: (square: string) => void;
  vfxEvent?: BoardVfxEvent | null;
  language?: 'ru' | 'en';
  spellFrozenSquares?: string[];
  spellShieldedSquares?: string[];
  spellDisguisedColors?: PieceColor[];
  spellDecoyKingSquares?: string[];
  spellViewerColor?: PieceColor | null;
  spellVerifiedNotKing?: string[];
  spellTargetSquares?: string[];
  spellTeleportSelected?: string | null;
  spellKingPockets?: { color: PieceColor; anchorSquare: string }[];
  spellPendingBombs?: { square: string; turnsLeft: number }[];
  spellHordeSquares?: string[];
  onCastSpellOnSquare?: (square: string) => void;
}

const ANNOTATION_HEX: Record<AnnotationColor, { arrow: string; square: string }> = {
  green: { arrow: 'rgba(22, 163, 74, 0.82)', square: 'rgba(34, 197, 94, 0.42)' },
  red: { arrow: 'rgba(225, 29, 72, 0.84)', square: 'rgba(244, 63, 94, 0.44)' },
  blue: { arrow: 'rgba(37, 99, 235, 0.84)', square: 'rgba(59, 130, 246, 0.42)' },
  amber: { arrow: 'rgba(217, 119, 6, 0.86)', square: 'rgba(245, 158, 11, 0.45)' },
  engine: { arrow: 'rgba(16, 185, 129, 0.86)', square: 'rgba(16, 185, 129, 0.35)' },
};

function getAnnotationColor(e: { shiftKey: boolean; altKey: boolean; ctrlKey: boolean; metaKey: boolean }): AnnotationColor {
  if (e.shiftKey) return 'red';
  if (e.altKey) return 'blue';
  if (e.ctrlKey || e.metaKey) return 'amber';
  return 'green';
}

function squareToGrid(square: string, orientation: PieceColor): { col: number; row: number } {
  const fileIdx = FILES.indexOf(square[0] as (typeof FILES)[number]);
  const rankIdx = RANKS.indexOf(square[1] as (typeof RANKS)[number]);
  if (orientation === 'w') {
    return { col: fileIdx, row: rankIdx };
  }
  return { col: 7 - fileIdx, row: 7 - rankIdx };
}

export const ChessBoard: React.FC<ChessBoardProps> = ({
  pieces,
  orientation,
  boardTheme,
  isEditorMode,
  editorTool,
  legalTargetsByFrom,
  lastMove,
  moveBadge = null,
  postGameModal = null,
  kingInCheckSquare,
  visibleSquares = null,
  showHillZones = false,
  canPremove = false,
  premoveColor,
  queuedPremove = null,
  onSetPremove,
  dropTargets = [],
  onDropPieceOnSquare,
  disabled = false,
  promotionTitle,
  arrows,
  highlights,
  onArrowsChange,
  onHighlightsChange,
  onPlayMove,
  onEditorSquareAction,
  onEditorRemovePiece,
  vfxEvent = null,
  language = 'ru',
  spellFrozenSquares = [],
  spellShieldedSquares = [],
  spellDisguisedColors = [],
  spellDecoyKingSquares = [],
  spellViewerColor = null,
  spellVerifiedNotKing = [],
  spellTargetSquares = [],
  spellTeleportSelected = null,
  spellKingPockets = [],
  spellPendingBombs = [],
  spellHordeSquares = [],
  onCastSpellOnSquare,
}) => {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const palette = BOARD_THEMES[boardTheme];

  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: string;
    to: string;
    color: PieceColor;
  } | null>(null);

  const [dragState, setDragState] = useState<{
    from: string;
    piece: BoardPiece;
    x: number;
    y: number;
    isTouch: boolean;
    hoverSquare: string | null;
    hasMoved: boolean;
  } | null>(null);

  const [rightDrag, setRightDrag] = useState<{
    from: string;
    current: string;
    color: AnnotationColor;
  } | null>(null);

  const [isEditorPainting, setIsEditorPainting] = useState(false);

  useEffect(() => {
    setSelectedSquare(null);
    setPendingPromotion(null);
  }, [isEditorMode]);

  const getSquareFromClientCoords = useCallback(
    (clientX: number, clientY: number): string | null => {
      const el = boardRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        return null;
      }
      const relX = (clientX - rect.left) / rect.width;
      const relY = (clientY - rect.top) / rect.height;
      const col = Math.min(7, Math.max(0, Math.floor(relX * 8)));
      const row = Math.min(7, Math.max(0, Math.floor(relY * 8)));

      const file = orientation === 'w' ? FILES[col] : FILES[7 - col];
      const rank = orientation === 'w' ? RANKS[row] : RANKS[7 - row];
      return `${file}${rank}`;
    },
    [orientation]
  );

  const attemptMove = useCallback(
    (from: string, to: string) => {
      const targets = legalTargetsByFrom[from] || [];
      const matching = targets.find((t) => t.to === to);
      if (!matching) return false;

      if (matching.isPromotion) {
        const movingPiece = pieces[from];
        if (movingPiece) {
          setPendingPromotion({ from, to, color: movingPiece.color });
          setSelectedSquare(null);
          return true;
        }
      }

      const ok = onPlayMove(from, to);
      if (ok) {
        setSelectedSquare(null);
        onArrowsChange([]);
        onHighlightsChange([]);
      }
      return ok;
    },
    [legalTargetsByFrom, pieces, onPlayMove, onArrowsChange, onHighlightsChange]
  );

  useEffect(() => {
    if (!dragState && !rightDrag && !isEditorPainting) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (dragState) {
        const hovered = getSquareFromClientCoords(e.clientX, e.clientY);
        setDragState((prev) =>
          prev
            ? {
                ...prev,
                x: e.clientX,
                y: e.clientY,
                hoverSquare: hovered,
                hasMoved:
                  prev.hasMoved ||
                  Math.hypot(e.clientX - prev.x, e.clientY - prev.y) > 4,
              }
            : null
        );
      } else if (rightDrag) {
        const sq = getSquareFromClientCoords(e.clientX, e.clientY);
        if (sq && sq !== rightDrag.current) {
          setRightDrag((prev) => (prev ? { ...prev, current: sq } : null));
        }
      } else if (isEditorPainting && isEditorMode && editorTool.kind === 'trash') {
        const sq = getSquareFromClientCoords(e.clientX, e.clientY);
        if (sq && pieces[sq]) {
          onEditorRemovePiece(sq);
        }
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (dragState) {
        const targetSq = getSquareFromClientCoords(e.clientX, e.clientY);

        if (isEditorMode) {
          if (!targetSq) {
            onEditorRemovePiece(dragState.from);
          } else if (targetSq !== dragState.from) {
            onEditorSquareAction(targetSq, { type: 'movePiece', from: dragState.from });
          }
        } else if (targetSq && targetSq !== dragState.from) {
          if (canPremove && premoveColor && onSetPremove && dragState.piece.color === premoveColor) {
            onSetPremove({ from: dragState.from, to: targetSq });
            setSelectedSquare(null);
          } else {
            attemptMove(dragState.from, targetSq);
          }
        }

        setDragState(null);
      }

      if (rightDrag) {
        const targetSq = getSquareFromClientCoords(e.clientX, e.clientY) || rightDrag.current;
        if (targetSq === rightDrag.from) {
          const existingIdx = highlights.findIndex((h) => h.square === targetSq);
          if (existingIdx >= 0 && highlights[existingIdx].color === rightDrag.color) {
            onHighlightsChange(highlights.filter((_, i) => i !== existingIdx));
          } else {
            const filtered = highlights.filter((h) => h.square !== targetSq);
            onHighlightsChange([...filtered, { square: targetSq, color: rightDrag.color }]);
          }
        } else {
          const existingIdx = arrows.findIndex(
            (a) => a.from === rightDrag.from && a.to === targetSq
          );
          if (existingIdx >= 0 && arrows[existingIdx].color === rightDrag.color) {
            onArrowsChange(arrows.filter((_, i) => i !== existingIdx));
          } else {
            const filtered = arrows.filter(
              (a) => !(a.from === rightDrag.from && a.to === targetSq)
            );
            onArrowsChange([
              ...filtered,
              { from: rightDrag.from, to: targetSq, color: rightDrag.color },
            ]);
          }
        }
        setRightDrag(null);
      }

      if (isEditorPainting) {
        setIsEditorPainting(false);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [
    dragState,
    rightDrag,
    isEditorPainting,
    isEditorMode,
    editorTool,
    pieces,
    arrows,
    highlights,
    attemptMove,
    canPremove,
    premoveColor,
    onSetPremove,
    getSquareFromClientCoords,
    onArrowsChange,
    onHighlightsChange,
    onEditorRemovePiece,
    onEditorSquareAction,
  ]);

  const handleSquarePointerDown = (e: React.PointerEvent, square: string) => {
    if (e.button === 2) {
      e.preventDefault();
      if (queuedPremove && onSetPremove) {
        onSetPremove(null);
        setSelectedSquare(null);
        return;
      }
      setRightDrag({
        from: square,
        current: square,
        color: getAnnotationColor(e),
      });
      return;
    }

    if (e.button !== 0) return;

    if (pendingPromotion) {
      setPendingPromotion(null);
      return;
    }

    if (
      !isEditorMode &&
      onCastSpellOnSquare &&
      spellTargetSquares.length > 0 &&
      spellTargetSquares.includes(square)
    ) {
      onCastSpellOnSquare(square);
      setSelectedSquare(null);
      return;
    }

    if (isEditorMode) {
      if (arrows.length > 0) onArrowsChange([]);
      if (highlights.length > 0) onHighlightsChange([]);

      if (editorTool.kind === 'pointer') {
        const p = pieces[square];
        if (p) {
          setDragState({
            from: square,
            piece: p,
            x: e.clientX,
            y: e.clientY,
            isTouch: e.pointerType === 'touch',
            hoverSquare: square,
            hasMoved: false,
          });
        }
      } else if (editorTool.kind === 'trash') {
        setIsEditorPainting(true);
        onEditorRemovePiece(square);
      } else {
        onEditorSquareAction(square, { type: 'applyTool' });
      }
      return;
    }

    if (disabled) return;

    // Crazyhouse: dropping a selected pocket piece onto a highlighted legal square
    if (dropTargets.length > 0 && onDropPieceOnSquare) {
      if (dropTargets.includes(square)) {
        onDropPieceOnSquare(square);
        setSelectedSquare(null);
        return;
      }
    }

    // Premove mode (when waiting for opponent/bot turn)
    if (canPremove && premoveColor && onSetPremove) {
      const pieceOnSq = pieces[square];
      if (selectedSquare && selectedSquare !== square) {
        if (pieceOnSq && pieceOnSq.color === premoveColor) {
          setSelectedSquare(square);
          setDragState({
            from: square,
            piece: pieceOnSq,
            x: e.clientX,
            y: e.clientY,
            isTouch: e.pointerType === 'touch',
            hoverSquare: square,
            hasMoved: false,
          });
          return;
        }
        onSetPremove({ from: selectedSquare, to: square });
        setSelectedSquare(null);
        return;
      }

      if (pieceOnSq && pieceOnSq.color === premoveColor) {
        if (selectedSquare === square) {
          setSelectedSquare(null);
        } else {
          setSelectedSquare(square);
        }
        setDragState({
          from: square,
          piece: pieceOnSq,
          x: e.clientX,
          y: e.clientY,
          isTouch: e.pointerType === 'touch',
          hoverSquare: square,
          hasMoved: false,
        });
        return;
      }

      setSelectedSquare(null);
      if (queuedPremove) onSetPremove(null);
      return;
    }

    if (selectedSquare && selectedSquare !== square) {
      const moved = attemptMove(selectedSquare, square);
      if (moved) return;
    }

    const pieceOnSq = pieces[square];
    const hasLegalFromHere = Boolean(legalTargetsByFrom[square]?.length);

    if (!pieceOnSq || !hasLegalFromHere) {
      setSelectedSquare(null);
      if (arrows.length > 0) onArrowsChange([]);
      if (highlights.length > 0) onHighlightsChange([]);
      return;
    }

    if (selectedSquare === square) {
      setSelectedSquare(null);
    } else {
      setSelectedSquare(square);
    }

    setDragState({
      from: square,
      piece: pieceOnSq,
      x: e.clientX,
      y: e.clientY,
      isTouch: e.pointerType === 'touch',
      hoverSquare: square,
      hasMoved: false,
    });
  };

  const displayFiles = orientation === 'w' ? FILES : [...FILES].reverse();
  const displayRanks = orientation === 'w' ? RANKS : [...RANKS].reverse();

  const selectedTargets = selectedSquare ? legalTargetsByFrom[selectedSquare] || [] : [];
  const targetMap = new Map(selectedTargets.map((t) => [t.to, t]));
  const highlightMap = new Map(highlights.map((h) => [h.square, h.color]));

  const allArrowsToRender: BoardArrow[] =
    rightDrag && rightDrag.from !== rightDrag.current
      ? [
          ...arrows.filter(
            (a) => !(a.from === rightDrag.from && a.to === rightDrag.current)
          ),
          { from: rightDrag.from, to: rightDrag.current, color: rightDrag.color },
        ]
      : arrows;

  const getSlideStyle = (square: string): React.CSSProperties | undefined => {
    if (!lastMove || lastMove.to !== square || dragState?.from === square) return undefined;
    const fromGrid = squareToGrid(lastMove.from, orientation);
    const toGrid = squareToGrid(lastMove.to, orientation);
    const dx = (fromGrid.col - toGrid.col) * 100;
    const dy = (fromGrid.row - toGrid.row) * 100;
    return {
      ['--slide-from-x' as string]: `${dx}%`,
      ['--slide-from-y' as string]: `${dy}%`,
    };
  };

  const boardShakeClass =
    vfxEvent?.kind === 'checkmate'
      ? 'vfx-board-mate-shake'
      : vfxEvent?.kind === 'queen-capture' ||
        vfxEvent?.kind === 'capture' ||
        vfxEvent?.kind === 'check'
      ? 'vfx-board-hit'
      : '';

  return (
    <div
      ref={boardRef}
      onContextMenu={(e) => e.preventDefault()}
      className={`relative w-full aspect-square select-none touch-none rounded-none sm:rounded-xl overflow-hidden shadow-xl shadow-zinc-900/10 dark:shadow-black/50 ${palette.borderClass} ${boardShakeClass}`}
    >
      {/* Chess Edit VFX Overlay (Shockwaves, Sparks, Kinetic Slams) */}
      <BoardVfxOverlay
        event={vfxEvent}
        orientation={orientation}
        language={language}
      />
      {/* 8x8 Squares Grid */}
      <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
        {displayRanks.map((rank, rowIdx) =>
          displayFiles.map((file, colIdx) => {
            const square = `${file}${rank}`;
            const isLight = (rowIdx + colIdx) % 2 === 0;
            const piece = pieces[square];
            const isFogged = Boolean(
              !isEditorMode && visibleSquares && !visibleSquares.has(square)
            );
            const isHillZone = Boolean(
              !isEditorMode && showHillZones && HILL_SQUARES.has(square)
            );
            const visiblePiece = isFogged ? undefined : piece;
            const isSelected = !isEditorMode && !isFogged && selectedSquare === square;
            const isLastMove =
              !isEditorMode &&
              !isFogged &&
              lastMove &&
              (lastMove.from === square || lastMove.to === square);
            const isCheckSq = !isEditorMode && !isFogged && kingInCheckSquare === square;
            const targetInfo = !isEditorMode ? targetMap.get(square) : undefined;
            const annotationColor = highlightMap.get(square);
            const isDraggingOrigin = Boolean(
              dragState && dragState.from === square && dragState.hasMoved
            );

            const shouldAnimate =
              !isEditorMode &&
              !isFogged &&
              lastMove &&
              lastMove.to === square &&
              !isDraggingOrigin &&
              (!visibleSquares || visibleSquares.has(lastMove.from));

            const badgeForSquare =
              !isEditorMode && moveBadge && moveBadge.square === square
                ? CLASSIFICATION_META[moveBadge.classification]
                : null;

            const isTouchDropHover = Boolean(
              dragState &&
                dragState.isTouch &&
                dragState.hasMoved &&
                dragState.hoverSquare === square
            );
            const isPremoveFrom = queuedPremove?.from === square;
            const isPremoveTo = queuedPremove?.to === square;
            const isDropTarget = !isEditorMode && dropTargets.includes(square);
            const isSpellTarget = !isEditorMode && spellTargetSquares.includes(square);
            const isSpellFrozen = !isEditorMode && spellFrozenSquares.includes(square);
            const isSpellShielded = !isEditorMode && spellShieldedSquares.includes(square);
            const isSpellVerifiedNotKing = !isEditorMode && spellVerifiedNotKing.includes(square);
            const isTeleportPicked = !isEditorMode && spellTeleportSelected === square;
            const pocketHere = !isEditorMode
              ? spellKingPockets.find((kp) => kp.anchorSquare === square) || null
              : null;
            const bombHere = !isEditorMode
              ? spellPendingBombs.find((b) => b.square === square) || null
              : null;
            const isHordeKnight = !isEditorMode && spellHordeSquares.includes(square);
            const isDisguisedKing = Boolean(
              visiblePiece &&
                visiblePiece.type === 'k' &&
                spellDisguisedColors.includes(visiblePiece.color)
            );
            const isDecoyKingPawn = Boolean(
              visiblePiece &&
                visiblePiece.type === 'p' &&
                spellDecoyKingSquares.includes(square)
            );
            const renderedPiece: BoardPiece | undefined =
              visiblePiece && isDisguisedKing
                ? { color: visiblePiece.color, type: 'p' }
                : visiblePiece && isDecoyKingPawn
                ? { color: visiblePiece.color, type: 'k' }
                : visiblePiece;

            return (
              <div
                key={square}
                onPointerDown={(e) => handleSquarePointerDown(e, square)}
                style={{
                  backgroundColor: isLight ? palette.lightSquare : palette.darkSquare,
                }}
                className={`relative flex items-center justify-center ${
                  isEditorMode
                    ? editorTool.kind === 'trash'
                      ? 'cursor-crosshair'
                      : 'cursor-pointer'
                    : isDropTarget || isSpellTarget
                    ? 'cursor-pointer'
                    : visiblePiece &&
                      (legalTargetsByFrom[square]?.length ||
                        (canPremove && visiblePiece.color === premoveColor))
                    ? 'cursor-grab active:cursor-grabbing'
                    : targetInfo
                    ? 'cursor-pointer'
                    : 'cursor-default'
                }`}
              >
                {isTouchDropHover && (
                  <div className="absolute inset-0 z-20 ring-inset ring-4 ring-white/80 bg-white/20 pointer-events-none" />
                )}
                {(isPremoveFrom || isPremoveTo) && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      backgroundColor: isPremoveTo
                        ? 'rgba(225, 29, 72, 0.52)'
                        : 'rgba(244, 63, 94, 0.36)',
                    }}
                  />
                )}
                {isDropTarget && (
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-10">
                    <div className="w-[34%] h-[34%] rounded-full bg-emerald-500/75 ring-2 ring-white/70 shadow-sm" />
                  </div>
                )}
                {isSpellTarget && (
                  <div className="absolute inset-0 pointer-events-none z-20 ring-inset ring-2 ring-[#5B4FE0] dark:ring-[#CBB7FF] bg-[#5B4FE0]/20 dark:bg-[#CBB7FF]/20 flex items-center justify-center">
                    {!visiblePiece && (
                      <Sparkles className="w-4 h-4 text-[#5B4FE0] dark:text-[#CBB7FF] animate-pulse" />
                    )}
                  </div>
                )}
                {isTeleportPicked && (
                  <div className="absolute inset-0 pointer-events-none z-20 ring-inset ring-3 ring-violet-400 bg-violet-500/25" />
                )}
                {isSpellFrozen && (
                  <div className="absolute inset-0 pointer-events-none z-20 ring-inset ring-2 ring-cyan-300/80 bg-cyan-400/22">
                    <Snowflake className="absolute top-0.5 right-0.5 w-3.5 h-3.5 text-cyan-200 drop-shadow" />
                  </div>
                )}
                {isSpellShielded && (
                  <div className="absolute inset-0 pointer-events-none z-20 ring-inset ring-2 ring-amber-400/90 bg-amber-400/18">
                    <Shield className="absolute top-0.5 right-0.5 w-3.5 h-3.5 text-amber-300 drop-shadow" />
                  </div>
                )}
                {isSpellVerifiedNotKing && (
                  <span
                    title={language === 'ru' ? 'Проверено: обычная пешка' : 'Verified: normal pawn'}
                    className="absolute top-0.5 right-0.5 z-25 px-1 rounded-full bg-sky-600/90 text-white text-[8px] font-mono font-bold pointer-events-none"
                  >
                    ✓
                  </span>
                )}
                {pocketHere && (
                  <div
                    title={language === 'ru' ? 'Король в запасной клетке (+1 поле)' : 'King hiding in Extra Edge Square'}
                    className="absolute bottom-0.5 left-0.5 z-30 flex items-center gap-0.5 px-1 py-0.5 rounded-lg bg-emerald-500/95 text-white text-[9px] font-bold shadow-lg ring-2 ring-white/80 pointer-events-none"
                  >
                    <Crown className="w-2.5 h-2.5" />
                    <span>+1</span>
                  </div>
                )}
                {bombHere && (
                  <div
                    title={
                      language === 'ru'
                        ? `Бомбардировка: взрыв через ${bombHere.turnsLeft} ход.`
                        : `Bombardment: explodes in ${bombHere.turnsLeft} turn(s)`
                    }
                    className="absolute inset-0 pointer-events-none z-25 ring-inset ring-2 ring-orange-500 bg-orange-500/25 flex items-start justify-end p-0.5"
                  >
                    <span className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-rose-600 text-white font-mono text-[9px] font-extrabold shadow animate-pulse">
                      <Crosshair className="w-2.5 h-2.5" />
                      {bombHere.turnsLeft}
                    </span>
                  </div>
                )}
                {isHordeKnight && (
                  <div className="absolute inset-0 pointer-events-none z-15 ring-inset ring-2 ring-yellow-400/75 bg-yellow-400/15" />
                )}
                {isLastMove && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      backgroundColor: isLight
                        ? palette.lastMoveLight
                        : palette.lastMoveDark,
                    }}
                  />
                )}

                {isSelected && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{ backgroundColor: palette.selectedSquare }}
                  />
                )}

                {annotationColor && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      backgroundColor: ANNOTATION_HEX[annotationColor].square,
                    }}
                  />
                )}

                {/* King of the Hill central zone marker */}
                {isHillZone && !isFogged && (
                  <div className="absolute inset-0 pointer-events-none ring-inset ring-2 ring-amber-500/55 bg-amber-400/15 flex items-center justify-center">
                    {!visiblePiece && (
                      <Crown className="w-3.5 h-3.5 text-amber-700/35 dark:text-amber-300/35" />
                    )}
                  </div>
                )}

                {isCheckSq && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(239,68,68,0.85) 0%, rgba(220,38,38,0.45) 55%, transparent 78%)',
                    }}
                  />
                )}

                {/* Fog of War Dark Atmospheric Cloud Overlay */}
                {isFogged && (
                  <div
                    className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center transition-opacity duration-200"
                    style={{
                      background: isLight
                        ? 'linear-gradient(135deg, rgba(24,24,27,0.74) 0%, rgba(39,39,42,0.82) 100%)'
                        : 'linear-gradient(135deg, rgba(9,9,11,0.80) 0%, rgba(24,24,27,0.88) 100%)',
                    }}
                  >
                    <CloudFog className="w-4 h-4 text-zinc-400/20" />
                  </div>
                )}

                {colIdx === 0 && (
                  <span
                    style={{
                      color: isFogged
                        ? 'rgba(161, 161, 170, 0.55)'
                        : isLight
                        ? palette.coordOnLight
                        : palette.coordOnDark,
                    }}
                    className="absolute top-1 left-1.5 z-20 text-[10px] sm:text-[11px] font-semibold leading-none pointer-events-none opacity-85"
                  >
                    {rank}
                  </span>
                )}

                {rowIdx === 7 && (
                  <span
                    style={{
                      color: isFogged
                        ? 'rgba(161, 161, 170, 0.55)'
                        : isLight
                        ? palette.coordOnLight
                        : palette.coordOnDark,
                    }}
                    className="absolute bottom-1 right-1.5 z-20 text-[10px] sm:text-[11px] font-semibold leading-none pointer-events-none opacity-85"
                  >
                    {file}
                  </span>
                )}

                {renderedPiece && (
                  <div
                    key={shouldAnimate ? `${square}-${lastMove?.key}` : square}
                    style={shouldAnimate ? getSlideStyle(square) : undefined}
                    className={`relative w-[84%] h-[84%] pointer-events-none drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.22)] ${
                      isDraggingOrigin ? 'opacity-25 scale-95' : ''
                    } ${shouldAnimate ? 'animate-piece-move' : ''}`}
                  >
                    <PieceSvg piece={renderedPiece} />
                    {isDisguisedKing && spellViewerColor === visiblePiece?.color && (
                      <span className="absolute -top-0.5 -left-0.5 w-4 h-4 rounded-full bg-amber-400 text-black flex items-center justify-center shadow ring-1 ring-black/40">
                        <Crown className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </div>
                )}

                {/* Chess.com-style On-Board Move Classification Badge (!!, !?, ★, ?!, ?, ??) */}
                {badgeForSquare && (
                  <div
                    style={{ backgroundColor: badgeForSquare.boardBadgeBg }}
                    className="absolute top-0.5 right-0.5 z-30 w-5 h-5 sm:w-5 sm:h-5 rounded-full text-white font-mono font-extrabold text-[10px] leading-none flex items-center justify-center shadow-md ring-2 ring-white dark:ring-zinc-900 pointer-events-none"
                  >
                    {badgeForSquare.symbol}
                  </div>
                )}

                {targetInfo && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                    {targetInfo.isCapture || visiblePiece ? (
                      <div className="w-[84%] h-[84%] rounded-full border-[5px] border-black/25 dark:border-black/35" />
                    ) : (
                      <div className="w-[28%] h-[28%] rounded-full bg-black/25 dark:bg-black/32" />
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* SVG Layer for Right-Click & Engine Arrows */}
      {allArrowsToRender.length > 0 && (
        <svg
          viewBox="0 0 800 800"
          className="absolute inset-0 w-full h-full pointer-events-none z-20"
        >
          <defs>
            {(['green', 'red', 'blue', 'amber', 'engine'] as AnnotationColor[]).map((c) => (
              <marker
                key={c}
                id={`arrowhead-${c}`}
                markerWidth="4.2"
                markerHeight="4.2"
                refX="2.5"
                refY="2.1"
                orient="auto"
              >
                <polygon
                  points="0 0, 4.2 2.1, 0 4.2"
                  fill={ANNOTATION_HEX[c].arrow}
                />
              </marker>
            ))}
          </defs>
          {allArrowsToRender.map((arrow) => {
            const fromG = squareToGrid(arrow.from, orientation);
            const toG = squareToGrid(arrow.to, orientation);
            const x1 = fromG.col * 100 + 50;
            const y1 = fromG.row * 100 + 50;
            const x2 = toG.col * 100 + 50;
            const y2 = toG.row * 100 + 50;

            const dx = x2 - x1;
            const dy = y2 - y1;
            const absDx = Math.abs(dx);
            const absDy = Math.abs(dy);
            const isKnightJump =
              (absDx === 100 && absDy === 200) || (absDx === 200 && absDy === 100);

            if (isKnightJump) {
              const midX = absDx === 200 ? x2 : x1;
              const midY = absDx === 200 ? y1 : y2;
              const endDx = x2 - midX;
              const endDy = y2 - midY;
              const endLen = Math.hypot(endDx, endDy) || 1;
              const shorten = 26;
              const finalX = x2 - (endDx / endLen) * shorten;
              const finalY = y2 - (endDy / endLen) * shorten;

              return (
                <polyline
                  key={`${arrow.from}-${arrow.to}-${arrow.color}`}
                  points={`${x1},${y1} ${midX},${midY} ${finalX},${finalY}`}
                  fill="none"
                  stroke={ANNOTATION_HEX[arrow.color].arrow}
                  strokeWidth="17"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  markerEnd={`url(#arrowhead-${arrow.color})`}
                />
              );
            }

            const len = Math.hypot(dx, dy) || 1;
            const startOffset = 18;
            const endOffset = 27;
            const sx = x1 + (dx / len) * startOffset;
            const sy = y1 + (dy / len) * startOffset;
            const ex = x2 - (dx / len) * endOffset;
            const ey = y2 - (dy / len) * endOffset;

            return (
              <line
                key={`${arrow.from}-${arrow.to}-${arrow.color}`}
                x1={sx}
                y1={sy}
                x2={ex}
                y2={ey}
                stroke={ANNOTATION_HEX[arrow.color].arrow}
                strokeWidth="17"
                strokeLinecap="round"
                markerEnd={`url(#arrowhead-${arrow.color})`}
              />
            );
          })}
        </svg>
      )}

      {/* Floating Dragged Piece (offset above finger on touch screens!) */}
      {dragState && dragState.hasMoved && boardRef.current && (
        <div
          style={{
            position: 'fixed',
            left: dragState.x,
            top: dragState.y,
            width: boardRef.current.getBoundingClientRect().width / 8,
            height: boardRef.current.getBoundingClientRect().height / 8,
            transform: dragState.isTouch
              ? 'translate(-50%, -92%) scale(1.28)'
              : 'translate(-50%, -50%) scale(1.08)',
          }}
          className="pointer-events-none z-50 drop-shadow-xl"
        >
          <PieceSvg piece={dragState.piece} />
        </div>
      )}

      {/* Post-Game Summary Modal Overlay (Chess.com style!) */}
      {postGameModal && !pendingPromotion && (
        <div className="absolute inset-0 z-40 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-2xl max-w-xs w-full text-center space-y-4">
            <button
              type="button"
              onClick={postGameModal.onDismiss}
              className="absolute top-3 right-3 p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1 pt-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                {postGameModal.title}
              </div>
              <div className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                {postGameModal.subtitle}
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={postGameModal.onRunReview}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition"
              >
                <BarChart3 className="w-4 h-4" />
                <span>{postGameModal.reviewLabel}</span>
              </button>

              <button
                type="button"
                onClick={postGameModal.onRematch}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs font-medium border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{postGameModal.rematchLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pawn Promotion Overlay */}
      {pendingPromotion && (
        <div className="absolute inset-0 z-40 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-2xl max-w-xs w-full">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 text-center mb-3">
              {promotionTitle}
            </p>
            <div className="grid grid-cols-4 gap-2">
              {(['q', 'r', 'b', 'n'] as PieceRole[]).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => {
                    const { from, to } = pendingPromotion;
                    setPendingPromotion(null);
                    const ok = onPlayMove(from, to, role);
                    if (ok) {
                      onArrowsChange([]);
                      onHighlightsChange([]);
                    }
                  }}
                  className="aspect-square rounded-xl p-2 bg-zinc-100 hover:bg-indigo-500/15 dark:bg-zinc-800 dark:hover:bg-indigo-500/20 border border-transparent hover:border-indigo-500/40 transition flex items-center justify-center"
                >
                  <PieceSvg piece={{ color: pendingPromotion.color, type: role }} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
