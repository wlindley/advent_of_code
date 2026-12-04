import { useEffect, useRef } from 'react';
import { formatCompactBigInt } from '../../../../shared/core';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
} from '../../../../shared/viz';
import type { ExecutionTraceFrame } from '../index';

export interface TuringLockCanvasProps {
  readonly frame: ExecutionTraceFrame;
  readonly stepIndex: number;
  readonly aSeries: readonly number[];
  readonly peakA: bigint;
}

const WIDTH = 620;
const HEIGHT = 262;
const SPARK_X = 20;
const SPARK_Y = 34;
const SPARK_W = WIDTH - 40;
const SPARK_H = 92;

function tint(baseHex: string, targetHex: string, ratio: number, fallback: readonly [number, number, number]): string {
  const rgb = mixRgb(parseCssRgb(baseHex, [255, 255, 255]), parseCssRgb(targetHex, fallback), ratio);
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function formatRegDisplay(value: bigint): string {
  const full = value.toString();
  return full.length <= 14 ? full : formatCompactBigInt(value);
}

function drawBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  color: string,
  theme: CanvasTheme,
): number {
  ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
  const w = ctx.measureText(label).width + 12;
  ctx.fillStyle = tint(theme.surface, color, 0.14, [9, 105, 218]);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.fillRect(x, y, w, 18);
  ctx.strokeRect(x, y, w, 18);
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 6, y + 12);
  return x + w + 6;
}

function sparkPoint(index: number, count: number, value: number, maxY: number): readonly [number, number] {
  const px = SPARK_X + 8 + (index / count) * (SPARK_W - 16);
  const py = SPARK_Y + SPARK_H - 10 - (value / maxY) * (SPARK_H - 20);
  return [px, py];
}

function drawSparklineFrame(ctx: CanvasRenderingContext2D, peakA: bigint, theme: CanvasTheme): void {
  ctx.fillStyle = theme.bg;
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.fillRect(SPARK_X, SPARK_Y, SPARK_W, SPARK_H);
  ctx.strokeRect(SPARK_X, SPARK_Y, SPARK_W, SPARK_H);
  ctx.fillStyle = theme.muted;
  ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.fillText('Register a trajectory (log10 scale)', SPARK_X, 24);
  ctx.textAlign = 'right';
  ctx.fillText(`Peak a: ${formatRegDisplay(peakA)}`, SPARK_X + SPARK_W, 24);
}

function drawSparkline(
  ctx: CanvasRenderingContext2D,
  aSeries: readonly number[],
  stepIndex: number,
  peakA: bigint,
  theme: CanvasTheme,
): void {
  drawSparklineFrame(ctx, peakA, theme);
  const maxY = Math.max(1e-6, ...aSeries);
  const count = Math.max(1, aSeries.length - 1);
  ctx.beginPath();
  for (let i = 0; i < aSeries.length; i += 1) {
    const [px, py] = sparkPoint(i, count, aSeries[i]!, maxY);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 2;
  ctx.stroke();

  const [cx, cy] = sparkPoint(stepIndex, count, aSeries[stepIndex] ?? 0, maxY);
  ctx.strokeStyle = tint(theme.surface, theme.gold, 0.55, [154, 103, 0]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx, SPARK_Y + 4);
  ctx.lineTo(cx, SPARK_Y + SPARK_H - 4);
  ctx.stroke();
  ctx.fillStyle = theme.gold;
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawRegisterCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  name: string,
  value: bigint,
  accentColor: string,
  theme: CanvasTheme,
): void {
  const y = 142;
  ctx.fillStyle = theme.bg;
  ctx.strokeStyle = value === 1n ? theme.gold : theme.border;
  ctx.lineWidth = value === 1n ? 2 : 1;
  ctx.fillRect(x, y, 280, 102);
  ctx.strokeRect(x, y, 280, 102);
  ctx.fillStyle = theme.muted;
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(name, x + 14, y + 22);
  ctx.fillStyle = accentColor;
  ctx.font = '700 22px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(formatRegDisplay(value), x + 14, y + 54);
  const isEven = value % 2n === 0n;
  let bx = drawBadge(ctx, x + 14, y + 70, isEven ? 'EVEN (jie)' : 'ODD', isEven ? theme.ok : theme.muted, theme);
  if (value === 1n) bx = drawBadge(ctx, bx, y + 70, 'ONE (jio)', theme.gold, theme);
  if (name === 'REGISTER b') drawBadge(ctx, bx, y + 70, 'OUTPUT', theme.accent, theme);
}

/** Light-mode Canvas 2D display of Collatz log-scale trajectory and live registers a & b. */
export function TuringLockCanvas({ frame, stepIndex, aSeries, peakA }: TuringLockCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) return;
    const ctx = prepareHiDpiCanvas(canvas, WIDTH, HEIGHT);
    if (ctx === null) return;
    const theme = resolveCanvasTheme(canvas);
    ctx.fillStyle = theme.surface;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, WIDTH - 1, HEIGHT - 1);
    drawSparkline(ctx, aSeries, stepIndex, peakA, theme);
    drawRegisterCard(ctx, 20, 'REGISTER a', frame.registers.a, theme.accent, theme);
    drawRegisterCard(ctx, 320, 'REGISTER b', frame.registers.b, theme.ok, theme);
  }, [frame, stepIndex, aSeries, peakA]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', maxWidth: `${WIDTH}px`, height: 'auto', display: 'block', borderRadius: '8px' }}
      aria-label={`Turing lock state at step ${frame.step}: a=${frame.registers.a}, b=${frame.registers.b}`}
    />
  );
}
