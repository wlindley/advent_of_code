import { useEffect, useRef } from 'react';
import {
  mixRgb, parseCssRgb, prepareHiDpiCanvas, resolveCanvasTheme,
  type CanvasTheme, type RgbTuple,
} from '../../../../shared/viz/canvasTokens';
import type { ContainerCountingPolicy, EggnogTraceStep } from '../index';

const CANVAS_W = 660;
const CANVAS_H = 296;
const PAD_X = 16;
const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';

function tint(baseCss: string, targetCss: string, fallback: RgbTuple, amount: number): string {
  const [r, g, b] = mixRgb(parseCssRgb(baseCss, [255, 255, 255]), parseCssRgb(targetCss, fallback), amount);
  return `rgb(${r}, ${g}, ${b})`;
}

function drawHeader(
  ctx: CanvasRenderingContext2D, step: EggnogTraceStep, totalSteps: number, theme: CanvasTheme,
): void {
  const addedLabel = step.addedCapacity === null ? 'INITIAL (0 CONTAINERS)' : `ADDED +${step.addedCapacity} L`;
  ctx.save();
  ctx.font = `700 11px ${MONO_FONT}`;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = theme.text;
  ctx.textAlign = 'left';
  ctx.fillText(`FRAME ${step.stepIndex + 1} / ${totalSteps} · ${addedLabel}`, PAD_X, 18);
  ctx.fillStyle = theme.muted;
  ctx.textAlign = 'right';
  ctx.fillText(`CONTAINERS ${step.containersProcessed} / ${step.totalContainers} · TARGET ${step.targetLiters} L`, CANVAS_W - PAD_X, 18);
  ctx.strokeStyle = theme.border;
  ctx.beginPath();
  ctx.moveTo(PAD_X, 32);
  ctx.lineTo(CANVAS_W - PAD_X, 32);
  ctx.stroke();
  ctx.restore();
}

function drawPanelFrame(
  ctx: CanvasRenderingContext2D, title: string, x: number, y: number, w: number, h: number, theme: CanvasTheme,
): void {
  ctx.font = `600 11px ${MONO_FONT}`;
  ctx.fillStyle = theme.muted;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, x, y - 12);
  ctx.fillStyle = theme.surface;
  ctx.strokeStyle = theme.border;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
}

