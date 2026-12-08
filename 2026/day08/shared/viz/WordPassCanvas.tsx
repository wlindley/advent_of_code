import { useEffect, useRef } from 'react';
import { formatCompactBigInt } from '../../../../shared/core';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
  type RgbTuple,
} from '../../../../shared/viz';
import type { WordPassTraceStep } from '../index';

const CANVAS_WIDTH = 560;
const CANVAS_HEIGHT = 330;

export interface WordPassCanvasProps {
  readonly step: WordPassTraceStep;
}

function rgbCss(rgb: RgbTuple): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function stripLayout(count: number, boxMax: number): { startX: number; stepX: number; boxW: number } {
  const usable = CANVAS_WIDTH - 48;
  const stepX = Math.min(boxMax + 6, usable / Math.max(1, count));
  const boxW = Math.max(12, Math.min(boxMax, stepX - 4));
  const totalW = count * stepX - (stepX - boxW);
  return { startX: (CANVAS_WIDTH - totalW) / 2, stepX, boxW };
}

interface StripOpts {
  readonly letters: string;
  readonly totalSlots: number;
  readonly activeIdx: number;
  readonly y: number;
  readonly boxMax: number;
  readonly accentColor: string;
}

function drawLetterStrip(ctx: CanvasRenderingContext2D, opts: StripOpts, theme: CanvasTheme): number {
  const { startX, stepX, boxW } = stripLayout(opts.totalSlots, opts.boxMax);
  ctx.font = '600 13px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < opts.totalSlots; i += 1) {
    const x = startX + i * stepX;
    const ch = i < opts.letters.length ? opts.letters[i]! : '';
    const active = i === opts.activeIdx;
    ctx.fillStyle = active ? theme.gold : ch ? theme.surface : theme.bg;
    ctx.strokeStyle = active ? theme.gold : ch ? opts.accentColor : theme.border;
    ctx.lineWidth = active ? 2 : 1;
    ctx.fillRect(x, opts.y, boxW, 28);
    ctx.strokeRect(x, opts.y, boxW, 28);
    if (ch) {
      ctx.fillStyle = active ? '#ffffff' : theme.text;
      ctx.fillText(ch, x + boxW / 2, opts.y + 14.5);
    }
  }
  return startX + opts.activeIdx * stepX + boxW / 2;
}

function drawDirectConnector(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

function drawHopSegment(
  ctx: CanvasRenderingContext2D,
  from: readonly [number, number],
  to: readonly [number, number],
  color: string,
  label: string,
  theme: CanvasTheme,
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(from[0], from[1]);
  ctx.lineTo(to[0], to[1]);
  ctx.stroke();
  ctx.fillStyle = theme.surface;
  ctx.beginPath();
  ctx.arc(to[0], to[1], 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = theme.text;
  const alignRight = to[0] > CANVAS_WIDTH * 0.56;
  ctx.textAlign = alignRight ? 'right' : 'left';
  ctx.fillText(label, to[0] + (alignRight ? -10 : 10), to[1]);
}

function drawLadderNodes(ctx: CanvasRenderingContext2D, step: WordPassTraceStep, seedX: number, passX: number, theme: CanvasTheme): void {
  const hops = step.lineage.hops;
  const topY = 74;
  const bottomY = 264;
  if (hops.length === 0) return drawDirectConnector(ctx, passX, bottomY, seedX, topY - 12, theme.gold);
  const accentRgb = parseCssRgb(theme.accent, [9, 105, 218]);
  const okRgb = parseCssRgb(theme.ok, [26, 127, 55]);
  const maxShow = Math.min(hops.length, 6);
  ctx.font = '500 11px monospace';
  ctx.textBaseline = 'middle';
  let prev: readonly [number, number] = [passX, bottomY];
  for (let k = 0; k < maxShow; k += 1) {
    const hop = hops[k]!;
    const t = (k + 1) / (maxShow + 1);
    const cur: readonly [number, number] = [passX + (seedX - passX) * t, bottomY - t * (bottomY - topY)];
    const label = `Step ${formatCompactBigInt(hop.step)}: #${formatCompactBigInt(hop.pos)} → #${formatCompactBigInt(hop.parentPos)}`;
    drawHopSegment(ctx, prev, cur, rgbCss(mixRgb(accentRgb, okRgb, t)), label, theme);
    prev = cur;
  }
  drawDirectConnector(ctx, prev[0], prev[1], seedX, topY - 12, theme.gold);
}

function drawScene(canvas: HTMLCanvasElement, step: WordPassTraceStep): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = theme.muted;
  ctx.font = '600 11px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`Seed (${step.seed.length} chars)`, 16, 10);
  ctx.fillText(`Password (${step.totalChars} chars)`, 16, 308);
  const seedX = drawLetterStrip(ctx, { letters: step.seed, totalSlots: step.seed.length, activeIdx: step.lineage.seedIndex, y: 30, boxMax: 32, accentColor: theme.ok }, theme);
  const passX = drawLetterStrip(ctx, { letters: step.passwordSoFar, totalSlots: step.totalChars, activeIdx: step.charIndex, y: 270, boxMax: 28, accentColor: theme.accent }, theme);
  drawLadderNodes(ctx, step, seedX, passX, theme);
}

/** HiDPI Canvas 2D renderer showing O(log log p) backward lineage from password to seed. */
export function WordPassCanvas({ step }: WordPassCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas !== null) drawScene(canvas, step);
  }, [step]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', alignItems: 'center' }}>
      <canvas
        ref={canvasRef}
        style={{ width: `${CANVAS_WIDTH}px`, maxWidth: '100%', height: 'auto', borderRadius: '8px', border: '1px solid var(--border)' }}
        aria-label="Word pass backward resolution canvas"
      />
      <span className="eyebrow">Backward Slice Lineage · Gold = Active Target & Origin Seed Letter</span>
    </div>
  );
}
