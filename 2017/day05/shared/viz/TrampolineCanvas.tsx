import { useEffect, useRef } from 'react';
import {
  mixRgb, parseCssRgb, prepareHiDpiCanvas, resolveCanvasTheme, type CanvasTheme,
} from '../../../../shared/viz/canvasTokens';
import type { TrampolineTraceFrame } from '../index';

const CANVAS_W = 680;
const CANVAS_H = 260;
const PAD_X = 24;
const CELL_Y = 122;
const CELL_H = 44;

interface RowLayout { readonly startX: number; readonly cellW: number; readonly gap: number }

function computeRowLayout(count: number): RowLayout {
  const gap = 4;
  const maxW = Math.floor((CANVAS_W - PAD_X * 2 - gap * Math.max(0, count - 1)) / Math.max(1, count));
  const cellW = Math.max(22, Math.min(44, maxW));
  const totalW = count * cellW + Math.max(0, count - 1) * gap;
  return { startX: (CANVAS_W - totalW) / 2, cellW, gap };
}

function cellCenterX(layout: RowLayout, localIdx: number): number {
  return layout.startX + localIdx * (layout.cellW + layout.gap) + layout.cellW / 2;
}

function drawArrowHead(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, color: string): void {
  ctx.save(); ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x - 7 * Math.cos(angle - 0.45), y - 7 * Math.sin(angle - 0.45));
  ctx.lineTo(x - 7 * Math.cos(angle + 0.45), y - 7 * Math.sin(angle + 0.45));
  ctx.closePath(); ctx.fill(); ctx.restore();
}

function drawArcPath(
  ctx: CanvasRenderingContext2D, x0: number, x1: number, offset: number, inWindow: boolean, color: string,
): void {
  const y0 = CELL_Y - 4;
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 2.2;
  if (!inWindow) ctx.setLineDash([5, 4]);
  ctx.beginPath();
  if (offset === 0) {
    ctx.arc(x0, y0 - 16, 16, Math.PI * 0.85, Math.PI * 0.15, false); ctx.stroke();
    drawArrowHead(ctx, x0 + 13, y0 - 7, Math.PI * 0.65, color);
  } else {
    const peakY = Math.max(32, y0 - Math.min(80, 24 + Math.abs(x1 - x0) * 0.28));
    ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, peakY, x1, y0 - 2); ctx.stroke();
    drawArrowHead(ctx, x1, y0 - 2, Math.atan2(y0 - 2 - peakY, x1 - (x0 + x1) / 2), color);
  }
  ctx.restore();
}

function drawJumpArc(ctx: CanvasRenderingContext2D, frame: TrampolineTraceFrame, layout: RowLayout, theme: CanvasTheme): void {
  if (frame.exited) {
    ctx.fillStyle = theme.ok; ctx.font = '700 13px ui-monospace, Menlo, monospace'; ctx.textAlign = 'center';
    ctx.fillText(`EXITED MAZE AT PC = ${frame.pc}`, CANVAS_W / 2, 68);
    return;
  }
  const localPc = frame.pc - frame.windowStart;
  const offset = frame.windowOffsets[localPc]!;
  const targetPc = frame.pc + offset;
  const inBounds = targetPc >= 0 && targetPc < frame.tapeLength;
  const color = inBounds ? theme.accent : theme.ok;
  const x0 = cellCenterX(layout, localPc);
  const inWindow = targetPc >= frame.windowStart && targetPc < frame.windowStart + frame.windowOffsets.length;
  const x1 = inWindow
    ? cellCenterX(layout, targetPc - frame.windowStart)
    : targetPc < frame.windowStart ? PAD_X + 10 : CANVAS_W - PAD_X - 10;
  drawArcPath(ctx, x0, x1, offset, inWindow, color);
  const signedOffset = offset >= 0 ? `+${offset}` : String(offset);
  const label = inBounds ? `jump ${signedOffset} → [${targetPc}]` : `exit ${signedOffset} → [${targetPc}]`;
  ctx.fillStyle = color; ctx.font = '600 12px ui-monospace, Menlo, monospace'; ctx.textAlign = 'center';
  ctx.fillText(label, Math.max(PAD_X + 64, Math.min(CANVAS_W - PAD_X - 64, (x0 + x1) / 2)), 20);
}

