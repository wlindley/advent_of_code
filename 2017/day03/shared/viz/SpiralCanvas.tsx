import { useEffect, useRef } from 'react';
import {
  mixRgb, parseCssRgb, prepareHiDpiCanvas, resolveCanvasTheme, type CanvasTheme, type RgbTuple,
} from '../../../../shared/viz/canvasTokens';
import type { SpiralPoint, SpiralTraceFrame } from '../index';

const CANVAS_W = 520;
const CANVAS_H = 420;
const CX = CANVAS_W / 2;
const CY = CANVAS_H / 2;
const PADDING = 28;

function toScreen(pt: SpiralPoint, cellSize: number): { readonly x: number; readonly y: number } {
  return { x: CX + pt.x * cellSize, y: CY - pt.y * cellSize };
}

function drawAxes(ctx: CanvasRenderingContext2D, theme: CanvasTheme): void {
  ctx.save();
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(PADDING, CY); ctx.lineTo(CANVAS_W - PADDING, CY);
  ctx.moveTo(CX, PADDING); ctx.lineTo(CX, CANVAS_H - PADDING);
  ctx.stroke();
  ctx.restore();
}

function drawOriginMarker(ctx: CanvasRenderingContext2D, cellSize: number, filled: boolean, theme: CanvasTheme): void {
  ctx.strokeStyle = filled ? theme.surface : theme.ok;
  ctx.lineWidth = filled ? 1.5 : 2;
  ctx.beginPath();
  if (filled) {
    ctx.fillStyle = theme.ok;
    ctx.arc(CX, CY, Math.max(4, Math.min(10, cellSize * 0.28)), 0, Math.PI * 2);
    ctx.fill();
  } else {
    const half = Math.max(2, cellSize * 0.45);
    ctx.rect(CX - half, CY - half, half * 2, half * 2);
  }
  ctx.stroke();
}

function drawRingsAndCells(ctx: CanvasRenderingContext2D, frame: SpiralTraceFrame, cellSize: number, theme: CanvasTheme): void {
  const ringStep = Math.max(1, Math.ceil(frame.ring / 24));
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  for (let r = 1; r <= frame.ring; r += ringStep) {
    const half = r * cellSize;
    ctx.strokeRect(CX - half, CY - half, half * 2, half * 2);
  }
  if (frame.target > 49 || cellSize < 22) return;
  ctx.font = `600 ${Math.min(12, Math.floor(cellSize * 0.34))}px ui-monospace, Menlo, monospace`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const cell of frame.cells) {
    const pt = toScreen(cell, cellSize);
    const half = cellSize * 0.44;
    ctx.fillStyle = theme.surface; ctx.strokeStyle = theme.border;
    ctx.fillRect(pt.x - half, pt.y - half, half * 2, half * 2);
    ctx.strokeRect(pt.x - half, pt.y - half, half * 2, half * 2);
    ctx.fillStyle = theme.text;
    ctx.fillText(String(cell.index), pt.x, pt.y);
  }
}

function drawManhattanLayer(ctx: CanvasRenderingContext2D, frame: SpiralTraceFrame, cellSize: number, theme: CanvasTheme): void {
  drawRingsAndCells(ctx, frame, cellSize, theme);
  if (frame.manhattanPath.length > 1) {
    ctx.save();
    ctx.strokeStyle = theme.accent; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    frame.manhattanPath.forEach((pt, idx) => {
      const s = toScreen(pt, cellSize);
      if (idx === 0) ctx.moveTo(s.x, s.y); else ctx.lineTo(s.x, s.y);
    });
    ctx.stroke();
    ctx.restore();
  }
  const active = toScreen(frame.activeCell, cellSize);
  ctx.fillStyle = theme.gold;
  ctx.beginPath(); ctx.arc(active.x, active.y, Math.max(5, Math.min(11, cellSize * 0.3)), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = theme.surface; ctx.lineWidth = 1.5; ctx.stroke();
}

function drawStressTestLayer(ctx: CanvasRenderingContext2D, frame: SpiralTraceFrame, cellSize: number, theme: CanvasTheme): void {
  const surfaceRgb: RgbTuple = parseCssRgb(theme.surface, [255, 255, 255]);
  const accentRgb: RgbTuple = parseCssRgb(theme.accent, [9, 105, 218]);
  const maxLog = Math.log10(Math.max(2, frame.activeCell.value));
  const half = Math.max(2, cellSize * 0.45);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `600 ${Math.max(9, Math.min(12, Math.floor(cellSize * 0.28)))}px ui-monospace, Menlo, monospace`;
  for (const cell of frame.cells) {
    const pt = toScreen(cell, cellSize);
    const isActive = cell.index === frame.activeCell.index;
    const [r, g, b] = mixRgb(surfaceRgb, accentRgb, 0.08 + 0.48 * Math.min(1, Math.log10(cell.value + 1) / Math.max(1, maxLog)));
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.strokeStyle = isActive ? theme.gold : theme.border; ctx.lineWidth = isActive ? 2.5 : 1;
    ctx.fillRect(pt.x - half, pt.y - half, half * 2, half * 2);
    ctx.strokeRect(pt.x - half, pt.y - half, half * 2, half * 2);
    if (cellSize >= 28) {
      ctx.fillStyle = theme.text;
      ctx.fillText(cell.value > 9999 ? `${Math.round(cell.value / 1000)}k` : String(cell.value), pt.x, pt.y);
    }
  }
  const activePt = toScreen(frame.activeCell, cellSize);
  ctx.save(); ctx.strokeStyle = theme.accent; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]);
  ctx.strokeRect(activePt.x - cellSize * 1.5, activePt.y - cellSize * 1.5, cellSize * 3, cellSize * 3);
  ctx.restore();
}

function renderSpiralCanvas(canvas: HTMLCanvasElement, frame: SpiralTraceFrame): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  ctx.fillStyle = theme.bg; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const cellSize = (Math.min(CANVAS_W, CANVAS_H) - PADDING * 2) / (2 * Math.max(1, frame.ring) + 1.5);
  drawAxes(ctx, theme);
  if (frame.mode === 'manhattan-distance') drawManhattanLayer(ctx, frame, cellSize, theme);
  else drawStressTestLayer(ctx, frame, cellSize, theme);
  drawOriginMarker(ctx, cellSize, frame.mode === 'manhattan-distance', theme);
}

/** HiDPI Canvas 2D spiral grid visualizer for AoC 2017 Day 3. */
export function SpiralCanvas({ frame }: { readonly frame: SpiralTraceFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderSpiralCanvas(canvasRef.current, frame);
  }, [frame]);
  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Spiral memory visualization at ring ${frame.ring}: ${frame.summary}`}
      style={{
        width: '100%', maxWidth: `${CANVAS_W}px`, aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        display: 'block', borderRadius: '8px', border: '1px solid var(--border)',
      }}
    />
  );
}
