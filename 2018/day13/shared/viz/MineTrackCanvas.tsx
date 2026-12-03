import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
} from '../../../../shared/viz';
import type { CartPoint, CartSnapshot, CartTraceFrame, Direction, TrackMap } from '../types';

const CANVAS_SIZE = 600;
const PADDING = 16;
const DIR_ANGLES: readonly number[] = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];

interface TrackLayout {
  readonly ox: number;
  readonly oy: number;
  readonly cell: number;
}

interface TrackPalette extends CanvasTheme {
  readonly railColor: string;
}

function buildPalette(canvas: HTMLCanvasElement): TrackPalette {
  const theme = resolveCanvasTheme(canvas);
  const borderRgb = parseCssRgb(theme.border, [208, 215, 222]);
  const textRgb = parseCssRgb(theme.text, [31, 35, 40]);
  const [r, g, b] = mixRgb(borderRgb, textRgb, 0.35);
  return { ...theme, railColor: `rgb(${r}, ${g}, ${b})` };
}

function drawTrackCell(ctx: CanvasRenderingContext2D, ch: string, cx: number, cy: number, half: number): void {
  if (ch === '-' || ch === '+') {
    ctx.moveTo(cx - half, cy);
    ctx.lineTo(cx + half, cy);
  }
  if (ch === '|' || ch === '+') {
    ctx.moveTo(cx, cy - half);
    ctx.lineTo(cx, cy + half);
  }
  if (ch === '/') {
    ctx.moveTo(cx - half * 0.75, cy + half * 0.75);
    ctx.lineTo(cx + half * 0.75, cy - half * 0.75);
  }
  if (ch === '\\') {
    ctx.moveTo(cx - half * 0.75, cy - half * 0.75);
    ctx.lineTo(cx + half * 0.75, cy + half * 0.75);
  }
}

function drawRails(ctx: CanvasRenderingContext2D, track: TrackMap, layout: TrackLayout, railColor: string): void {
  const half = layout.cell * 0.5;
  ctx.save();
  ctx.strokeStyle = railColor;
  ctx.lineWidth = Math.max(1, Math.min(2.5, layout.cell * 0.16));
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let y = 0; y < track.height; y += 1) {
    const row = track.rows[y]!;
    const cy = layout.oy + (y + 0.5) * layout.cell;
    for (let x = 0; x < track.width; x += 1) {
      const ch = row[x]!;
      if (ch !== ' ') drawTrackCell(ctx, ch, layout.ox + (x + 0.5) * layout.cell, cy, half);
    }
  }
  ctx.stroke();
  ctx.restore();
}

function drawCart(ctx: CanvasRenderingContext2D, cart: CartSnapshot, layout: TrackLayout, color: string): void {
  const cx = layout.ox + (cart.x + 0.5) * layout.cell;
  const cy = layout.oy + (cart.y + 0.5) * layout.cell;
  const radius = Math.max(4, Math.min(11, layout.cell * 0.42));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(DIR_ANGLES[cart.dir as Direction]!);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(radius, 0);
  ctx.lineTo(-radius * 0.72, -radius * 0.68);
  ctx.lineTo(-radius * 0.72, radius * 0.68);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCrashMarker(ctx: CanvasRenderingContext2D, pt: CartPoint, layout: TrackLayout, color: string): void {
  const cx = layout.ox + (pt.x + 0.5) * layout.cell;
  const cy = layout.oy + (pt.y + 0.5) * layout.cell;
  const r = Math.max(4.5, Math.min(11, layout.cell * 0.42));
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy - r);
  ctx.lineTo(cx + r, cy + r);
  ctx.moveTo(cx + r, cy - r);
  ctx.lineTo(cx - r, cy + r);
  ctx.stroke();
  ctx.restore();
}

function drawTargetRing(ctx: CanvasRenderingContext2D, pt: CartPoint, layout: TrackLayout, color: string): void {
  const cx = layout.ox + (pt.x + 0.5) * layout.cell;
  const cy = layout.oy + (pt.y + 0.5) * layout.cell;
  const r = Math.max(8, Math.min(16, layout.cell * 0.65));
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function renderTrackCanvas(canvas: HTMLCanvasElement, track: TrackMap, frame: CartTraceFrame): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_SIZE, CANVAS_SIZE);
  if (ctx === null) return;
  const palette = buildPalette(canvas);
  ctx.fillStyle = palette.surface;
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  const avail = CANVAS_SIZE - 2 * PADDING;
  const cell = Math.min(avail / track.width, avail / track.height);
  const layout: TrackLayout = {
    ox: (CANVAS_SIZE - track.width * cell) / 2,
    oy: (CANVAS_SIZE - track.height * cell) / 2,
    cell,
  };
  drawRails(ctx, track, layout, palette.railColor);
  for (const crash of frame.crashes) drawCrashMarker(ctx, crash, layout, palette.err);
  for (const cart of frame.carts) {
    if (cart.alive) drawCart(ctx, cart, layout, palette.accent);
  }
  if (frame.target !== null) drawTargetRing(ctx, frame.target, layout, palette.gold);
}

/** HiDPI Canvas 2D renderer displaying mine rails, moving carts, crashes, and final target. */
export function MineTrackCanvas({ track, frame }: { readonly track: TrackMap; readonly frame: CartTraceFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (canvasRef.current !== null) renderTrackCanvas(canvasRef.current, track, frame);
  }, [track, frame]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Mine track ${track.width} by ${track.height} at tick ${frame.tick}`}
      style={{
        width: '100%',
        maxWidth: `${CANVAS_SIZE}px`,
        aspectRatio: '1 / 1',
        height: 'auto',
        display: 'block',
        margin: '0 auto',
        borderRadius: '6px',
        border: '1px solid var(--border)',
      }}
    />
  );
}
