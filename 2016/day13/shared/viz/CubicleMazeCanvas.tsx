import { useEffect, useRef } from 'react';
import { mixRgb, parseCssRgb, prepareHiDpiCanvas, resolveCanvasTheme, type RgbTuple } from '../../../../shared/viz/canvasTokens';
import { isWall, START_POINT, type MazeTraceFrame, type Point } from '../index';

const CANVAS_SIZE = 480;
const PADDING = 12;

interface MazePalette {
  readonly bg: string;
  readonly wall: string;
  readonly open: string;
  readonly frontier: string;
  readonly start: string;
  readonly target: string;
  readonly path: string;
  readonly surface: string;
  readonly surfaceRgb: RgbTuple;
  readonly accentRgb: RgbTuple;
}

function rgbCss(rgb: RgbTuple): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function buildPalette(canvas: HTMLCanvasElement): MazePalette {
  const theme = resolveCanvasTheme(canvas);
  const surfaceRgb = parseCssRgb(theme.surface, [255, 255, 255]);
  const textRgb = parseCssRgb(theme.text, [31, 35, 40]);
  const accentRgb = parseCssRgb(theme.accent, [9, 105, 218]);
  return {
    bg: theme.bg,
    wall: rgbCss(mixRgb(surfaceRgb, textRgb, 0.72)),
    open: theme.surface,
    frontier: theme.gold,
    start: theme.ok,
    target: theme.gold,
    path: theme.ok,
    surface: theme.surface,
    surfaceRgb,
    accentRgb,
  };
}

function drawProceduralGrid(
  ctx: CanvasRenderingContext2D, frame: MazeTraceFrame, cols: number, rows: number,
  ox: number, oy: number, cellSize: number, pal: MazePalette,
): void {
  ctx.fillStyle = pal.open;
  ctx.fillRect(ox, oy, cols * cellSize, rows * cellSize);
  ctx.fillStyle = pal.wall;
  const inset = cellSize >= 5 ? 0.5 : 0;
  for (let y = 0; y < rows; y += 1) {
    const py = oy + y * cellSize + inset;
    for (let x = 0; x < cols; x += 1) {
      if (!isWall(x, y, frame.favoriteNumber)) continue;
      ctx.fillRect(ox + x * cellSize + inset, py, Math.max(1, cellSize - 2 * inset), Math.max(1, cellSize - 2 * inset));
    }
  }
}

function drawVisitedHeatmap(
  ctx: CanvasRenderingContext2D, frame: MazeTraceFrame,
  ox: number, oy: number, cellSize: number, pal: MazePalette,
): void {
  const maxDist = Math.max(1, frame.totalWaves - 1);
  const inset = cellSize >= 5 ? 0.6 : 0;
  const side = Math.max(1, cellSize - 2 * inset);
  for (const cell of frame.visitedAtOrBeforeDepth) {
    const isFrontier = cell.dist === frame.depth && frame.depth > 0;
    const ratio = cell.dist / maxDist;
    ctx.fillStyle = isFrontier
      ? pal.frontier
      : rgbCss(mixRgb(pal.surfaceRgb, pal.accentRgb, 0.16 + 0.72 * ratio));
    ctx.fillRect(ox + cell.x * cellSize + inset, oy + cell.y * cellSize + inset, side, side);
  }
}

function drawShortestPath(
  ctx: CanvasRenderingContext2D, path: readonly Point[],
  ox: number, oy: number, cellSize: number, pal: MazePalette,
): void {
  if (path.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = pal.surface;
  ctx.lineWidth = Math.max(3, cellSize * 0.45);
  ctx.beginPath();
  for (let i = 0; i < path.length; i += 1) {
    const cx = ox + (path[i]!.x + 0.5) * cellSize;
    const cy = oy + (path[i]!.y + 0.5) * cellSize;
    if (i === 0) ctx.moveTo(cx, cy);
    else ctx.lineTo(cx, cy);
  }
  ctx.stroke();
  ctx.strokeStyle = pal.path;
  ctx.lineWidth = Math.max(1.8, cellSize * 0.28);
  ctx.stroke();
  ctx.restore();
}

function drawPointMarker(
  ctx: CanvasRenderingContext2D, pt: Point, ox: number, oy: number,
  cellSize: number, fill: string, halo: string,
): void {
  const cx = ox + (pt.x + 0.5) * cellSize;
  const cy = oy + (pt.y + 0.5) * cellSize;
  const radius = Math.max(3, Math.min(7, cellSize * 0.36));
  ctx.fillStyle = fill;
  ctx.strokeStyle = halo;
  ctx.lineWidth = 1.75;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function renderCubicleMaze(canvas: HTMLCanvasElement, frame: MazeTraceFrame): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_SIZE, CANVAS_SIZE);
  if (ctx === null) return;
  const pal = buildPalette(canvas);
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  const cols = frame.bounds.maxX + 2;
  const rows = frame.bounds.maxY + 2;
  const avail = CANVAS_SIZE - 2 * PADDING;
  const cellSize = Math.min(avail / cols, avail / rows);
  const ox = PADDING + (avail - cols * cellSize) / 2;
  const oy = PADDING + (avail - rows * cellSize) / 2;

  drawProceduralGrid(ctx, frame, cols, rows, ox, oy, cellSize, pal);
  drawVisitedHeatmap(ctx, frame, ox, oy, cellSize, pal);
  if (frame.depth + 1 === frame.totalWaves) {
    drawShortestPath(ctx, frame.path, ox, oy, cellSize, pal);
  }
  drawPointMarker(ctx, START_POINT, ox, oy, cellSize, pal.start, pal.surface);
  if (frame.target !== null) {
    drawPointMarker(ctx, frame.target, ox, oy, cellSize, pal.target, pal.surface);
  }
}

/** HiDPI Canvas 2D renderer showing procedural walls, BFS distance gradient, active wave frontier, and path. */
export function CubicleMazeCanvas({ frame }: { readonly frame: MazeTraceFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderCubicleMaze(canvasRef.current, frame);
  }, [frame]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Cubicle maze at depth ${frame.depth}: ${frame.visitedCount} visited cells`}
      style={{
        width: '100%', maxWidth: `${CANVAS_SIZE}px`, aspectRatio: '1 / 1', height: 'auto',
        display: 'block', margin: '0 auto', borderRadius: '6px', border: '1px solid var(--border)',
      }}
    />
  );
}
