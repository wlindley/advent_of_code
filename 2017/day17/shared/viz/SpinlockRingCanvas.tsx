import { useEffect, useRef } from 'react';
import {
  mixRgb, parseCssRgb, prepareHiDpiCanvas, resolveCanvasTheme, type CanvasTheme, type RgbTuple,
} from '../../../../shared/viz';
import type { SpinlockTraceFrame } from '../index';

const CANVAS_W = 540;
const CANVAS_H = 380;
const CX = CANVAS_W / 2;
const CY = CANVAS_H / 2 + 4;
const RING_R = 122;
const GAUGE_R = 160;

function ringPoint(index: number, total: number, radius: number): { readonly x: number; readonly y: number } {
  const angle = -Math.PI / 2 + (index / Math.max(1, total)) * Math.PI * 2;
  return { x: CX + Math.cos(angle) * radius, y: CY + Math.sin(angle) * radius };
}

function drawProgressGauge(
  ctx: CanvasRenderingContext2D, frame: SpinlockTraceFrame, theme: CanvasTheme, accentRgb: RgbTuple, goldRgb: RgbTuple,
): void {
  const ratio = Math.min(1, frame.step / Math.max(1, frame.totalSteps));
  const [r, g, b] = mixRgb(accentRgb, goldRgb, ratio);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(CX, CY, GAUGE_R, 0, Math.PI * 2);
  ctx.stroke();
  if (ratio > 0) {
    ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.beginPath();
    ctx.arc(CX, CY, GAUGE_R, -Math.PI / 2, -Math.PI / 2 + ratio * Math.PI * 2);
    ctx.stroke();
  }
}

function drawVortexTicks(
  ctx: CanvasRenderingContext2D, frame: SpinlockTraceFrame, accentRgb: RgbTuple, goldRgb: RgbTuple,
): void {
  const ticks = 48;
  const ratio = Math.min(1, frame.step / Math.max(1, frame.totalSteps));
  for (let i = 0; i < ticks; i += 1) {
    const angle = -Math.PI / 2 + (i / ticks) * Math.PI * 2;
    const t = i / ticks;
    const [r, g, b] = mixRgb(accentRgb, goldRgb, t);
    ctx.save();
    ctx.globalAlpha = t <= ratio ? 0.55 : 0.14;
    ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(CX + Math.cos(angle) * (RING_R - 14), CY + Math.sin(angle) * (RING_R - 14));
    ctx.lineTo(CX + Math.cos(angle) * (RING_R + 14), CY + Math.sin(angle) * (RING_R + 14));
    ctx.stroke();
    ctx.restore();
  }
}

function drawLabeledPill(
  ctx: CanvasRenderingContext2D, x: number, y: number, label: string, fill: string, textColor: string, stroke: string,
): void {
  ctx.font = '700 12px ui-monospace, Menlo, monospace';
  const w = Math.max(30, ctx.measureText(label).width + 16);
  const h = 26;
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 13);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y + 0.5);
}

function drawLinkLine(
  ctx: CanvasRenderingContext2D, from: { readonly x: number; readonly y: number },
  to: { readonly x: number; readonly y: number }, color: string,
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
}

function drawAfterZeroNodes(ctx: CanvasRenderingContext2D, frame: SpinlockTraceFrame, theme: CanvasTheme, isFinal: boolean): void {
  const anchorPt = ringPoint(0, 12, RING_R);
  const focusPt = ringPoint(1, 12, RING_R);
  if (frame.bufferLength > 1) {
    const focusColor = isFinal ? theme.ok : theme.gold;
    drawLinkLine(ctx, anchorPt, focusPt, focusColor);
    drawLabeledPill(ctx, focusPt.x, focusPt.y, String(frame.focusValue), focusColor, theme.surface, focusColor);
  }
  drawLabeledPill(ctx, anchorPt.x, anchorPt.y, '0', theme.accent, theme.surface, theme.accent);
}

function drawAfterLastNodes(ctx: CanvasRenderingContext2D, frame: SpinlockTraceFrame, theme: CanvasTheme, isFinal: boolean): void {
  const values = frame.windowValues;
  const n = values.length;
  const currentIdx = frame.bufferLength === 1 ? 0 : (frame.windowFocusOffset - 1 + n) % n;
  const focusIdx = frame.windowFocusOffset;
  if (n > 1) drawLinkLine(ctx, ringPoint(currentIdx, n, RING_R), ringPoint(focusIdx, n, RING_R), isFinal ? theme.ok : theme.gold);
  for (let i = 0; i < n; i += 1) {
    const pt = ringPoint(i, n, RING_R);
    const isCurrent = i === currentIdx;
    const isFocus = i === focusIdx && (n > 1 || frame.bufferLength === 1);
    const fill = isCurrent ? theme.accent : isFocus ? (isFinal ? theme.ok : theme.gold) : theme.surface;
    const textCol = isCurrent || isFocus ? theme.surface : theme.text;
    drawLabeledPill(ctx, pt.x, pt.y, String(values[i]!), fill, textCol, isCurrent || isFocus ? fill : theme.border);
  }
}

function drawCenterReadout(ctx: CanvasRenderingContext2D, frame: SpinlockTraceFrame, theme: CanvasTheme, isFinal: boolean): void {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = theme.muted;
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.fillText(frame.mode === 'after-last' ? 'NEXT AFTER CURRENT' : 'VALUE AFTER 0', CX, CY - 24);
  ctx.fillStyle = isFinal ? theme.ok : theme.text;
  ctx.font = '700 28px ui-monospace, Menlo, monospace';
  ctx.fillText(frame.focusValue.toLocaleString('en-US'), CX, CY + 2);
  ctx.fillStyle = theme.muted;
  ctx.font = '11px ui-monospace, Menlo, monospace';
  ctx.fillText(`len ${frame.bufferLength.toLocaleString('en-US')} · pos ${frame.currentPos.toLocaleString('en-US')}`, CX, CY + 26);
}

function renderSpinlockCanvas(canvas: HTMLCanvasElement, frame: SpinlockTraceFrame, isFinal: boolean): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  const accentRgb = parseCssRgb(theme.accent, [9, 105, 218]);
  const goldRgb = parseCssRgb(theme.gold, [154, 103, 0]);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawProgressGauge(ctx, frame, theme, accentRgb, goldRgb);
  drawVortexTicks(ctx, frame, accentRgb, goldRgb);
  if (frame.mode === 'after-zero') drawAfterZeroNodes(ctx, frame, theme, isFinal);
  else drawAfterLastNodes(ctx, frame, theme, isFinal);
  drawCenterReadout(ctx, frame, theme, isFinal);
}

/** HiDPI Canvas 2D circular spinlock vortex visualizer for AoC 2017 Day 17. */
export function SpinlockRingCanvas({ frame, isFinal }: { readonly frame: SpinlockTraceFrame; readonly isFinal: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderSpinlockCanvas(canvasRef.current, frame, isFinal);
  }, [frame, isFinal]);
  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Spinlock circular buffer ring: ${frame.summary}`}
      style={{
        width: '100%', maxWidth: `${CANVAS_W}px`, aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        display: 'block', borderRadius: '8px', border: '1px solid var(--border)',
      }}
    />
  );
}
