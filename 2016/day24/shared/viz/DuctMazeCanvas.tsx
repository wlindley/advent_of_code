import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type RgbTuple,
} from '../../../../shared/viz/canvasTokens';
import type { DuctMap, DuctTraceFrame } from '../types';

const LOGICAL_WIDTH = 720;
const MAX_HEIGHT = 420;
const MIN_HEIGHT = 180;
const PADDING = 12;

interface DuctPalette {
  readonly bg: string;
  readonly surface: string;
  readonly wall: string;
  readonly trailFill: string;
  readonly accent: string;
  readonly ok: string;
  readonly gold: string;
}

interface MazeLayout {
  readonly width: number;
  readonly height: number;
  readonly cellSize: number;
  readonly ox: number;
  readonly oy: number;
}

function rgbCss(rgb: RgbTuple): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function buildPalette(canvas: HTMLCanvasElement): DuctPalette {
  const t = resolveCanvasTheme(canvas);
  const surfaceRgb = parseCssRgb(t.surface, [255, 255, 255]);
  const textRgb = parseCssRgb(t.text, [31, 35, 40]);
  const accentRgb = parseCssRgb(t.accent, [9, 105, 218]);
  return {
    bg: t.bg,
    surface: t.surface,
    wall: rgbCss(mixRgb(surfaceRgb, textRgb, 0.78)),
    trailFill: rgbCss(mixRgb(surfaceRgb, accentRgb, 0.2)),
    accent: t.accent,
    ok: t.ok,
    gold: t.gold,
  };
}

function computeLayout(map: DuctMap): MazeLayout {
  const cellSize = Math.min(34, (LOGICAL_WIDTH - 2 * PADDING) / map.cols, (MAX_HEIGHT - 2 * PADDING) / map.rows);
  const gridW = map.cols * cellSize;
  const gridH = map.rows * cellSize;
  const height = Math.max(MIN_HEIGHT, Math.round(gridH + 2 * PADDING));
  return { width: LOGICAL_WIDTH, height, cellSize, ox: (LOGICAL_WIDTH - gridW) / 2, oy: (height - gridH) / 2 };
}

function drawGrid(ctx: CanvasRenderingContext2D, map: DuctMap, l: MazeLayout, pal: DuctPalette): void {
  ctx.fillStyle = pal.surface;
  ctx.fillRect(l.ox, l.oy, map.cols * l.cellSize, map.rows * l.cellSize);
  ctx.fillStyle = pal.wall;
  const inset = l.cellSize >= 6 ? 0.4 : 0;
  const side = Math.max(1, l.cellSize - 2 * inset);
  for (let row = 0; row < map.rows; row += 1) {
    const py = l.oy + row * l.cellSize + inset;
    for (let col = 0; col < map.cols; col += 1) {
      if (map.walls[row * map.cols + col]) ctx.fillRect(l.ox + col * l.cellSize + inset, py, side, side);
    }
  }
}

function drawTrail(
  ctx: CanvasRenderingContext2D, cols: number, trailCells: readonly number[], l: MazeLayout, pal: DuctPalette,
): void {
  ctx.fillStyle = pal.trailFill;
  for (const cell of trailCells) {
    ctx.fillRect(l.ox + (cell % cols) * l.cellSize, l.oy + Math.floor(cell / cols) * l.cellSize, l.cellSize, l.cellSize);
  }
  if (trailCells.length < 2) return;
  ctx.save();
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = Math.max(1.5, l.cellSize * 0.28);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i < trailCells.length; i += 1) {
    const cell = trailCells[i]!;
    const cx = l.ox + ((cell % cols) + 0.5) * l.cellSize;
    const cy = l.oy + (Math.floor(cell / cols) + 0.5) * l.cellSize;
    if (i === 0) ctx.moveTo(cx, cy);
    else ctx.lineTo(cx, cy);
  }
  ctx.stroke();
  ctx.restore();
}

function fillCircle(
  ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, fill: string, stroke: string, lineWidth: number,
): void {
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawPois(
  ctx: CanvasRenderingContext2D, map: DuctMap, visitedIds: ReadonlySet<number>, l: MazeLayout, pal: DuctPalette,
): void {
  const radius = Math.max(4.5, Math.min(12, l.cellSize * 0.42));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.max(9, Math.round(radius * 1.15))}px ui-monospace, monospace`;

  for (const poi of map.pois) {
    const cx = l.ox + (poi.col + 0.5) * l.cellSize;
    const cy = l.oy + (poi.row + 0.5) * l.cellSize;
    if (poi.id === 0) {
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 2.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    fillCircle(ctx, cx, cy, radius, visitedIds.has(poi.id) ? pal.ok : pal.gold, pal.surface, 1.5);
    ctx.fillStyle = pal.surface;
    ctx.fillText(poi.digit, cx, cy + 0.5);
  }
}

function renderDuctMaze(canvas: HTMLCanvasElement, map: DuctMap, frame: DuctTraceFrame): void {
  const l = computeLayout(map);
  const ctx = prepareHiDpiCanvas(canvas, l.width, l.height);
  if (ctx === null) return;
  const pal = buildPalette(canvas);
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, l.width, l.height);
  drawGrid(ctx, map, l, pal);
  drawTrail(ctx, map.cols, frame.trailCells, l, pal);
  drawPois(ctx, map, new Set(frame.visitedPoiIds), l, pal);
  const rx = l.ox + ((frame.robotCell % map.cols) + 0.5) * l.cellSize;
  const ry = l.oy + (Math.floor(frame.robotCell / map.cols) + 0.5) * l.cellSize;
  fillCircle(ctx, rx, ry, Math.max(3.5, Math.min(8, l.cellSize * 0.34)), pal.accent, pal.surface, 2);
}

/** HiDPI Canvas 2D renderer displaying air duct walls, traveled robot trail, POIs, and active robot. */
export function DuctMazeCanvas({ map, frame }: { readonly map: DuctMap; readonly frame: DuctTraceFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const layout = computeLayout(map);
  useEffect(() => {
    if (canvasRef.current !== null) renderDuctMaze(canvasRef.current, map, frame);
  }, [map, frame]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Air duct maze at step ${frame.stepIndex} of ${frame.totalSteps}, ${frame.visitedPoiIds.length} of ${map.pois.length} POIs visited`}
      style={{
        width: '100%', maxWidth: `${layout.width}px`, aspectRatio: `${layout.width} / ${layout.height}`,
        height: 'auto', display: 'block', margin: '0 auto', borderRadius: '6px', border: '1px solid var(--border)',
      }}
    />
  );
}
