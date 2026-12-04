import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
  type RgbTuple,
} from '../../../../shared/viz';
import type { DeliveryFrame, HouseCell } from '../types';

const CANVAS_W = 580;
const CANVAS_H = 380;
const PAD = 28;

interface Viewport {
  readonly minX: number;
  readonly minY: number;
  readonly originX: number;
  readonly originY: number;
  readonly cellSize: number;
}

function computeViewport(frame: DeliveryFrame): Viewport {
  const { minX, maxX, minY, maxY } = frame.bounds;
  const spanX = Math.max(1, maxX - minX + 1);
  const spanY = Math.max(1, maxY - minY + 1);
  const cellSize = Math.min((CANVAS_W - PAD * 2) / spanX, (CANVAS_H - PAD * 2) / spanY);
  return {
    minX,
    minY,
    originX: (CANVAS_W - spanX * cellSize) / 2,
    originY: (CANVAS_H - spanY * cellSize) / 2,
    cellSize,
  };
}

function cellCenter(vp: Viewport, x: number, y: number): readonly [number, number] {
  return [
    vp.originX + (x - vp.minX + 0.5) * vp.cellSize,
    vp.originY + (y - vp.minY + 0.5) * vp.cellSize,
  ];
}

function courierRgb(mask: number, palette: readonly [RgbTuple, RgbTuple, RgbTuple, RgbTuple]): RgbTuple {
  if ((mask & (mask - 1)) !== 0) return palette[2];
  if ((mask & 1) !== 0) return palette[0];
  if ((mask & 2) !== 0) return palette[1];
  return palette[3];
}

function drawHouses(ctx: CanvasRenderingContext2D, frame: DeliveryFrame, vp: Viewport, theme: CanvasTheme): void {
  const bgRgb = parseCssRgb(theme.surface, [255, 255, 255]);
  const palette: readonly [RgbTuple, RgbTuple, RgbTuple, RgbTuple] = [
    parseCssRgb(theme.err, [207, 34, 46]),
    parseCssRgb(theme.ok, [26, 127, 55]),
    parseCssRgb(theme.gold, [154, 103, 0]),
    parseCssRgb(theme.accent, [9, 105, 218]),
  ];
  const gap = vp.cellSize >= 10 ? 1.5 : 0;
  const size = Math.max(2, vp.cellSize - gap);
  for (const h of frame.houses) {
    drawHouseTile(ctx, h, vp, bgRgb, palette, size, theme);
  }
}

function drawHouseTile(
  ctx: CanvasRenderingContext2D,
  h: HouseCell,
  vp: Viewport,
  bgRgb: RgbTuple,
  palette: readonly [RgbTuple, RgbTuple, RgbTuple, RgbTuple],
  size: number,
  theme: CanvasTheme,
): void {
  const base = courierRgb(h.visitedByMask, palette);
  const t = Math.min(1, 0.35 + Math.min(5, h.presents) * 0.13);
  const [r, g, b] = mixRgb(bgRgb, base, t);
  const [cx, cy] = cellCenter(vp, h.x, h.y);
  ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
  ctx.fillRect(cx - size / 2, cy - size / 2, size, size);
  if (vp.cellSize >= 24) {
    ctx.fillStyle = theme.text;
    ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(h.presents), cx, cy);
  }
}

function drawOriginAndCouriers(ctx: CanvasRenderingContext2D, frame: DeliveryFrame, vp: Viewport, theme: CanvasTheme): void {
  const [ox, oy] = cellCenter(vp, 0, 0);
  ctx.save();
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(ox, oy, Math.max(5, Math.min(14, vp.cellSize * 0.42)), 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const colors = [theme.err, theme.ok, theme.accent];
  for (let c = 0; c < frame.courierPositions.length; c += 1) {
    const pos = frame.courierPositions[c]!;
    const [cx, cy] = cellCenter(vp, pos.x, pos.y);
    const active = frame.activeCourier === c;
    const radius = Math.max(4, Math.min(9, vp.cellSize * 0.28)) + (active ? 1.5 : 0);
    ctx.save();
    ctx.fillStyle = colors[c % colors.length]!;
    ctx.strokeStyle = theme.surface;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function renderGrid(canvas: HTMLCanvasElement, frame: DeliveryFrame): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  const vp = computeViewport(frame);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawHouses(ctx, frame, vp, theme);
  drawOriginAndCouriers(ctx, frame, vp, theme);
  ctx.fillStyle = theme.muted;
  ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textBaseline = 'bottom';
  ctx.textAlign = 'left';
  ctx.fillText(`x:[${frame.bounds.minX}..${frame.bounds.maxX}] y:[${frame.bounds.minY}..${frame.bounds.maxY}]`, 10, CANVAS_H - 6);
}

export interface DeliveryGridCanvasProps {
  readonly frame: DeliveryFrame;
}

/** HiDPI Canvas 2D delivery grid visualizer for AoC 2015 Day 3. */
export function DeliveryGridCanvas({ frame }: DeliveryGridCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderGrid(canvasRef.current, frame);
  }, [frame]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Delivery grid at move ${frame.moveIndex} with ${frame.uniqueHouseCount} houses visited`}
      style={{
        width: '100%', maxWidth: `${CANVAS_W}px`, aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        display: 'block', borderRadius: '8px', border: '1px solid var(--border)',
      }}
    />
  );
}
