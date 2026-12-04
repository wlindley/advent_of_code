import { useEffect, useRef } from 'react';
import { mixRgb, parseCssRgb, prepareHiDpiCanvas, resolveCanvasTheme, type CanvasTheme } from '../../../../shared/viz/canvasTokens';
import type { HouseRecordStep } from '../types';

const WIDTH = 560;
const HEIGHT = 230;
const PAD = { left: 66, right: 18, top: 20, bottom: 30 };
const PLOT_W = WIDTH - PAD.left - PAD.right;
const PLOT_H = HEIGHT - PAD.top - PAD.bottom;

interface PlotBounds {
  readonly maxHouse: number;
  readonly maxPresents: number;
}

const mapX = (house: number, maxHouse: number): number => PAD.left + (house / maxHouse) * PLOT_W;
const mapY = (presents: number, maxPresents: number): number =>
  PAD.top + PLOT_H - (presents / maxPresents) * PLOT_H;

function computeBounds(steps: readonly HouseRecordStep[]): PlotBounds {
  const maxHouse = Math.max(1, steps[steps.length - 1]?.houseNumber ?? 1);
  const maxPresents = steps.reduce((best, s) => Math.max(best, s.presents, s.targetPresents), 1);
  return { maxHouse, maxPresents };
}

function drawTargetAndGrid(ctx: CanvasRenderingContext2D, bounds: PlotBounds, targetPresents: number, theme: CanvasTheme): void {
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.strokeRect(PAD.left, PAD.top, PLOT_W, PLOT_H);
  const targetY = mapY(targetPresents, bounds.maxPresents);
  ctx.save();
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = theme.gold;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(PAD.left, targetY);
  ctx.lineTo(PAD.left + PLOT_W, targetY);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = theme.gold;
  ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillText(`Target ${targetPresents.toLocaleString()}`, PAD.left + 6, Math.max(PAD.top + 12, targetY - 3));
}

function traceStaircasePath(ctx: CanvasRenderingContext2D, steps: readonly HouseRecordStep[], endIndex: number, bounds: PlotBounds): void {
  const first = steps[0]!;
  ctx.beginPath();
  ctx.moveTo(mapX(0, bounds.maxHouse), mapY(0, bounds.maxPresents));
  ctx.lineTo(mapX(first.houseNumber, bounds.maxHouse), mapY(0, bounds.maxPresents));
  for (let i = 0; i <= endIndex; i += 1) {
    const step = steps[i]!;
    const x = mapX(step.houseNumber, bounds.maxHouse);
    const y = mapY(step.presents, bounds.maxPresents);
    if (i > 0) ctx.lineTo(x, mapY(steps[i - 1]!.presents, bounds.maxPresents));
    ctx.lineTo(x, y);
  }
}

function drawStaircases(ctx: CanvasRenderingContext2D, steps: readonly HouseRecordStep[], activeIndex: number, bounds: PlotBounds, theme: CanvasTheme): void {
  const surfaceRgb = parseCssRgb(theme.surface, [255, 255, 255]);
  const borderRgb = parseCssRgb(theme.border, [208, 215, 222]);
  const [ghostR, ghostG, ghostB] = mixRgb(surfaceRgb, borderRgb, 0.7);
  ctx.strokeStyle = `rgb(${ghostR}, ${ghostG}, ${ghostB})`;
  ctx.lineWidth = 1.5;
  traceStaircasePath(ctx, steps, steps.length - 1, bounds);
  ctx.stroke();

  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 2.25;
  traceStaircasePath(ctx, steps, activeIndex, bounds);
  ctx.stroke();
}

function drawRecordDots(
  ctx: CanvasRenderingContext2D,
  steps: readonly HouseRecordStep[],
  activeIndex: number,
  bounds: PlotBounds,
  theme: CanvasTheme,
): void {
  for (let i = 0; i <= activeIndex; i += 1) {
    const s = steps[i]!;
    const cx = mapX(s.houseNumber, bounds.maxHouse);
    const cy = mapY(s.presents, bounds.maxPresents);
    const isCurrent = i === activeIndex;
    ctx.beginPath();
    ctx.arc(cx, cy, isCurrent ? 5 : 2.75, 0, Math.PI * 2);
    ctx.fillStyle = s.reachedTarget ? theme.ok : isCurrent ? theme.gold : theme.accent;
    ctx.fill();
    if (isCurrent) {
      ctx.strokeStyle = theme.surface;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
}

function drawAxisLabels(ctx: CanvasRenderingContext2D, bounds: PlotBounds, theme: CanvasTheme): void {
  ctx.fillStyle = theme.muted;
  ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(bounds.maxPresents.toLocaleString(), PAD.left - 6, PAD.top + 4);
  ctx.fillText('0', PAD.left - 6, PAD.top + PLOT_H);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('House 1', PAD.left, PAD.top + PLOT_H + 6);
  ctx.textAlign = 'right';
  ctx.fillText(`House ${bounds.maxHouse.toLocaleString()}`, PAD.left + PLOT_W, PAD.top + PLOT_H + 6);
}

function renderWaveCanvas(
  canvas: HTMLCanvasElement,
  steps: readonly HouseRecordStep[],
  activeIndex: number,
): void {
  if (steps.length === 0) return;
  const ctx = prepareHiDpiCanvas(canvas, WIDTH, HEIGHT);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  const bounds = computeBounds(steps);
  const active = steps[Math.min(activeIndex, steps.length - 1)]!;

  ctx.fillStyle = theme.surface;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  drawTargetAndGrid(ctx, bounds, active.targetPresents, theme);
  drawStaircases(ctx, steps, activeIndex, bounds, theme);
  drawRecordDots(ctx, steps, activeIndex, bounds, theme);
  drawAxisLabels(ctx, bounds, theme);
}

export interface DivisorWaveCanvasProps {
  readonly steps: readonly HouseRecordStep[];
  readonly activeIndex: number;
}

const CANVAS_STYLE = {
  width: '100%',
  maxWidth: `${WIDTH}px`,
  aspectRatio: `${WIDTH} / ${HEIGHT}`,
  display: 'block',
  borderRadius: '8px',
  border: '1px solid var(--border)',
} as const;

/** HiDPI Canvas 2D staircase chart of record-high highly composite house deliveries. */
export function DivisorWaveCanvas({ steps, activeIndex }: DivisorWaveCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderWaveCanvas(canvasRef.current, steps, activeIndex);
  }, [steps, activeIndex]);

  const active = steps[activeIndex];
  const label = active
    ? `Record house ${active.houseNumber} with ${active.presents} presents toward target ${active.targetPresents}`
    : 'Empty house delivery chart';

  return <canvas ref={canvasRef} role="img" aria-label={label} style={CANVAS_STYLE} />;
}
