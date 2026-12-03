import { useEffect, useRef } from 'react';
import {
  mixRgb, parseCssRgb, prepareHiDpiCanvas, resolveCanvasTheme, type CanvasTheme,
} from '../../../../shared/viz';
import {
  CELL_CLAY, CELL_FLOW, CELL_REST, SPRING_X, SPRING_Y,
  type ReservoirMode, type ReservoirTraceFrame,
} from '../types';

const CANVAS_W = 600;
const CANVAS_H = 520;
const PADDING = 10;
const MINIMAP_W = 36;
const MAX_VIEW_ROWS = 110;

interface Palette extends CanvasTheme {
  readonly clayFill: string;
  readonly flowFill: string;
  readonly restFill: string;
  readonly springFill: string;
}

interface Viewport {
  readonly startY: number;
  readonly rowCount: number;
  readonly ox: number;
  readonly oy: number;
  readonly cellW: number;
  readonly cellH: number;
}

function rgbCss(rgb: readonly [number, number, number]): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function buildPalette(canvas: HTMLCanvasElement, mode: ReservoirMode): Palette {
  const theme = resolveCanvasTheme(canvas);
  const borderRgb = parseCssRgb(theme.border, [208, 215, 222]);
  const textRgb = parseCssRgb(theme.text, [31, 35, 40]);
  const accentRgb = parseCssRgb(theme.accent, [9, 105, 218]);
  const surfaceRgb = parseCssRgb(theme.surface, [255, 255, 255]);
  const flowMix = mode === 'settled-only' ? mixRgb(surfaceRgb, accentRgb, 0.25) : mixRgb(surfaceRgb, accentRgb, 0.62);
  const restMix = mixRgb(accentRgb, textRgb, 0.38);
  return {
    ...theme,
    clayFill: rgbCss(mixRgb(borderRgb, textRgb, 0.48)),
    flowFill: rgbCss(flowMix),
    restFill: rgbCss(restMix),
    springFill: theme.gold,
  };
}

function computeViewport(frame: ReservoirTraceFrame, hasMinimap: boolean): Viewport {
  const { scan, activeY } = frame;
  const rowCount = Math.min(scan.height, MAX_VIEW_ROWS);
  const maxStart = Math.max(0, scan.height - rowCount);
  const startY = Math.max(0, Math.min(maxStart, activeY - Math.floor(rowCount * 0.6)));
  const drawW = CANVAS_W - 2 * PADDING - (hasMinimap ? MINIMAP_W + PADDING : 0);
  const drawH = CANVAS_H - 2 * PADDING;
  const cell = Math.min(drawW / scan.width, drawH / rowCount);
  const cellW = cell >= 1 ? cell : drawW / scan.width;
  const cellH = cell >= 1 ? cell : drawH / rowCount;
  return {
    startY,
    rowCount,
    ox: PADDING + (drawW - scan.width * cellW) / 2,
    oy: PADDING + (drawH - rowCount * cellH) / 2,
    cellW,
    cellH,
  };
}

function drawCells(ctx: CanvasRenderingContext2D, frame: ReservoirTraceFrame, vp: Viewport, pal: Palette): void {
  const { scan, grid } = frame;
  ctx.fillStyle = pal.bg;
  ctx.fillRect(vp.ox, vp.oy, scan.width * vp.cellW, vp.rowCount * vp.cellH);
  for (let row = 0; row < vp.rowCount; row += 1) {
    const y = vp.startY + row;
    const py = vp.oy + row * vp.cellH;
    const rowOffset = y * scan.width;
    for (let col = 0; col < scan.width; col += 1) {
      const cell = grid[rowOffset + col]!;
      const isSpring = y === SPRING_Y && scan.minX + col === SPRING_X;
      if (cell === 0 && !isSpring) continue;
      ctx.fillStyle = isSpring
        ? pal.springFill
        : cell === CELL_CLAY
          ? pal.clayFill
          : cell === CELL_REST
            ? pal.restFill
            : pal.flowFill;
      ctx.fillRect(vp.ox + col * vp.cellW, py, Math.max(1, vp.cellW + 0.3), Math.max(1, vp.cellH + 0.3));
    }
  }
  if (vp.cellW >= 10 && vp.cellH >= 10) {
    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 0.5;
    ctx.strokeRect(vp.ox, vp.oy, scan.width * vp.cellW, vp.rowCount * vp.cellH);
  }
}

function rowWaterColor(grid: Uint8Array, rowOffset: number, width: number, pal: Palette): string | null {
  let hasFlow = false;
  for (let col = 0; col < width; col += 1) {
    const c = grid[rowOffset + col]!;
    if (c === CELL_REST) return pal.restFill;
    if (c === CELL_FLOW) hasFlow = true;
  }
  return hasFlow ? pal.flowFill : null;
}

function drawMinimap(ctx: CanvasRenderingContext2D, frame: ReservoirTraceFrame, vp: Viewport, pal: Palette): void {
  const { scan, grid } = frame;
  const mx = CANVAS_W - PADDING - MINIMAP_W;
  const my = PADDING;
  const mh = CANVAS_H - 2 * PADDING;
  ctx.fillStyle = pal.bg;
  ctx.fillRect(mx, my, MINIMAP_W, mh);
  ctx.strokeStyle = pal.border;
  ctx.strokeRect(mx, my, MINIMAP_W, mh);
  for (let py = 0; py < mh; py += 2) {
    const y = Math.min(scan.height - 1, Math.floor((py / mh) * scan.height));
    const fill = rowWaterColor(grid, y * scan.width, scan.width, pal);
    if (fill === null) continue;
    ctx.fillStyle = fill;
    ctx.fillRect(mx + 2, my + py, MINIMAP_W - 4, 2);
  }
  const wy = my + (vp.startY / scan.height) * mh;
  const wh = Math.max(8, (vp.rowCount / scan.height) * mh);
  ctx.strokeStyle = pal.gold;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(mx + 1, wy, MINIMAP_W - 2, wh);
}

function renderReservoir(canvas: HTMLCanvasElement, frame: ReservoirTraceFrame, mode: ReservoirMode): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const pal = buildPalette(canvas, mode);
  ctx.fillStyle = pal.surface;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const hasMinimap = frame.scan.height > MAX_VIEW_ROWS;
  const vp = computeViewport(frame, hasMinimap);
  drawCells(ctx, frame, vp, pal);
  if (hasMinimap) drawMinimap(ctx, frame, vp, pal);
}

/** HiDPI Canvas 2D renderer for the reservoir clay-and-water cross-section. */
export function ReservoirCanvas({ frame, mode }: { readonly frame: ReservoirTraceFrame; readonly mode: ReservoirMode }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (canvasRef.current !== null) renderReservoir(canvasRef.current, frame, mode);
  }, [frame, mode]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Reservoir cross-section ${frame.scan.width} by ${frame.scan.height} at depth y=${frame.activeY}`}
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