function drawTapeCells(ctx: CanvasRenderingContext2D, frame: TrampolineTraceFrame, layout: RowLayout, theme: CanvasTheme): void {
  const [r, g, b] = mixRgb(parseCssRgb(theme.surface, [255, 255, 255]), parseCssRgb(theme.gold, [154, 103, 0]), 0.18);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  frame.windowOffsets.forEach((value, idx) => {
    const absIdx = frame.windowStart + idx;
    const isActive = !frame.exited && absIdx === frame.pc;
    const x = layout.startX + idx * (layout.cellW + layout.gap);
    ctx.fillStyle = isActive ? `rgb(${r}, ${g}, ${b})` : theme.surface;
    ctx.strokeStyle = isActive ? theme.gold : theme.border;
    ctx.lineWidth = isActive ? 2.5 : 1;
    ctx.fillRect(x, CELL_Y, layout.cellW, CELL_H); ctx.strokeRect(x, CELL_Y, layout.cellW, CELL_H);
    ctx.fillStyle = theme.text; ctx.font = '700 13px ui-monospace, Menlo, monospace';
    ctx.fillText(String(value), x + layout.cellW / 2, CELL_Y + CELL_H / 2);
    ctx.fillStyle = isActive ? theme.gold : theme.muted;
    ctx.font = `${isActive ? 700 : 500} 11px ui-monospace, Menlo, monospace`;
    ctx.fillText(String(absIdx), x + layout.cellW / 2, CELL_Y + CELL_H + 14);
  });
}

function drawProgressBar(ctx: CanvasRenderingContext2D, frame: TrampolineTraceFrame, theme: CanvasTheme): void {
  const barX = PAD_X; const barW = CANVAS_W - PAD_X * 2; const barY = 216; const barH = 14;
  ctx.fillStyle = theme.muted; ctx.font = '600 11px ui-monospace, Menlo, monospace'; ctx.textAlign = 'left';
  ctx.fillText(`Tape Span [0..${frame.tapeLength - 1}] · Max PC: ${frame.maxPcReached}`, barX, barY - 10);
  ctx.fillStyle = theme.surface; ctx.strokeStyle = theme.border; ctx.lineWidth = 1;
  ctx.fillRect(barX, barY, barW, barH); ctx.strokeRect(barX, barY, barW, barH);
  const reachedFrac = Math.min(1, (frame.maxPcReached + 1) / frame.tapeLength);
  ctx.fillStyle = theme.accent;
  ctx.fillRect(barX + 1, barY + 1, Math.max(4, (barW - 2) * reachedFrac), barH - 2);
  const clampedPc = Math.max(0, Math.min(frame.tapeLength - 1, frame.pc));
  const pcX = barX + ((clampedPc + 0.5) / frame.tapeLength) * barW;
  ctx.fillStyle = frame.exited ? theme.ok : theme.gold;
  ctx.fillRect(pcX - 2.5, barY - 3, 5, barH + 6);
}

function renderTrampolineCanvas(canvas: HTMLCanvasElement, frame: TrampolineTraceFrame): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  ctx.fillStyle = theme.bg; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const layout = computeRowLayout(frame.windowOffsets.length);
  drawJumpArc(ctx, frame, layout, theme);
  drawTapeCells(ctx, frame, layout, theme);
  drawProgressBar(ctx, frame, theme);
}

/** HiDPI Canvas 2D instruction tape and jump-arc visualizer for AoC 2017 Day 5. */
export function TrampolineCanvas({ frame }: { readonly frame: TrampolineTraceFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderTrampolineCanvas(canvasRef.current, frame);
  }, [frame]);
  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Trampoline tape visualization: ${frame.summary}`}
      style={{
        width: '100%', maxWidth: `${CANVAS_W}px`, aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        display: 'block', borderRadius: '8px', border: '1px solid var(--border)',
      }}
    />
  );
}
