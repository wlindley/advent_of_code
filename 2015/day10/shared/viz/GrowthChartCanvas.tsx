import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
} from '../../../../shared/viz';
import { CONWAY_CONSTANT, type LookAndSayStep } from '../index';

const CANVAS_W = 640;
const CANVAS_H = 240;
const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';

interface Rect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

interface SeriesPoint {
  readonly x: number;
  readonly y: number;
}

function mapPoint(round: number, val: number, total: number, min: number, max: number, inner: Rect): SeriesPoint {
  const x = inner.x + (round / Math.max(1, total)) * inner.w;
  const y = inner.y + inner.h - ((val - min) / Math.max(1e-6, max - min)) * inner.h;
  return { x, y };
}

function drawPanelFrame(ctx: CanvasRenderingContext2D, rect: Rect, title: string, theme: CanvasTheme): Rect {
  ctx.fillStyle = theme.surface;
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
  ctx.fillStyle = theme.text;
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, rect.x + 10, rect.y + 18);
  return { x: rect.x + 38, y: rect.y + 30, w: rect.w - 50, h: rect.h - 52 };
}

function strokePolyline(ctx: CanvasRenderingContext2D, pts: readonly SeriesPoint[], color: string): void {
  if (pts.length === 0) return;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
}

function drawYLabels(ctx: CanvasRenderingContext2D, inner: Rect, minText: string, maxText: string, theme: CanvasTheme): void {
  ctx.fillStyle = theme.muted;
  ctx.font = `10px ${MONO_FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText(maxText, inner.x - 4, inner.y + 8);
  ctx.fillText(minText, inner.x - 4, inner.y + inner.h);
}

function drawMarker(ctx: CanvasRenderingContext2D, pt: SeriesPoint | undefined, color: string, theme: CanvasTheme): void {
  if (pt === undefined) return;
  ctx.fillStyle = color;
  ctx.strokeStyle = theme.surface;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawLogLengthPanel(ctx: CanvasRenderingContext2D, rect: Rect, steps: readonly LookAndSayStep[], activeRound: number, theme: CanvasTheme): void {
  const inner = drawPanelFrame(ctx, rect, 'log10(Sequence Length) by Round', theme);
  const logs = steps.map((s) => Math.log10(Math.max(1, s.length)));
  const minLog = Math.min(...logs);
  const maxLog = Math.max(minLog + 0.5, ...logs);
  const total = Math.max(1, steps[steps.length - 1]?.totalRounds ?? 1);
  const pts = steps.map((s, i) => mapPoint(s.round, logs[i]!, total, minLog, maxLog, inner));
  const [r, g, b] = mixRgb(parseCssRgb(theme.surface, [255, 255, 255]), parseCssRgb(theme.accent, [9, 105, 218]), 0.14);

  ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
  ctx.beginPath();
  ctx.moveTo(pts[0]!.x, inner.y + inner.h);
  pts.forEach((p) => ctx.lineTo(p.x, p.y));
  ctx.lineTo(pts[pts.length - 1]!.x, inner.y + inner.h);
  ctx.closePath();
  ctx.fill();
  strokePolyline(ctx, pts, theme.accent);
  drawYLabels(ctx, inner, minLog.toFixed(1), maxLog.toFixed(1), theme);
  const activeIdx = steps.findIndex((s) => s.round === activeRound);
  drawMarker(ctx, activeIdx >= 0 ? pts[activeIdx] : undefined, theme.accent, theme);
}

function drawConwayReference(ctx: CanvasRenderingContext2D, inner: Rect, minR: number, maxR: number, theme: CanvasTheme): void {
  const y = mapPoint(0, CONWAY_CONSTANT, 1, minR, maxR, inner).y;
  ctx.save();
  ctx.strokeStyle = theme.gold;
  ctx.lineWidth = 1.4;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(inner.x, y);
  ctx.lineTo(inner.x + inner.w, y);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = theme.gold;
  ctx.font = `600 10px ${MONO_FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText('λ=1.304', inner.x + inner.w, Math.max(inner.y + 10, y - 4));
}

function drawGrowthRatioPanel(ctx: CanvasRenderingContext2D, rect: Rect, steps: readonly LookAndSayStep[], activeRound: number, theme: CanvasTheme): void {
  const inner = drawPanelFrame(ctx, rect, 'Growth Ratio vs Conway λ ≈ 1.3036', theme);
  const ratios = steps.filter((s): s is LookAndSayStep & { readonly growthRatio: number } => s.growthRatio !== null);
  const vals = ratios.map((s) => s.growthRatio);
  const minR = Math.min(CONWAY_CONSTANT - 0.15, ...vals, 1.0);
  const maxR = Math.max(CONWAY_CONSTANT + 0.15, ...vals, 1.6);
  const total = Math.max(1, steps[steps.length - 1]?.totalRounds ?? 1);
  const pts = ratios.map((s) => mapPoint(s.round, s.growthRatio, total, minR, maxR, inner));

  drawConwayReference(ctx, inner, minR, maxR, theme);
  strokePolyline(ctx, pts, theme.ok);
  drawYLabels(ctx, inner, minR.toFixed(2), maxR.toFixed(2), theme);
  const activeIdx = ratios.findIndex((s) => s.round === activeRound);
  drawMarker(ctx, activeIdx >= 0 ? pts[activeIdx] : undefined, theme.ok, theme);
}

/** HiDPI Canvas 2D chart plotting log-length growth and convergence to Conway's constant. */
export function GrowthChartCanvas({ steps, activeRound }: { readonly steps: readonly LookAndSayStep[]; readonly activeRound: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null || steps.length === 0) return;
    const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
    if (ctx === null) return;
    const theme = resolveCanvasTheme(canvas);
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    drawLogLengthPanel(ctx, { x: 8, y: 8, w: 304, h: 224 }, steps, activeRound, theme);
    drawGrowthRatioPanel(ctx, { x: 328, y: 8, w: 304, h: 224 }, steps, activeRound, theme);
  }, [steps, activeRound]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', maxWidth: `${CANVAS_W}px`, height: 'auto', borderRadius: '8px', border: '1px solid var(--border)' }}
      aria-label="Look-and-Say sequence length growth and Conway constant convergence chart"
    />
  );
}
