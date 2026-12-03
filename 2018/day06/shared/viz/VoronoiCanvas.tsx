import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
  type RgbTuple,
} from '../../../../shared/viz';
import type { ChronalTraceFrame, CoordinateField } from '../types';

export const CANVAS_WIDTH = 640;
export const CANVAS_HEIGHT = 440;
const PADDING = 14;

const REGION_HUES: readonly RgbTuple[] = [
  [31, 119, 180],
  [214, 39, 40],
  [44, 160, 44],
  [148, 103, 189],
  [23, 190, 207],
  [227, 119, 194],
  [255, 127, 14],
  [140, 86, 75],
];

interface Palette extends CanvasTheme {
  readonly bgRgb: RgbTuple;
  readonly surfaceRgb: RgbTuple;
  readonly borderRgb: RgbTuple;
  readonly goldRgb: RgbTuple;
  readonly okRgb: RgbTuple;
}

function resolvePalette(canvas: HTMLCanvasElement): Palette {
  const theme = resolveCanvasTheme(canvas);
  return {
    ...theme,
    bgRgb: parseCssRgb(theme.bg, [246, 248, 250]),
    surfaceRgb: parseCssRgb(theme.surface, [255, 255, 255]),
    borderRgb: parseCssRgb(theme.border, [208, 215, 222]),
    goldRgb: parseCssRgb(theme.gold, [154, 103, 0]),
    okRgb: parseCssRgb(theme.ok, [26, 127, 55]),
  };
}

function cellColor(
  owner: number,
  frame: ChronalTraceFrame,
  infSet: ReadonlySet<number>,
  p: Palette,
): RgbTuple {
  if (frame.mode === 'safe-region') {
    return owner > 0 ? mixRgb(p.surfaceRgb, p.okRgb, 0.58) : p.bgRgb;
  }
  if (owner < 0) return p.borderRgb;
  if (owner === frame.bestPointId) return mixRgb(p.surfaceRgb, p.goldRgb, 0.65);
  const base = REGION_HUES[owner % REGION_HUES.length]!;
  return infSet.has(owner) ? mixRgb(p.bgRgb, base, 0.22) : mixRgb(p.surfaceRgb, base, 0.58);
}

function buildGridBuffer(frame: ChronalTraceFrame, p: Palette): HTMLCanvasElement | null {
  const { width, height } = frame.snapshot;
  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const offCtx = off.getContext('2d');
  if (offCtx === null) return null;
  const img = offCtx.createImageData(width, height);
  const owners = frame.snapshot.copyOwners();
  const infSet = new Set(frame.infiniteIds);
  for (let i = 0; i < owners.length; i += 1) {
    const rgb = cellColor(owners[i]!, frame, infSet, p);
    const k = i * 4;
    img.data[k] = rgb[0];
    img.data[k + 1] = rgb[1];
    img.data[k + 2] = rgb[2];
    img.data[k + 3] = 255;
  }
  offCtx.putImageData(img, 0, 0);
  return off;
}

function drawCoordinatePins(
  ctx: CanvasRenderingContext2D,
  frame: ChronalTraceFrame,
  field: CoordinateField,
  ox: number,
  oy: number,
  cell: number,
  p: Palette,
): void {
  const radius = Math.max(2.5, Math.min(5.5, cell * 0.34));
  for (let i = 0; i < frame.revealCount; i += 1) {
    const pt = field.points[i]!;
    const cx = ox + (pt.x - frame.bounds.minX + 0.5) * cell;
    const cy = oy + (pt.y - frame.bounds.minY + 0.5) * cell;
    const isWinner = frame.mode === 'voronoi' && pt.id === frame.bestPointId;
    ctx.beginPath();
    ctx.arc(cx, cy, isWinner ? radius + 1.5 : radius, 0, Math.PI * 2);
    ctx.fillStyle = isWinner ? p.gold : p.text;
    ctx.fill();
    ctx.lineWidth = isWinner ? 2 : 1.25;
    ctx.strokeStyle = p.surface;
    ctx.stroke();
  }
}

function renderVoronoi(
  canvas: HTMLCanvasElement,
  frame: ChronalTraceFrame,
  field: CoordinateField,
): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (ctx === null) return;
  const p = resolvePalette(canvas);
  ctx.fillStyle = p.surface;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const { width, height } = frame.snapshot;
  const cell = Math.min((CANVAS_WIDTH - 2 * PADDING) / width, (CANVAS_HEIGHT - 2 * PADDING) / height);
  const gridW = width * cell;
  const gridH = height * cell;
  const ox = (CANVAS_WIDTH - gridW) / 2;
  const oy = (CANVAS_HEIGHT - gridH) / 2;
  const buffer = buildGridBuffer(frame, p);
  if (buffer !== null) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(buffer, ox, oy, gridW, gridH);
    ctx.restore();
  }
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 1;
  ctx.strokeRect(ox, oy, gridW, gridH);
  drawCoordinatePins(ctx, frame, field, ox, oy, cell, p);
}

/** HiDPI Canvas 2D renderer for Manhattan Voronoi partitions and safe-region masks. */
export function VoronoiCanvas({
  frame,
  field,
}: {
  readonly frame: ChronalTraceFrame;
  readonly field: CoordinateField;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderVoronoi(canvasRef.current, frame, field);
  }, [frame, field]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Coordinate grid ${frame.snapshot.width} by ${frame.snapshot.height}`}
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
