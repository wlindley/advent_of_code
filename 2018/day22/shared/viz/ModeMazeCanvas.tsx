import { useEffect, useRef } from 'react';
import { mixRgb, parseCssRgb, prepareHiDpiCanvas, resolveCanvasTheme, type RgbTuple } from '../../../../shared/viz';
import { type MazeTraceFrame, type RescueStep } from '../index';

const CANVAS_SIZE = 460;
const PADDING = 12;
const MAX_FULL_VIEW = 120;
const VIEW_SPAN = 84;

interface CavePalette {
  readonly bg: string;
  readonly surface: string;
  readonly regions: readonly [string, string, string];
  readonly tools: readonly [string, string, string];
  readonly gold: string;
  readonly ok: string;
}

interface Layout {
  readonly minX: number;
  readonly minY: number;
  readonly cols: number;
  readonly rows: number;
  readonly ox: number;
  readonly oy: number;
  readonly cell: number;
}

function rgbCss(rgb: RgbTuple): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function buildPalette(canvas: HTMLCanvasElement): CavePalette {
  const t = resolveCanvasTheme(canvas);
  const surf = parseCssRgb(t.surface, [255, 255, 255]);
  const muted = parseCssRgb(t.muted, [89, 99, 110]);
  const accent = parseCssRgb(t.accent, [9, 105, 218]);
  const gold = parseCssRgb(t.gold, [154, 103, 0]);
  return {
    bg: t.bg,
    surface: t.surface,
    regions: [
      rgbCss(mixRgb(surf, muted, 0.16)),
      rgbCss(mixRgb(surf, accent, 0.24)),
      rgbCss(mixRgb(surf, gold, 0.24)),
    ],
    tools: [t.ok, t.gold, t.accent],
    gold: t.gold,
    ok: t.ok,
  };
}

function computeLayout(frame: MazeTraceFrame): Layout {
  const { grid } = frame;
  const full = grid.width <= MAX_FULL_VIEW && grid.height <= MAX_FULL_VIEW;
  const cols = full ? grid.width : Math.min(grid.width, VIEW_SPAN);
  const rows = full ? grid.height : Math.min(grid.height, VIEW_SPAN);
  const fx = frame.activeStep !== null ? frame.activeStep.x : Math.floor(grid.spec.targetX / 2);
  const fy = frame.activeStep !== null ? frame.activeStep.y : frame.scanRow;
  const minX = full ? 0 : Math.max(0, Math.min(grid.width - cols, fx - Math.floor(cols / 2)));
  const minY = full ? 0 : Math.max(0, Math.min(grid.height - rows, fy - Math.floor(rows / 2)));
  const avail = CANVAS_SIZE - 2 * PADDING;
  const cell = Math.min(avail / cols, avail / rows);
  return {
    minX,
    minY,
    cols,
    rows,
    ox: PADDING + (avail - cols * cell) / 2,
    oy: PADDING + (avail - rows * cell) / 2,
    cell,
  };
}

function drawTerrainCells(ctx: CanvasRenderingContext2D, frame: MazeTraceFrame, lay: Layout, pal: CavePalette): void {
  const types = frame.grid.extractTypesCopy();
  const drawSize = Math.max(1, lay.cell - (lay.cell >= 6 ? 0.8 : 0));
  for (let vy = 0; vy < lay.rows; vy += 1) {
    const gy = lay.minY + vy;
    const rowOff = gy * frame.grid.width;
    const unscanned = frame.mode === 'risk-level' && gy > frame.scanRow;
    for (let vx = 0; vx < lay.cols; vx += 1) {
      ctx.fillStyle = unscanned ? pal.surface : (pal.regions[types[rowOff + lay.minX + vx]!] ?? pal.surface);
      ctx.fillRect(lay.ox + vx * lay.cell, lay.oy + vy * lay.cell, drawSize, drawSize);
    }
  }
}

function drawRescueTrail(ctx: CanvasRenderingContext2D, steps: readonly RescueStep[], lay: Layout, pal: CavePalette): void {
  ctx.lineWidth = Math.max(2, lay.cell * 0.34);
  ctx.lineCap = 'round';
  for (let i = 1; i < steps.length; i += 1) {
    const prev = steps[i - 1]!;
    const curr = steps[i]!;
    const x1 = lay.ox + (prev.x - lay.minX + 0.5) * lay.cell;
    const y1 = lay.oy + (prev.y - lay.minY + 0.5) * lay.cell;
    const x2 = lay.ox + (curr.x - lay.minX + 0.5) * lay.cell;
    const y2 = lay.oy + (curr.y - lay.minY + 0.5) * lay.cell;
    ctx.strokeStyle = pal.tools[curr.tool] ?? pal.gold;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    if (curr.switched) {
      ctx.fillStyle = pal.surface;
      ctx.beginPath();
      ctx.arc(x2, y2, Math.max(2.5, lay.cell * 0.24), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
}

function drawMarker(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  lay: Layout,
  fill: string,
  label: string,
  textColor: string,
): void {
  if (gx < lay.minX || gx >= lay.minX + lay.cols || gy < lay.minY || gy >= lay.minY + lay.rows) return;
  const cx = lay.ox + (gx - lay.minX + 0.5) * lay.cell;
  const cy = lay.oy + (gy - lay.minY + 0.5) * lay.cell;
  const r = Math.max(4, Math.min(10, lay.cell * 0.42));
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  if (lay.cell >= 11) {
    ctx.fillStyle = textColor;
    ctx.font = `bold ${Math.round(r * 1.15)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, cy + 0.5);
  }
}

function renderCaveCanvas(canvas: HTMLCanvasElement, frame: MazeTraceFrame): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_SIZE, CANVAS_SIZE);
  if (ctx === null) return;
  const pal = buildPalette(canvas);
  const lay = computeLayout(frame);
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  drawTerrainCells(ctx, frame, lay, pal);
  if (frame.mode === 'fastest-rescue' && frame.pathSteps.length > 0) {
    drawRescueTrail(ctx, frame.pathSteps, lay, pal);
    const active = frame.activeStep!;
    drawMarker(ctx, active.x, active.y, lay, pal.tools[active.tool] ?? pal.gold, '*', pal.surface);
  }
  const { spec } = frame.grid;
  drawMarker(ctx, 0, 0, lay, pal.ok, 'M', pal.surface);
  drawMarker(ctx, spec.targetX, spec.targetY, lay, pal.gold, 'T', pal.surface);
}

/** HiDPI Canvas 2D renderer for Day 22 terrain risk scans and 3-tool rescue paths. */
export function ModeMazeCanvas({ frame }: { readonly frame: MazeTraceFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderCaveCanvas(canvasRef.current, frame);
  }, [frame]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Cave region map ${frame.grid.width} by ${frame.grid.height}`}
      style={{
        width: '100%',
        maxWidth: `${CANVAS_SIZE}px`,
        aspectRatio: '1 / 1',
        border: '1px solid var(--border)',
        borderRadius: '8px',
        background: 'var(--bg)',
        display: 'block',
      }}
    />
  );
}
