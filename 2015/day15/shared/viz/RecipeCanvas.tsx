import { useEffect, useRef } from 'react';
import {
  mixRgb, parseCssRgb, prepareHiDpiCanvas, resolveCanvasTheme,
  type CanvasTheme, type RgbTuple,
} from '../../../../shared/viz/canvasTokens';
import type { RecipeTraceStep } from '../index';

const CANVAS_W = 660;
const CANVAS_H = 292;
const PAD_X = 16;
const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const PALETTE: readonly RgbTuple[] = [[9, 105, 218], [26, 127, 55], [154, 103, 0], [191, 135, 0], [207, 34, 46]];

function tint(baseCss: string, targetCss: string, fallback: RgbTuple, amount: number): string {
  const [r, g, b] = mixRgb(parseCssRgb(baseCss, [255, 255, 255]), parseCssRgb(targetCss, fallback), amount);
  return `rgb(${r}, ${g}, ${b})`;
}

function drawHeader(ctx: CanvasRenderingContext2D, step: RecipeTraceStep, total: number, theme: CanvasTheme): void {
  ctx.save();
  ctx.font = `700 11px ${MONO_FONT}`;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = theme.text;
  ctx.textAlign = 'left';
  ctx.fillText(`MILESTONE ${step.stepIndex + 1} / ${total}`, PAD_X, 18);
  ctx.fillStyle = theme.muted;
  ctx.textAlign = 'right';
  ctx.fillText(`TESTED ${step.recipesTested.toLocaleString()} / ${step.totalCompositions.toLocaleString()}`, CANVAS_W - PAD_X, 18);
  ctx.strokeStyle = theme.border;
  ctx.beginPath();
  ctx.moveTo(PAD_X, 32);
  ctx.lineTo(CANVAS_W - PAD_X, 32);
  ctx.stroke();
  ctx.restore();
}

function drawRatioBar(ctx: CanvasRenderingContext2D, step: RecipeTraceStep, totalTsp: number, theme: CanvasTheme): void {
  const barW = CANVAS_W - PAD_X * 2;
  const colors = [theme.accent, theme.ok, theme.gold, theme.warn, theme.err];
  ctx.save();
  ctx.font = `600 11px ${MONO_FONT}`;
  ctx.fillStyle = theme.muted;
  ctx.fillText(`TEASPOON ALLOCATION (${totalTsp} tsp)`, PAD_X, 49);
  ctx.fillStyle = theme.surface;
  ctx.strokeStyle = theme.border;
  ctx.fillRect(PAD_X, 58, barW, 24);
  ctx.strokeRect(PAD_X, 58, barW, 24);
  let x = PAD_X;
  step.evaluation.amounts.forEach((amt, idx) => {
    const w = totalTsp > 0 ? (amt / totalTsp) * barW : 0;
    if (w <= 0) return;
    ctx.fillStyle = tint(theme.surface, colors[idx % colors.length]!, PALETTE[idx % 5]!, 0.78);
    ctx.fillRect(x, 59, w, 22);
    if (w >= 46) {
      ctx.fillStyle = theme.surface;
      ctx.font = `700 11px ${MONO_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${amt}t`, x + w / 2, 70);
    }
    x += w;
  });
  ctx.restore();
}

