import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type RgbTuple,
} from '../../../../shared/viz/canvasTokens';
import { WINDOW_ROWS, type TrapFloorFrame } from '../index';

const CANVAS_W = 640;
const CANVAS_H = 360;
const PAD_Y = 12;
const PAD_RIGHT = 12;
const LABEL_W = 48;

interface FloorPalette {
  readonly bg: string;
  readonly surface: string;
  readonly border: string;
  readonly text: string;
  readonly muted: string;
  readonly accent: string;
  readonly safe: string;
  readonly trap: string;
  readonly activeSafe: string;
  readonly activeTrap: string;
}

function rgbCss(rgb: RgbTuple): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function buildPalette(canvas: HTMLCanvasElement): FloorPalette {
  const t = resolveCanvasTheme(canvas);
  const surfaceRgb = parseCssRgb(t.surface, [255, 255, 255]);
  const okRgb = parseCssRgb(t.ok, [26, 127, 55]);
  const errRgb = parseCssRgb(t.err, [207, 34, 46]);
  return {
    bg: t.bg,
    surface: t.surface,
    border: t.border,
    text: t.text,
    muted: t.muted,
    accent: t.accent,
    safe: rgbCss(mixRgb(surfaceRgb, okRgb, 0.14)),
    trap: rgbCss(mixRgb(surfaceRgb, errRgb, 0.78)),
    activeSafe: rgbCss(mixRgb(surfaceRgb, okRgb, 0.28)),
    activeTrap: t.err,
  };
}

function drawRowTiles(
  ctx: CanvasRenderingContext2D,
  row: string,
  y: number,
  cellW: number,
  cellH: number,
  isActive: boolean,
  pal: FloorPalette,
): void {
  const insetX = cellW >= 6 ? 0.8 : 0;
  const insetY = cellH >= 6 ? 0.8 : 0;
  const tileW = Math.max(1, cellW - 2 * insetX);
  const tileH = Math.max(1, cellH - 2 * insetY);
  const safeColor = isActive ? pal.activeSafe : pal.safe;
  const trapColor = isActive ? pal.activeTrap : pal.trap;

  for (let c = 0; c < row.length; c += 1) {
    ctx.fillStyle = row.charCodeAt(c) === 94 ? trapColor : safeColor;
    ctx.fillRect(LABEL_W + c * cellW + insetX, y + insetY, tileW, tileH);
  }
}

function drawRowLabel(
  ctx: CanvasRenderingContext2D,
  rowNumber: number,
  y: number,
  cellH: number,
  isActive: boolean,
  pal: FloorPalette,
): void {
  ctx.fillStyle = isActive ? pal.accent : pal.muted;
  ctx.font = isActive
    ? '700 10px ui-monospace, SFMono-Regular, Menlo, monospace'
    : '500 10px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(rowNumber), LABEL_W - 8, y + cellH / 2);
}

function shouldDrawLabel(idx: number, total: number, rowNum: number): boolean {
  if (total <= 12 || idx === 0 || idx === total - 1) return true;
  return rowNum % 5 === 0;
}

function renderTrapFloor(canvas: HTMLCanvasElement, frame: TrapFloorFrame): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const pal = buildPalette(canvas);
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const rows = frame.windowRows;
  const cols = frame.currentRow.length;
  const availW = CANVAS_W - LABEL_W - PAD_RIGHT;
  const availH = CANVAS_H - 2 * PAD_Y;
  const cellW = availW / cols;
  const cellH = Math.min(availH / Math.max(rows.length, Math.min(frame.totalRows, WINDOW_ROWS)), 24);
  const oy = PAD_Y + (availH - rows.length * cellH) / 2;

  ctx.fillStyle = pal.surface;
  ctx.fillRect(LABEL_W, oy, cols * cellW, rows.length * cellH);

  for (let idx = 0; idx < rows.length; idx += 1) {
    const y = oy + idx * cellH;
    const isActive = idx === rows.length - 1;
    const rowNum = frame.windowStartRow + idx + 1;
    drawRowTiles(ctx, rows[idx]!, y, cellW, cellH, isActive, pal);
    if (shouldDrawLabel(idx, rows.length, rowNum)) {
      drawRowLabel(ctx, rowNum, y, cellH, isActive, pal);
    }
  }

  const activeY = oy + (rows.length - 1) * cellH;
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(LABEL_W, activeY, cols * cellW, cellH);
}

/** HiDPI Canvas 2D renderer displaying the rolling 40-row Rule 90 trap floor window. */
export function TrapFloorCanvas({ frame }: { readonly frame: TrapFloorFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderTrapFloor(canvasRef.current, frame);
  }, [frame]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Trap floor row ${frame.rowIndex + 1} of ${frame.totalRows}: ${frame.cumulativeSafeCount} safe tiles`}
      style={{
        width: '100%',
        maxWidth: `${CANVAS_W}px`,
        aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        height: 'auto',
        display: 'block',
        margin: '0 auto',
        borderRadius: '6px',
        border: '1px solid var(--border)',
      }}
    />
  );
}