function drawHistogramBar(
  ctx: CanvasRenderingContext2D,
  k: number,
  ways: number,
  maxWays: number,
  countCols: number,
  isMin: boolean,
  policy: ContainerCountingPolicy,
  theme: CanvasTheme,
): void {
  const [x0, y0, w, h] = [PAD_X, 62, 304, 212];
  const slotW = (w - 20) / Math.max(1, countCols);
  const barW = Math.max(3, Math.min(26, slotW - 3));
  const barH = ways > 0 ? Math.max(4, (ways / maxWays) * (h - 46)) : 0;
  const bx = x0 + 10 + k * slotW + (slotW - barW) / 2;
  const by = y0 + h - 22 - barH;
  if (barH > 0) {
    const accent = isMin ? theme.gold : theme.accent;
    const fallback: RgbTuple = isMin ? [154, 103, 0] : [9, 105, 218];
    ctx.fillStyle = tint(theme.surface, accent, fallback, isMin || policy.mode === 'part1' ? 0.85 : 0.45);
    ctx.fillRect(bx, by, barW, barH);
    if (slotW >= 18) {
      ctx.fillStyle = isMin ? theme.gold : theme.text;
      ctx.font = `700 10px ${MONO_FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(String(ways), bx + barW / 2, by - 8);
    }
  }
  if (countCols <= 14 || k % Math.ceil(countCols / 10) === 0 || isMin) {
    ctx.fillStyle = isMin ? theme.gold : theme.muted;
    ctx.font = `${isMin ? 700 : 500} 10px ${MONO_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(k), bx + barW / 2, y0 + h - 10);
  }
}

function drawBarHistogram(
  ctx: CanvasRenderingContext2D, step: EggnogTraceStep, policy: ContainerCountingPolicy, theme: CanvasTheme,
): void {
  const { waysByCount, minContainerCount } = step.snapshot;
  const maxWays = Math.max(1, ...waysByCount);
  const countCols = waysByCount.length;
  ctx.save();
  drawPanelFrame(ctx, 'COMBINATIONS BY CONTAINER COUNT (k)', PAD_X, 62, 304, 212, theme);
  for (let k = 0; k < countCols; k += 1) {
    const ways = waysByCount[k]!;
    drawHistogramBar(ctx, k, ways, maxWays, countCols, minContainerCount === k && ways > 0, policy, theme);
  }
  ctx.restore();
}

function drawVolumeSparkline(
  ctx: CanvasRenderingContext2D, step: EggnogTraceStep, theme: CanvasTheme,
): void {
  const [x0, y0, w, h] = [338, 62, CANVAS_W - PAD_X - 338, 212];
  const { waysByVolume } = step.snapshot;
  const maxVol = Math.max(1, waysByVolume.length - 1);
  const maxWays = Math.max(1, ...waysByVolume);
  const [plotW, plotH] = [w - 24, h - 44];
  ctx.save();
  drawPanelFrame(ctx, `VOLUME REACHABILITY (0..${step.targetLiters} L)`, x0, y0, w, h, theme);
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let v = 0; v < waysByVolume.length; v += 1) {
    const px = x0 + 12 + (waysByVolume.length > 1 ? (v / maxVol) * plotW : plotW / 2);
    const py = y0 + h - 22 - (waysByVolume[v]! / maxWays) * plotH;
    if (v === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  drawSparklineLabels(ctx, step, waysByVolume[step.targetLiters] ?? 0, maxWays, waysByVolume.length > 1, theme);
  ctx.restore();
}

function drawSparklineLabels(
  ctx: CanvasRenderingContext2D, step: EggnogTraceStep, targetVal: number, maxWays: number, hasRange: boolean, theme: CanvasTheme,
): void {
  const [x0, y0, w, h] = [338, 62, CANVAS_W - PAD_X - 338, 212];
  const [plotW, plotH] = [w - 24, h - 44];
  const tx = x0 + 12 + (hasRange ? plotW : plotW / 2);
  const ty = y0 + h - 22 - (targetVal / maxWays) * plotH;
  ctx.fillStyle = targetVal > 0 ? theme.gold : theme.muted;
  ctx.beginPath();
  ctx.arc(tx, ty, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = `700 10px ${MONO_FONT}`;
  ctx.fillStyle = theme.text;
  ctx.textAlign = 'right';
  ctx.fillText(`Peak ${maxWays.toLocaleString()} · @${step.targetLiters}L: ${targetVal.toLocaleString()}`, x0 + w - 10, y0 + 14);
  ctx.fillStyle = theme.muted;
  ctx.textAlign = 'left';
  ctx.fillText('0 L', x0 + 12, y0 + h - 10);
  ctx.textAlign = 'right';
  ctx.fillText(`${step.targetLiters} L`, x0 + w - 12, y0 + h - 10);
}

export interface EggnogDpCanvasProps {
  readonly step: EggnogTraceStep;
  readonly totalSteps: number;
  readonly policy: ContainerCountingPolicy;
}

/** HiDPI Canvas 2D visualization of container-count histogram and volume-reachability sparkline. */
export function EggnogDpCanvas({ step, totalSteps, policy }: EggnogDpCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) return;
    const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
    if (ctx === null) return;
    const theme = resolveCanvasTheme(canvas);
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    drawHeader(ctx, step, totalSteps, theme);
    drawBarHistogram(ctx, step, policy, theme);
    drawVolumeSparkline(ctx, step, theme);
  }, [step, totalSteps, policy]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Eggnog DP histogram and volume sparkline at frame ${step.stepIndex + 1} of ${totalSteps}`}
      style={{
        width: '100%', maxWidth: `${CANVAS_W}px`, aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        display: 'block', borderRadius: '8px', border: '1px solid var(--border)',
      }}
    />
  );
}
