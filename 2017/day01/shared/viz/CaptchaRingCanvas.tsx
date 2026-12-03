import { useEffect, useRef } from 'react';
import { prepareHiDpiCanvas, resolveCanvasTheme, type CanvasTheme } from '../../../../shared/viz/canvasTokens';
import type { CaptchaTraceFrame } from '../index';

const CANVAS_W = 540;
const CANVAS_H = 380;
const CX = CANVAS_W / 2;
const CY = CANVAS_H / 2;
const RING_R = 136;
const MAX_NODE_LABELS = 32;

function ringPoint(index: number, total: number, radius: number): { readonly x: number; readonly y: number } {
  const angle = -Math.PI / 2 + (index / total) * Math.PI * 2;
  return { x: CX + Math.cos(angle) * radius, y: CY + Math.sin(angle) * radius };
}

function drawChord(
  ctx: CanvasRenderingContext2D, total: number, from: number, to: number,
  color: string, lineWidth: number, alpha: number, dashed: boolean,
): void {
  const p1 = ringPoint(from, total, RING_R);
  const p2 = ringPoint(to, total, RING_R);
  const ctrlX = (p1.x + p2.x) * 0.32 + CX * 0.36;
  const ctrlY = (p1.y + p2.y) * 0.32 + CY * 0.36;
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = lineWidth; ctx.globalAlpha = alpha;
  if (dashed) ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.quadraticCurveTo(ctrlX, ctrlY, p2.x, p2.y); ctx.stroke();
  ctx.restore();
}

function drawLabeledNodes(ctx: CanvasRenderingContext2D, frame: CaptchaTraceFrame, theme: CanvasTheme): void {
  const n = frame.digits.length;
  const matchedSet = new Set(frame.matchesSoFar.map((m) => m.index));
  const nodeR = n <= 16 ? 15 : 11;
  ctx.font = `bold ${n <= 16 ? 13 : 11}px ui-monospace, Menlo, monospace`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < n; i += 1) {
    const pt = ringPoint(i, n, RING_R);
    const isPrimary = i === frame.activeIndex;
    const isPartner = i === frame.activePartnerIndex;
    const isMatched = matchedSet.has(i);
    ctx.fillStyle = isPrimary ? theme.accent : isPartner ? theme.gold : theme.surface;
    ctx.strokeStyle = isPrimary ? theme.accent : isPartner ? theme.gold : isMatched ? theme.ok : theme.border;
    ctx.lineWidth = isPrimary || isPartner || isMatched ? 2 : 1.25;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, nodeR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isPrimary || isPartner ? theme.surface : isMatched ? theme.ok : theme.text;
    ctx.fillText(String(frame.digits[i]!), pt.x, pt.y + 0.5);
  }
}

function drawDenseTicks(ctx: CanvasRenderingContext2D, frame: CaptchaTraceFrame, theme: CanvasTheme): void {
  const n = frame.digits.length;
  const step = Math.max(1, Math.floor(n / 360));
  for (let i = 0; i < n; i += step) {
    const pIn = ringPoint(i, n, RING_R - 4);
    const pOut = ringPoint(i, n, RING_R + 4);
    ctx.strokeStyle = i < frame.inspectedCount ? theme.accent : theme.border;
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(pIn.x, pIn.y); ctx.lineTo(pOut.x, pOut.y); ctx.stroke();
  }
  if (frame.activeIndex !== null && frame.activePartnerIndex !== null) {
    for (const [idx, color] of [[frame.activeIndex, theme.accent], [frame.activePartnerIndex, theme.gold]] as const) {
      const pt = ringPoint(idx, n, RING_R);
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawCenterReadout(ctx: CanvasRenderingContext2D, frame: CaptchaTraceFrame, theme: CanvasTheme): void {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = theme.muted; ctx.font = '600 11px system-ui, sans-serif';
  ctx.fillText('RUNNING SUM', CX, CY - 24);
  ctx.fillStyle = theme.text; ctx.font = '700 30px ui-monospace, Menlo, monospace';
  ctx.fillText(frame.runningSum.toLocaleString(), CX, CY + 2);
  ctx.fillStyle = theme.muted; ctx.font = '12px ui-monospace, Menlo, monospace';
  ctx.fillText(`${frame.inspectedCount} / ${frame.totalSteps} checked`, CX, CY + 28);
}

function renderRingCanvas(canvas: HTMLCanvasElement, frame: CaptchaTraceFrame): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  const n = frame.digits.length;
  ctx.fillStyle = theme.bg; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.strokeStyle = theme.border; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(CX, CY, RING_R, 0, Math.PI * 2); ctx.stroke();
  const matchAlpha = n > MAX_NODE_LABELS ? 0.35 : 0.72;
  for (const m of frame.matchesSoFar) {
    drawChord(ctx, n, m.index, m.partnerIndex, theme.ok, n > MAX_NODE_LABELS ? 1.2 : 2, matchAlpha, false);
  }
  if (frame.activeIndex !== null && frame.activePartnerIndex !== null) {
    const color = frame.activeMatched ? theme.gold : theme.accent;
    drawChord(ctx, n, frame.activeIndex, frame.activePartnerIndex, color, 2.6, 0.95, !frame.activeMatched);
  }
  if (n <= MAX_NODE_LABELS) drawLabeledNodes(ctx, frame, theme);
  else drawDenseTicks(ctx, frame, theme);
  drawCenterReadout(ctx, frame, theme);
}

/** HiDPI Canvas 2D circular digit ring visualizer for AoC 2017 Day 1. */
export function CaptchaRingCanvas({ frame }: { readonly frame: CaptchaTraceFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderRingCanvas(canvasRef.current, frame);
  }, [frame]);
  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Circular captcha ring of ${frame.digits.length} digits: ${frame.summary}`}
      style={{
        width: '100%', maxWidth: `${CANVAS_W}px`, aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        display: 'block', borderRadius: '8px', border: '1px solid var(--border)',
      }}
    />
  );
}
