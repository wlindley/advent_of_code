import { useEffect, useRef } from 'react';
import {
  mixRgb, parseCssRgb, prepareHiDpiCanvas, resolveCanvasTheme,
  type CanvasTheme, type RgbTuple,
} from '../../../../shared/viz/canvasTokens';
import type { JosephusFrame } from '../types';

const CANVAS_W = 600;
const CANVAS_H = 380;
const RING_R = 132;
const CENTER_X = CANVAS_W / 2;
const CENTER_Y = CANVAS_H / 2;
const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const rgbCss = (rgb: RgbTuple): string => `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;

function elfPoint(elfNumber: number, elfCount: number, radius: number): { x: number; y: number } {
  const angle = -Math.PI / 2 + (2 * Math.PI * (elfNumber - 1)) / elfCount;
  return { x: CENTER_X + radius * Math.cos(angle), y: CENTER_Y + radius * Math.sin(angle) };
}

function drawText(
  ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, font: string,
): void {
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

function drawRingArc(
  ctx: CanvasRenderingContext2D, x: number, y: number, r: number, start: number, end: number,
  stroke: string, lineWidth: number,
): void {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.arc(x, y, r, start, end);
  ctx.stroke();
}

function drawArrow(
  ctx: CanvasRenderingContext2D, from: { x: number; y: number }, to: { x: number; y: number }, color: string,
): void {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;
  const headX = to.x - (dx / len) * 12;
  const headY = to.y - (dy / len) * 12;
  const angle = Math.atan2(dy, dx);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(from.x + (dx / len) * 12, from.y + (dy / len) * 12);
  ctx.lineTo(headX, headY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(headX, headY);
  ctx.lineTo(headX - 9 * Math.cos(angle - 0.42), headY - 9 * Math.sin(angle - 0.42));
  ctx.lineTo(headX - 9 * Math.cos(angle + 0.42), headY - 9 * Math.sin(angle + 0.42));
  ctx.closePath();
  ctx.fill();
}

function drawSimNode(
  ctx: CanvasRenderingContext2D, elf: number, frame: JosephusFrame,
  nodeR: number, isActive: boolean, t: CanvasTheme,
): void {
  const pt = elfPoint(elf, frame.elfCount, RING_R);
  const isWinner = frame.winner === elf;
  const isStealer = frame.stealerElf === elf;
  const isVictim = frame.victimElf === elf;
  const surf = parseCssRgb(t.surface, [255, 255, 255]);
  if (isWinner) drawRingArc(ctx, pt.x, pt.y, nodeR + 5, 0, 2 * Math.PI, t.gold, 3);
  ctx.fillStyle = isWinner ? rgbCss(mixRgb(surf, parseCssRgb(t.gold, [154, 103, 0]), 0.22))
    : isStealer ? rgbCss(mixRgb(surf, parseCssRgb(t.accent, [9, 105, 218]), 0.2))
    : isVictim ? rgbCss(mixRgb(surf, parseCssRgb(t.err, [207, 34, 46]), 0.18))
    : isActive ? t.surface : t.bg;
  ctx.beginPath();
  ctx.arc(pt.x, pt.y, nodeR, 0, 2 * Math.PI);
  ctx.fill();
  const border = isWinner ? t.gold : isStealer ? t.accent : isVictim ? t.err : isActive ? t.text : t.border;
  drawRingArc(ctx, pt.x, pt.y, nodeR, 0, 2 * Math.PI, border, isWinner || isStealer || isVictim ? 2.2 : 1.3);
  if (nodeR >= 10) drawText(ctx, String(elf), pt.x, pt.y, isActive || isVictim ? t.text : t.muted, `700 11px ${MONO}`);
  if (frame.elfCount <= 24 && isActive && frame.presents !== null) {
    const lp = elfPoint(elf, frame.elfCount, RING_R + nodeR + 13);
    drawText(ctx, `(${frame.presents[elf - 1]})`, lp.x, lp.y, isWinner ? t.gold : t.muted, `600 10px ${MONO}`);
  }
}

function renderSimulation(ctx: CanvasRenderingContext2D, frame: JosephusFrame, t: CanvasTheme): void {
  drawRingArc(ctx, CENTER_X, CENTER_Y, RING_R, 0, 2 * Math.PI, t.border, 1.2);
  if (frame.stealerElf !== null && frame.victimElf !== null) {
    drawArrow(ctx, elfPoint(frame.stealerElf, frame.elfCount, RING_R), elfPoint(frame.victimElf, frame.elfCount, RING_R), t.err);
  }
  const active = new Set(frame.activeRing ?? []);
  const nodeR = Math.max(7, Math.min(20, (Math.PI * RING_R) / (frame.elfCount * 1.45)));
  for (let elf = 1; elf <= frame.elfCount; elf += 1) drawSimNode(ctx, elf, frame, nodeR, active.has(elf), t);
  const label = frame.winner !== null ? `Winner: Elf #${frame.winner}` : `${frame.remainingCount} / ${frame.elfCount} active`;
  drawText(ctx, label, CENTER_X, CENTER_Y, frame.winner !== null ? t.gold : t.muted, `700 13px ${MONO}`);
}

