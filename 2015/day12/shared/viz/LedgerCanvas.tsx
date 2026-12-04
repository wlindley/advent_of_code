import { useEffect, useRef } from 'react';
import { mixRgb, parseCssRgb, prepareHiDpiCanvas, resolveCanvasTheme, type CanvasTheme } from '../../../../shared/viz/canvasTokens';
import type { LedgerTraceStep } from '../types';

const CANVAS_W = 640;
const CANVAS_H = 240;
const PLOT = { l: 56, r: 20, t: 22, b: 26, w: 564, h: 192 } as const;
const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';

interface ChartBounds { readonly minY: number; readonly maxY: number; readonly maxIndex: number; }

function computeBounds(steps: readonly LedgerTraceStep[]): ChartBounds {
  let minY = 0;
  let maxY = 0;
  for (const step of steps) {
    if (step.runningSum < minY) minY = step.runningSum;
    if (step.runningSum > maxY) maxY = step.runningSum;
  }
  const pad = Math.ceil(Math.max(1, maxY - minY) * 0.08);
  return {
    minY: minY === maxY ? minY - 1 : minY - (minY < 0 ? pad : 0),
    maxY: minY === maxY ? maxY + 1 : maxY + pad,
    maxIndex: Math.max(1, steps.length - 1),
  };
}

function mapX(index: number, maxIndex: number): number {
  return PLOT.l + (index / maxIndex) * PLOT.w;
}

function mapY(value: number, bounds: ChartBounds): number {
  return PLOT.t + ((bounds.maxY - value) / Math.max(1, bounds.maxY - bounds.minY)) * PLOT.h;
}

function drawAxesAndBaseline(ctx: CanvasRenderingContext2D, bounds: ChartBounds, theme: CanvasTheme): void {
  const levels = Array.from(new Set([bounds.maxY, 0, bounds.minY]));
  ctx.font = `11px ${MONO_FONT}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'right';
  for (const level of levels) {
    const y = mapY(level, bounds);
    ctx.save();
    ctx.strokeStyle = level === 0 ? theme.muted : theme.border;
    ctx.lineWidth = level === 0 ? 1.4 : 1;
    if (level !== 0) ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(PLOT.l, y);
    ctx.lineTo(PLOT.l + PLOT.w, y);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = level === 0 ? theme.text : theme.muted;
    ctx.fillText(level.toLocaleString(), PLOT.l - 8, y);
  }
}

function drawPrunedMarkers(
  ctx: CanvasRenderingContext2D, steps: readonly LedgerTraceStep[], activeIdx: number, bounds: ChartBounds, theme: CanvasTheme,
): void {
  for (let i = 0; i < steps.length; i += 1) {
    if (steps[i]!.kind !== 'pruned-object') continue;
    const x = mapX(i, bounds.maxIndex);
    ctx.save();
    ctx.strokeStyle = theme.err;
    ctx.lineWidth = i <= activeIdx ? 1.6 : 1;
    ctx.globalAlpha = i <= activeIdx ? 0.75 : 0.28;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(x, PLOT.t);
    ctx.lineTo(x, PLOT.t + PLOT.h);
    ctx.stroke();
    ctx.restore();
  }
}

function traceCurvePoints(ctx: CanvasRenderingContext2D, steps: readonly LedgerTraceStep[], count: number, bounds: ChartBounds): void {
  for (let i = 0; i < count; i += 1) {
    const x = mapX(i, bounds.maxIndex);
    const y = mapY(steps[i]!.runningSum, bounds);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
}

function drawActiveFill(
  ctx: CanvasRenderingContext2D, steps: readonly LedgerTraceStep[], activeIdx: number, bounds: ChartBounds, theme: CanvasTheme,
): void {
  if (activeIdx < 1) return;
  const [r, g, b] = mixRgb(parseCssRgb(theme.surface, [255, 255, 255]), parseCssRgb(theme.accent, [9, 105, 218]), 0.16);
  const zeroY = mapY(0, bounds);
  ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
  ctx.beginPath();
  ctx.moveTo(mapX(0, bounds.maxIndex), zeroY);
  traceCurvePoints(ctx, steps, activeIdx + 1, bounds);
  ctx.lineTo(mapX(activeIdx, bounds.maxIndex), zeroY);
  ctx.closePath();
  ctx.fill();
}

function drawSumSeries(
  ctx: CanvasRenderingContext2D, steps: readonly LedgerTraceStep[], activeIdx: number, bounds: ChartBounds, theme: CanvasTheme,
): void {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  traceCurvePoints(ctx, steps, steps.length, bounds);
  ctx.stroke();
  drawActiveFill(ctx, steps, activeIdx, bounds, theme);
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  traceCurvePoints(ctx, steps, activeIdx + 1, bounds);
  ctx.stroke();
  ctx.restore();
}

function drawActiveCursor(
  ctx: CanvasRenderingContext2D, step: LedgerTraceStep, activeIdx: number, bounds: ChartBounds, theme: CanvasTheme,
): void {
  const x = mapX(activeIdx, bounds.maxIndex);
  const y = mapY(step.runningSum, bounds);
  ctx.save();
  ctx.strokeStyle = theme.gold;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x, PLOT.t);
  ctx.lineTo(x, PLOT.t + PLOT.h);
  ctx.stroke();
  ctx.fillStyle = step.kind === 'pruned-object' ? theme.err : theme.ok;
  ctx.strokeStyle = theme.surface;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function renderLedgerCanvas(canvas: HTMLCanvasElement, steps: readonly LedgerTraceStep[], activeIdx: number): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null || steps.length === 0) return;
  const theme = resolveCanvasTheme(canvas);
  const bounds = computeBounds(steps);
  const clampedIdx = Math.max(0, Math.min(activeIdx, steps.length - 1));
  const activeStep = steps[clampedIdx]!;
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawAxesAndBaseline(ctx, bounds, theme);
  drawPrunedMarkers(ctx, steps, clampedIdx, bounds, theme);
  drawSumSeries(ctx, steps, clampedIdx, bounds, theme);
  drawActiveCursor(ctx, activeStep, clampedIdx, bounds, theme);
  ctx.fillStyle = theme.muted;
  ctx.font = `11px ${MONO_FONT}`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText('event 1', PLOT.l, CANVAS_H - 18);
  ctx.textAlign = 'right';
  ctx.fillText(`event ${activeStep.totalEvents.toLocaleString()}`, PLOT.l + PLOT.w, CANVAS_H - 18);
}

export interface LedgerCanvasProps { readonly steps: readonly LedgerTraceStep[]; readonly activeStepIndex: number; }

/** HiDPI Canvas 2D running-sum profile and pruned-object marker chart for AoC 2015 Day 12. */
export function LedgerCanvas({ steps, activeStepIndex }: LedgerCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderLedgerCanvas(canvasRef.current, steps, activeStepIndex);
  }, [steps, activeStepIndex]);
  const active = steps[activeStepIndex] ?? steps[0];
  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Running accounting sum chart at event ${active ? active.eventIndex + 1 : 0}, sum ${active?.runningSum ?? 0}`}
      style={{ width: '100%', maxWidth: `${CANVAS_W}px`, aspectRatio: `${CANVAS_W} / ${CANVAS_H}`, display: 'block', borderRadius: '8px', border: '1px solid var(--border)' }}
    />
  );
}
