import { useEffect, useRef } from 'react';
import { mixRgb, parseCssRgb, prepareHiDpiCanvas, resolveCanvasTheme, type CanvasTheme, type RgbTuple } from '../../../../shared/viz';
import type { ForestGrid, ForestTraceFrame, TreeSquare } from '../index';

const CANVAS_W = 560;
const CANVAS_H = 420;
const PAD = 16;

interface CanvasLayout {
  readonly ox: number;
  readonly oy: number;
  readonly cell: number;
}

function rgba(rgb: RgbTuple, alpha: number): string {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

function computeLayout(grid: ForestGrid): CanvasLayout {
  const cell = Math.min((CANVAS_W - PAD * 2) / grid.width, (CANVAS_H - PAD * 2) / grid.height);
  const ox = (CANVAS_W - cell * grid.width) / 2;
  const oy = (CANVAS_H - cell * grid.height) / 2;
  return { ox, oy, cell };
}

function cellCenter(layout: CanvasLayout, x: number, y: number): readonly [number, number] {
  return [layout.ox + (x + 0.5) * layout.cell, layout.oy + (y + 0.5) * layout.cell];
}

function drawGridLines(
  ctx: CanvasRenderingContext2D,
  grid: ForestGrid,
  layout: CanvasLayout,
  borderColor: string,
): void {
  if (layout.cell < 12) return;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  for (let x = 0; x <= grid.width; x += 1) {
    const px = layout.ox + x * layout.cell;
    ctx.moveTo(px, layout.oy);
    ctx.lineTo(px, layout.oy + grid.height * layout.cell);
  }
  for (let y = 0; y <= grid.height; y += 1) {
    const py = layout.oy + y * layout.cell;
    ctx.moveTo(layout.ox, py);
    ctx.lineTo(layout.ox + grid.width * layout.cell, py);
  }
  ctx.stroke();
}

function drawTrees(
  ctx: CanvasRenderingContext2D,
  grid: ForestGrid,
  layout: CanvasLayout,
  fillStyle: string,
): void {
  const radius = Math.max(1.2, Math.min(layout.cell * 0.26, 6.5));
  ctx.fillStyle = fillStyle;
  ctx.beginPath();
  for (const tree of grid.trees) {
    const [cx, cy] = cellCenter(layout, tree.x, tree.y);
    ctx.moveTo(cx + radius, cy);
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  }
  ctx.fill();
}

function drawSquareOutline(
  ctx: CanvasRenderingContext2D,
  square: TreeSquare,
  layout: CanvasLayout,
): void {
  const [x0, y0] = cellCenter(layout, square.corners[0].x, square.corners[0].y);
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  for (let i = 1; i < 4; i += 1) {
    const [cx, cy] = cellCenter(layout, square.corners[i]!.x, square.corners[i]!.y);
    ctx.lineTo(cx, cy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawActiveSquare(
  ctx: CanvasRenderingContext2D,
  square: TreeSquare,
  layout: CanvasLayout,
  theme: CanvasTheme,
  goldRgb: RgbTuple,
): void {
  ctx.fillStyle = rgba(goldRgb, 0.14);
  ctx.strokeStyle = theme.gold;
  ctx.lineWidth = Math.max(2, Math.min(layout.cell * 0.12, 3.2));
  drawSquareOutline(ctx, square, layout);

  const haloR = Math.max(4, Math.min(layout.cell * 0.36, 11));
  const nodeR = Math.max(2.4, Math.min(layout.cell * 0.22, 6));
  for (const corner of square.corners) {
    const [cx, cy] = cellCenter(layout, corner.x, corner.y);
    ctx.beginPath();
    ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
    ctx.fillStyle = rgba(goldRgb, 0.28);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, nodeR, 0, Math.PI * 2);
    ctx.fillStyle = theme.gold;
    ctx.fill();
    ctx.strokeStyle = theme.surface;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
}

function drawPlotBackdrop(
  ctx: CanvasRenderingContext2D,
  grid: ForestGrid,
  layout: CanvasLayout,
  theme: CanvasTheme,
): void {
  const plotW = grid.width * layout.cell;
  const plotH = grid.height * layout.cell;
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = theme.surface;
  ctx.fillRect(layout.ox, layout.oy, plotW, plotH);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.strokeRect(layout.ox, layout.oy, plotW, plotH);
  drawGridLines(ctx, grid, layout, rgba(parseCssRgb(theme.border, [208, 215, 222]), 0.55));
}

function drawForestScene(
  ctx: CanvasRenderingContext2D,
  grid: ForestGrid,
  frame: ForestTraceFrame,
  theme: CanvasTheme,
): void {
  const layout = computeLayout(grid);
  const surfaceRgb = parseCssRgb(theme.surface, [255, 255, 255]);
  const okRgb = parseCssRgb(theme.ok, [26, 127, 55]);
  const accentRgb = parseCssRgb(theme.accent, [9, 105, 218]);
  const goldRgb = parseCssRgb(theme.gold, [154, 103, 0]);

  drawPlotBackdrop(ctx, grid, layout, theme);
  drawTrees(ctx, grid, layout, `rgb(${mixRgb(okRgb, surfaceRgb, 0.32).join(', ')})`);

  ctx.strokeStyle = rgba(accentRgb, frame.recentSquares.length > 80 ? 0.16 : 0.34);
  ctx.fillStyle = rgba(accentRgb, 0.05);
  ctx.lineWidth = Math.max(1, Math.min(layout.cell * 0.06, 1.8));
  for (const sq of frame.recentSquares) {
    if (sq !== frame.activeSquare) drawSquareOutline(ctx, sq, layout);
  }
  if (frame.activeSquare !== null) drawActiveSquare(ctx, frame.activeSquare, layout, theme, goldRgb);
}

export interface ForestCanvasProps {
  readonly grid: ForestGrid;
  readonly frame: ForestTraceFrame;
}

/** HiDPI Canvas 2D renderer for forest trees, discovered squares, and active corners. */
export function ForestCanvas({ grid, frame }: ForestCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) return;
    const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
    if (ctx === null) return;
    drawForestScene(ctx, grid, frame, resolveCanvasTheme(canvas));
  }, [grid, frame]);

  const aria = `Forest map ${grid.width} by ${grid.height}, ${frame.discoveredCount} of ${frame.totalSquares} squares found`;
  const style = { width: '100%', maxWidth: CANVAS_W, height: 'auto', display: 'block', margin: '0 auto', borderRadius: 8, border: '1px solid var(--border)' };
  return <canvas ref={canvasRef} role="img" aria-label={aria} style={style} />;
}