function renderAnalytic(ctx: CanvasRenderingContext2D, frame: JosephusFrame, t: CanvasTheme): void {
  const start = -Math.PI / 2;
  const elimAngle = start + 2 * Math.PI * frame.eliminatedFraction;
  drawRingArc(ctx, CENTER_X, CENTER_Y, RING_R, start, elimAngle, t.border, 14);
  drawRingArc(ctx, CENTER_X, CENTER_Y, RING_R, elimAngle, start + 2 * Math.PI, frame.winner !== null ? t.gold : t.accent, 14);

  const targetElf = frame.winner ?? frame.highlightElf ?? 1;
  const needlePt = elfPoint(targetElf, frame.elfCount, RING_R);
  const focusColor = frame.winner !== null ? t.gold : t.ok;
  ctx.strokeStyle = focusColor;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(CENTER_X, CENTER_Y);
  ctx.lineTo(needlePt.x, needlePt.y);
  ctx.stroke();
  ctx.fillStyle = focusColor;
  ctx.beginPath();
  ctx.arc(needlePt.x, needlePt.y, 7, 0, 2 * Math.PI);
  ctx.fill();

  ctx.fillStyle = t.surface;
  ctx.strokeStyle = frame.winner !== null ? t.gold : t.border;
  ctx.lineWidth = 1.5;
  ctx.fillRect(CENTER_X - 120, CENTER_Y - 27, 240, 54);
  ctx.strokeRect(CENTER_X - 120, CENTER_Y - 27, 240, 54);
  drawText(ctx, frame.formula ?? '', CENTER_X, CENTER_Y - 9, frame.winner !== null ? t.gold : t.text, `700 12px ${MONO}`);
  drawText(ctx, `Focus: Elf #${targetElf.toLocaleString()}`, CENTER_X, CENTER_Y + 12, t.muted, `600 11px ${MONO}`);
}

function renderCircle(canvas: HTMLCanvasElement, frame: JosephusFrame): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const t = resolveCanvasTheme(canvas);
  ctx.fillStyle = t.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  if (frame.mode === 'simulation') renderSimulation(ctx, frame, t);
  else renderAnalytic(ctx, frame, t);
}

/** HiDPI Canvas 2D renderer for Josephus circle simulation or large-N analytic reduction. */
export function JosephusCircleCanvas({ frame }: { readonly frame: JosephusFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderCircle(canvasRef.current, frame);
  }, [frame]);
  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Josephus circle step ${frame.stepIndex}: ${frame.remainingCount} of ${frame.elfCount} elves remaining`}
      style={{
        width: '100%', maxWidth: `${CANVAS_W}px`, aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        height: 'auto', display: 'block', margin: '0 auto',
        borderRadius: '6px', border: '1px solid var(--border)',
      }}
    />
  );
}
