import { useEffect, useMemo, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
  type RgbTuple,
} from '../../../../shared/viz';
import type { ChargeTraceFrame, FuelGrid, FuelSquare } from '../types';

export const CANVAS_WIDTH = 520;
export const CANVAS_HEIGHT = 520;
const PADDING = 18;

interface HeatmapPalette extends CanvasTheme {
  readonly surfaceRgb: RgbTuple;
  readonly bgRgb: RgbTuple;
  readonly accentRgb: RgbTuple;
  readonly errRgb: RgbTuple;
}

function resolvePalette(canvas: HTMLCanvasElement): HeatmapPalette {
  const theme = resolveCanvasTheme(canvas);
  return {
    ...theme,
    surfaceRgb: parseCssRgb(theme.surface, [255, 255, 255]),
    bgRgb: parseCssRgb(theme.bg, [246, 248, 250]),
    accentRgb: parseCssRgb(theme.accent, [9, 105, 218]),
    errRgb: parseCssRgb(theme.err, [207, 34, 46]),
  };
}

function powerToRgb(power: number, p: HeatmapPalette): RgbTuple {
  if (power < 0) return mixRgb(p.surfaceRgb, p.errRgb, (-power / 5) * 0.72);
  if (power > 0) return mixRgb(p.surfaceRgb, p.accentRgb, (power / 4) * 0.8);
  return p.bgRgb;
}

function buildHeatmapBuffer(grid: FuelGrid, p: HeatmapPalette): HTMLCanvasElement | null {
  const off = document.createElement('canvas');
  off.width = grid.size;
  off.height = grid.size;
  const offCtx = off.getContext('2d');
  if (offCtx === null) return null;
  const img = offCtx.createImageData(grid.size, grid.size);
  const powers = grid.extractPowersCopy();
  for (let i = 0; i < powers.length; i += 1) {
    const rgb = powerToRgb(powers[i]!, p);
    const k = i * 4;
    img.data[k] = rgb[0];
    img.data[k + 1] = rgb[1];
    img.data[k + 2] = rgb[2];
    img.data[k + 3] = 255;
  }
  offCtx.putImageData(img, 0, 0);
  return off;
}

function drawSquareOverlay(
  ctx: CanvasRenderingContext2D,
  sq: FuelSquare,
  ox: number,
  oy: number,
  cell: number,
  color: string,
  lineWidth: number,
  dashed: boolean,
): void {
  const rx = ox + (sq.x - 1) * cell;
  const ry = oy + (sq.y - 1) * cell;
  const rw = Math.max(4, sq.size * cell);
  ctx.save();
  if (dashed) ctx.setLineDash([4, 3]);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.strokeRect(rx, ry, rw, rw);
  ctx.restore();
}

function drawScanBand(
  ctx: CanvasRenderingContext2D,
  frame: ChargeTraceFrame,
  ox: number,
  oy: number,
  cell: number,
  gridPx: number,
  color: string,
): void {
  if (frame.mode !== 'fixed-3x3') return;
  const bandY = oy + (frame.candidateSquare.y - 1) * cell;
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.14;
  ctx.fillRect(ox, bandY, gridPx, 3 * cell);
  ctx.restore();
}

function renderFuelGrid(
  canvas: HTMLCanvasElement,
  grid: FuelGrid,
  frame: ChargeTraceFrame,
): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (ctx === null) return;
  const p = resolvePalette(canvas);
  ctx.fillStyle = p.surface;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const gridPx = Math.min(CANVAS_WIDTH, CANVAS_HEIGHT) - 2 * PADDING;
  const cell = gridPx / grid.size;
  const ox = (CANVAS_WIDTH - gridPx) / 2;
  const oy = (CANVAS_HEIGHT - gridPx) / 2;
  const buffer = buildHeatmapBuffer(grid, p);
  if (buffer !== null) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(buffer, ox, oy, gridPx, gridPx);
    ctx.restore();
  }
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 1;
  ctx.strokeRect(ox, oy, gridPx, gridPx);
  drawScanBand(ctx, frame, ox, oy, cell, gridPx, p.ok);
  drawSquareOverlay(ctx, frame.candidateSquare, ox, oy, cell, p.ok, 2, true);
  drawSquareOverlay(ctx, frame.bestSoFar, ox, oy, cell, p.gold, 2.5, false);
}

/** HiDPI Canvas 2D heatmap of fuel cell power levels with active candidate and best squares. */
export function FuelGridCanvas({
  grid,
  frame,
}: {
  readonly grid: FuelGrid;
  readonly frame: ChargeTraceFrame;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const paletteKey = `${grid.serialNumber}:${grid.size}`;
  const bufferMemoKey = useMemo(() => paletteKey, [paletteKey]);

  useEffect(() => {
    if (canvasRef.current !== null) renderFuelGrid(canvasRef.current, grid, frame);
  }, [grid, frame, bufferMemoKey]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Fuel cell power grid ${grid.size} by ${grid.size}, best square at ${frame.bestSoFar.x},${frame.bestSoFar.y}`}
      style={{
        width: '100%',
        maxWidth: `${CANVAS_WIDTH}px`,
        aspectRatio: `${CANVAS_WIDTH} / ${CANVAS_HEIGHT}`,
        height: 'auto',
        display: 'block',
        margin: '0 auto',
        borderRadius: '6px',
        border: '1px solid var(--border)',
      }}
    />
  );
}
