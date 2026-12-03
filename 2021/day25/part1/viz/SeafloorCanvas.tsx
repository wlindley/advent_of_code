import { useEffect, useRef } from 'react';
import {
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
  type RgbTuple,
} from '../../../../shared/viz';
import { CELL_EAST, CELL_SOUTH, type SeafloorMap } from '../../shared';

export const CANVAS_WIDTH = 640;
export const CANVAS_HEIGHT = 440;
const PADDING = 14;

interface Palette extends CanvasTheme {
  readonly bgRgb: RgbTuple;
  readonly accentRgb: RgbTuple;
  readonly okRgb: RgbTuple;
}

function resolvePalette(canvas: HTMLCanvasElement): Palette {
  const theme = resolveCanvasTheme(canvas);
  return {
    ...theme,
    bgRgb: parseCssRgb(theme.bg, [246, 248, 250]),
    accentRgb: parseCssRgb(theme.accent, [9, 105, 218]),
    okRgb: parseCssRgb(theme.ok, [26, 127, 55]),
  };
}

function drawChevron(
  ctx: CanvasRenderingContext2D, x: number, y: number, size: number, cell: number, p: Palette,
): void {
  const pad = size * 0.24;
  ctx.lineWidth = Math.max(1.5, size * 0.14);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.strokeStyle = cell === CELL_EAST ? p.accent : p.ok;
  if (cell === CELL_EAST) {
    ctx.moveTo(x + pad, y + pad); ctx.lineTo(x + size - pad, y + size / 2); ctx.lineTo(x + pad, y + size - pad);
  } else {
    ctx.moveTo(x + pad, y + pad); ctx.lineTo(x + size / 2, y + size - pad); ctx.lineTo(x + size - pad, y + pad);
  }
  ctx.stroke();
}

function drawVectorGrid(
  ctx: CanvasRenderingContext2D, map: SeafloorMap, ox: number, oy: number, cellSize: number, p: Palette,
): void {
  ctx.fillStyle = p.bg;
  ctx.fillRect(ox, oy, map.width * cellSize, map.height * cellSize);
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  for (let r = 0; r <= map.height; r += 1) {
    ctx.moveTo(ox, oy + r * cellSize);
    ctx.lineTo(ox + map.width * cellSize, oy + r * cellSize);
  }
  for (let c = 0; c <= map.width; c += 1) {
    ctx.moveTo(ox + c * cellSize, oy);
    ctx.lineTo(ox + c * cellSize, oy + map.height * cellSize);
  }
  ctx.stroke();
  for (let r = 0; r < map.height; r += 1) {
    for (let c = 0; c < map.width; c += 1) {
      const code = map.cellAt(r, c);
      if (code === CELL_EAST || code === CELL_SOUTH) drawChevron(ctx, ox + c * cellSize, oy + r * cellSize, cellSize, code, p);
    }
  }
}

function drawDenseImageData(
  ctx: CanvasRenderingContext2D, map: SeafloorMap, ox: number, oy: number, cellSize: number, p: Palette,
): void {
  const off = document.createElement('canvas');
  off.width = map.width;
  off.height = map.height;
  const offCtx = off.getContext('2d');
  if (offCtx === null) return;
  const img = offCtx.createImageData(map.width, map.height);
  const cells = map.copyCells();
  for (let i = 0; i < cells.length; i += 1) {
    const rgb = cells[i] === CELL_EAST ? p.accentRgb : cells[i] === CELL_SOUTH ? p.okRgb : p.bgRgb;
    const k = i * 4;
    img.data[k] = rgb[0]; img.data[k + 1] = rgb[1]; img.data[k + 2] = rgb[2]; img.data[k + 3] = 255;
  }
  offCtx.putImageData(img, 0, 0);
  ctx.save(); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(off, ox, oy, map.width * cellSize, map.height * cellSize);
  ctx.restore();
}

function renderSeafloor(canvas: HTMLCanvasElement, map: SeafloorMap, isDeadlock: boolean): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (ctx === null) return;
  const p = resolvePalette(canvas);
  ctx.fillStyle = p.surface;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const cellSize = Math.min((CANVAS_WIDTH - 2 * PADDING) / map.width, (CANVAS_HEIGHT - 2 * PADDING) / map.height);
  const gridW = map.width * cellSize;
  const gridH = map.height * cellSize;
  const ox = (CANVAS_WIDTH - gridW) / 2;
  const oy = (CANVAS_HEIGHT - gridH) / 2;
  if (cellSize >= 10) drawVectorGrid(ctx, map, ox, oy, cellSize, p);
  else drawDenseImageData(ctx, map, ox, oy, cellSize, p);
  ctx.strokeStyle = isDeadlock ? p.gold : p.border;
  ctx.lineWidth = isDeadlock ? 2.5 : 1;
  ctx.strokeRect(ox, oy, gridW, gridH);
}

/** HiDPI Canvas 2D renderer for east/south sea cucumber herds with deadlock highlight. */
export function SeafloorCanvas({ map, isDeadlock }: { readonly map: SeafloorMap; readonly isDeadlock: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderSeafloor(canvasRef.current, map, isDeadlock);
  }, [map, isDeadlock]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Seafloor ${map.height} by ${map.width}${isDeadlock ? ' at deadlock' : ''}`}
      style={{
        width: '100%', maxWidth: `${CANVAS_WIDTH}px`, aspectRatio: `${CANVAS_WIDTH} / ${CANVAS_HEIGHT}`,
        height: 'auto', display: 'block', margin: '0 auto', borderRadius: '6px',
      }}
    />
  );
}
