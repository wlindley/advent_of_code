import { useEffect, useRef } from 'react';
import {
  prepareHiDpiCanvas, resolveCanvasTheme, type CanvasTheme,
} from '../../../../shared/viz/canvasTokens';
import type { HexCoord, HexTraceFrame } from '../index';

const CANVAS_W = 540;
const CANVAS_H = 380;
const PAD = 38;
const SQRT3 = Math.sqrt(3);

interface Point2D { readonly x: number; readonly y: number; }
type ProjectFn = (coord: HexCoord) => Point2D;

function projectAxial(coord: HexCoord): Point2D {
  return { x: 1.5 * coord.q, y: SQRT3 * (coord.r + coord.q / 2) };
}

function createProjector(points: readonly HexCoord[]): ProjectFn {
  let minX = 0; let maxX = 0; let minY = 0; let maxY = 0;
  for (const c of points) {
    const p = projectAxial(c);
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const scale = Math.min((CANVAS_W - PAD * 2) / Math.max(2, maxX - minX), (CANVAS_H - PAD * 2) / Math.max(2, maxY - minY));
  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;
  return (coord: HexCoord): Point2D => {
    const p = projectAxial(coord);
    return { x: CANVAS_W / 2 + (p.x - midX) * scale, y: CANVAS_H / 2 + (p.y - midY) * scale };
  };
}

function drawOriginAxes(ctx: CanvasRenderingContext2D, origin: Point2D, theme: CanvasTheme): void {
  ctx.save();
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 4]);
  for (const deg of [90, 30, 150]) {
    const rad = (deg * Math.PI) / 180;
    const dx = Math.cos(rad) * 700;
    const dy = Math.sin(rad) * 700;
    ctx.beginPath();
    ctx.moveTo(origin.x - dx, origin.y - dy);
    ctx.lineTo(origin.x + dx, origin.y + dy);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTrailAndGeodesic(
  ctx: CanvasRenderingContext2D, trail: readonly HexCoord[], origin: Point2D, current: Point2D, toCanvas: ProjectFn, theme: CanvasTheme,
): void {
  if (trail.length >= 2) {
    ctx.save();
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    const first = toCanvas(trail[0]!);
    ctx.moveTo(first.x, first.y);
    for (let i = 1; i < trail.length; i += 1) {
      const pt = toCanvas(trail[i]!);
      ctx.lineTo(pt.x, pt.y);
    }
    ctx.stroke();
    ctx.restore();
  }
  ctx.save();
  ctx.strokeStyle = theme.gold;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(origin.x, origin.y);
  ctx.lineTo(current.x, current.y);
  ctx.stroke();
  ctx.restore();
}

function drawDot(
  ctx: CanvasRenderingContext2D, pt: Point2D, radius: number, fill: string, stroke: string,
): void {
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function renderHexTrailCanvas(
  canvas: HTMLCanvasElement, frame: HexTraceFrame, fullTrail: readonly HexCoord[],
): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const toCanvas = createProjector([{ q: 0, r: 0 }, ...fullTrail, frame.furthestPos]);
  const origin = toCanvas({ q: 0, r: 0 });
  const current = toCanvas(frame.position);
  const peak = toCanvas(frame.furthestPos);
  drawOriginAxes(ctx, origin, theme);
  drawTrailAndGeodesic(ctx, frame.trail, origin, current, toCanvas, theme);
  ctx.strokeStyle = theme.err;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(peak.x, peak.y, 9.5, 0, Math.PI * 2);
  ctx.stroke();
  drawDot(ctx, peak, 3.2, theme.err, theme.surface);
  drawDot(ctx, origin, 5, theme.ok, theme.surface);
  drawDot(ctx, current, 5.5, theme.gold, theme.surface);
  ctx.fillStyle = theme.muted;
  ctx.font = '600 11px ui-monospace, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`Origin (0,0) · Current (${frame.position.q}, ${frame.position.r})`, 12, 18);
  ctx.textAlign = 'right';
  ctx.fillText(`Peak (${frame.furthestPos.q}, ${frame.furthestPos.r}) d=${frame.maxDistance}`, CANVAS_W - 12, 18);
}

/** HiDPI Canvas 2D axial hex-trail visualizer for AoC 2017 Day 11. */
export function HexTrailCanvas({ frame, fullTrail }: { readonly frame: HexTraceFrame; readonly fullTrail: readonly HexCoord[] }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderHexTrailCanvas(canvasRef.current, frame, fullTrail);
  }, [frame, fullTrail]);
  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Hex grid walk: ${frame.summary}`}
      style={{ width: '100%', maxWidth: `${CANVAS_W}px`, aspectRatio: `${CANVAS_W} / ${CANVAS_H}`, display: 'block', borderRadius: '8px', border: '1px solid var(--border)' }}
    />
  );
}
