import { useEffect, useRef } from 'react';
import {
  mixRgb, parseCssRgb, prepareHiDpiCanvas, resolveCanvasTheme, type CanvasTheme, type RgbTuple,
} from '../../../../shared/viz/canvasTokens';
import type { KnotTraceFrame } from '../index';

const CANVAS_W = 540;
const CANVAS_H = 380;
const CX = CANVAS_W / 2;
const CY = CANVAS_H / 2 + 8;
const OUTER_R = 134;
const INNER_R = 96;

function ringAngle(index: number, total: number): number {
  return -Math.PI / 2 + (index / total) * Math.PI * 2;
}

function isInActiveSpan(index: number, position: number, activeLength: number | null, n: number): boolean {
  if (activeLength === null || activeLength === 0) return false;
  const dist = (index - position + n) % n;
  return dist < activeLength;
}

function drawActiveArc(ctx: CanvasRenderingContext2D, frame: KnotTraceFrame, theme: CanvasTheme): void {
  const n = frame.ring.length;
  if (frame.activeLength === null || frame.activeLength === 0) return;
  const startA = ringAngle(frame.position, n);
  const endA = startA + (frame.activeLength / n) * Math.PI * 2;
  ctx.save();
  ctx.strokeStyle = theme.ok;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(CX, CY, OUTER_R + 10, startA, endA);
  ctx.stroke();
  ctx.restore();
}

function drawRingMarks(
  ctx: CanvasRenderingContext2D, frame: KnotTraceFrame, accentRgb: RgbTuple, goldRgb: RgbTuple, theme: CanvasTheme,
): void {
  const n = frame.ring.length;
  for (let i = 0; i < n; i += 1) {
    const angle = ringAngle(i, n);
    const valNorm = frame.ring[i]! / Math.max(1, n - 1);
    const active = isInActiveSpan(i, frame.position, frame.activeLength, n);
    const [r, g, b] = mixRgb(accentRgb, goldRgb, valNorm);
    const r0 = active ? INNER_R - 6 : INNER_R;
    const r1 = active ? OUTER_R + 4 : OUTER_R;
    ctx.strokeStyle = active ? theme.ok : `rgb(${r}, ${g}, ${b})`;
    ctx.lineWidth = active ? 2.4 : 1.5;
    ctx.beginPath();
    ctx.moveTo(CX + Math.cos(angle) * r0, CY + Math.sin(angle) * r0);
    ctx.lineTo(CX + Math.cos(angle) * r1, CY + Math.sin(angle) * r1);
    ctx.stroke();
  }
}

function drawMarkers(ctx: CanvasRenderingContext2D, frame: KnotTraceFrame, theme: CanvasTheme): void {
  const n = frame.ring.length;
  const cursorA = ringAngle(frame.position, n);
  ctx.fillStyle = theme.gold;
  ctx.beginPath();
  ctx.arc(CX + Math.cos(cursorA) * (OUTER_R + 16), CY + Math.sin(cursorA) * (OUTER_R + 16), 4.5, 0, Math.PI * 2);
  ctx.fill();
  for (const idx of [0, 1] as const) {
    const a = ringAngle(idx, n);
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.arc(CX + Math.cos(a) * (INNER_R - 11), CY + Math.sin(a) * (INNER_R - 11), 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = theme.muted;
  ctx.font = '600 11px ui-monospace, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`ring[0]=${frame.ring[0]!} · ring[1]=${frame.ring[1]!}`, CX, 18);
}

function drawCenterReadout(ctx: CanvasRenderingContext2D, frame: KnotTraceFrame, theme: CanvasTheme): void {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = theme.muted;
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.fillText(frame.denseHex === null ? 'RING[0] × RING[1]' : `ROUND ${frame.round} / ${frame.totalRounds}`, CX, CY - 22);
  ctx.fillStyle = theme.text;
  ctx.font = `700 ${frame.denseHex === null ? 26 : 16}px ui-monospace, Menlo, monospace`;
  const mainText = frame.denseHex === null ? frame.answerPreview : `${frame.denseHex.slice(0, 16)}…`;
  ctx.fillText(mainText, CX, CY + 2);
  ctx.fillStyle = theme.muted;
  ctx.font = '11px ui-monospace, Menlo, monospace';
  ctx.fillText(`pos ${frame.position} · skip ${frame.skip}`, CX, CY + 26);
}

function renderKnotRingCanvas(canvas: HTMLCanvasElement, frame: KnotTraceFrame): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  const accentRgb = parseCssRgb(theme.accent, [9, 105, 218]);
  const goldRgb = parseCssRgb(theme.gold, [154, 103, 0]);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawRingMarks(ctx, frame, accentRgb, goldRgb, theme);
  drawActiveArc(ctx, frame, theme);
  drawMarkers(ctx, frame, theme);
  drawCenterReadout(ctx, frame, theme);
}

/** HiDPI Canvas 2D circular 256-mark Knot Hash ring visualizer for AoC 2017 Day 10. */
export function KnotRingCanvas({ frame }: { readonly frame: KnotTraceFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderKnotRingCanvas(canvasRef.current, frame);
  }, [frame]);
  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Circular 256-mark knot hash ring: ${frame.summary}`}
      style={{
        width: '100%', maxWidth: `${CANVAS_W}px`, aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        display: 'block', borderRadius: '8px', border: '1px solid var(--border)',
      }}
    />
  );
}