function drawLegend(ctx: CanvasRenderingContext2D, step: RecipeTraceStep, theme: CanvasTheme): void {
  const colors = [theme.accent, theme.ok, theme.gold, theme.warn, theme.err];
  const colW = Math.min(156, (CANVAS_W - PAD_X * 2) / Math.max(1, step.ingredientNames.length));
  ctx.save();
  ctx.font = `600 11px ${MONO_FONT}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  step.ingredientNames.forEach((name, idx) => {
    const x = PAD_X + (idx % 4) * colW;
    const y = 98 + Math.floor(idx / 4) * 18;
    ctx.fillStyle = colors[idx % colors.length]!;
    ctx.fillRect(x, y - 4, 8, 8);
    ctx.fillStyle = theme.text;
    ctx.fillText(`${name}: ${step.evaluation.amounts[idx] ?? 0} tsp`, x + 13, y);
  });
  ctx.restore();
}

function drawFactors(ctx: CanvasRenderingContext2D, step: RecipeTraceStep, theme: CanvasTheme): void {
  const rows: readonly [string, number, string][] = [
    ['Capacity', step.evaluation.capacity, theme.accent], ['Durability', step.evaluation.durability, theme.ok],
    ['Flavor', step.evaluation.flavor, theme.gold], ['Texture', step.evaluation.texture, theme.warn],
  ];
  const maxVal = Math.max(1, ...rows.map((r) => r[1]));
  ctx.save();
  ctx.font = `600 11px ${MONO_FONT}`;
  ctx.fillStyle = theme.muted;
  ctx.fillText('SCORE FACTORS', PAD_X, 148);
  rows.forEach(([label, val, color], idx) => {
    const y = 166 + idx * 28;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = theme.text;
    ctx.fillText(label, PAD_X, y + 6);
    ctx.fillStyle = theme.surface;
    ctx.strokeStyle = theme.border;
    ctx.fillRect(92, y, 165, 13);
    ctx.strokeRect(92, y, 165, 13);
    ctx.fillStyle = tint(theme.surface, color, [9, 105, 218], 0.72);
    ctx.fillRect(93, y + 1, Math.max(0, (val / maxVal) * 163), 11);
    ctx.textAlign = 'right';
    ctx.fillStyle = val === 0 ? theme.err : theme.text;
    ctx.fillText(String(val), 308, y + 6);
  });
  ctx.restore();
}

function drawSparkline(
  ctx: CanvasRenderingContext2D, steps: readonly RecipeTraceStep[], activeIdx: number, theme: CanvasTheme,
): void {
  const [x0, y0, w, h] = [336, 162, CANVAS_W - PAD_X - 336, 104];
  const maxScore = Math.max(1, steps[steps.length - 1]?.evaluation.score ?? 1);
  const pointX = (i: number) => x0 + 8 + (steps.length > 1 ? (i / (steps.length - 1)) * (w - 16) : (w - 16) / 2);
  const pointY = (i: number) => y0 + h - 8 - (steps[i]!.evaluation.score / maxScore) * (h - 16);
  ctx.save();
  ctx.font = `600 11px ${MONO_FONT}`;
  ctx.fillStyle = theme.muted;
  ctx.fillText('BEST SCORE PROGRESSION', x0, 148);
  ctx.fillStyle = theme.surface;
  ctx.strokeStyle = theme.border;
  ctx.fillRect(x0, y0, w, h);
  ctx.strokeRect(x0, y0, w, h);
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= activeIdx; i += 1) {
    if (i === 0) ctx.moveTo(pointX(i), pointY(i));
    else ctx.lineTo(pointX(i), pointY(i));
  }
  ctx.stroke();
  ctx.fillStyle = theme.gold;
  ctx.beginPath();
  ctx.arc(pointX(activeIdx), pointY(activeIdx), 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export interface RecipeCanvasProps {
  readonly steps: readonly RecipeTraceStep[];
  readonly activeIndex: number;
  readonly totalTeaspoons: number;
}

/** HiDPI Canvas 2D chart for cookie teaspoon ratios, factor bars, and score sparkline. */
export function RecipeCanvas({ steps, activeIndex, totalTeaspoons }: RecipeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const step = steps[activeIndex];
    if (canvas === null || step === undefined) return;
    const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
    if (ctx === null) return;
    const theme = resolveCanvasTheme(canvas);
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    drawHeader(ctx, step, steps.length, theme);
    drawRatioBar(ctx, step, totalTeaspoons, theme);
    drawLegend(ctx, step, theme);
    drawFactors(ctx, step, theme);
    drawSparkline(ctx, steps, activeIndex, theme);
  }, [steps, activeIndex, totalTeaspoons]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Cookie recipe optimization milestone ${activeIndex + 1} of ${steps.length}`}
      style={{
        width: '100%', maxWidth: `${CANVAS_W}px`, aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        display: 'block', borderRadius: '8px', border: '1px solid var(--border)',
      }}
    />
  );
}
