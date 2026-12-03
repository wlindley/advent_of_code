import { useEffect, useRef } from 'react';
import {
  mixRgb, parseCssRgb, prepareHiDpiCanvas, resolveCanvasTheme,
  type CanvasTheme, type RgbTuple,
} from '../../../../shared/viz';
import type { GridPoint, TaxicabTraceFrame } from '../index';

const CANVAS_W = 540;
const CANVAS_H = 380;
const PAD = 38;
const HEADING_ANGLES = [-Math.PI / 2, 0, Math.PI / 2, Math.PI] as const;

interface Viewport { readonly midX: number; readonly midY: number; readonly scale: number; }

function rgbCss(rgb: RgbTuple): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function computeViewport(points: readonly GridPoint[]): Viewport {
  let minX = 0; let maxX = 0; let minY = 0; let maxY = 0;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const spanX = Math.max(4, maxX - minX);
  const spanY = Math.max(4, maxY - minY);
  const scale = Math.min((CANVAS_W - PAD * 2) / spanX, (CANVAS_H - PAD * 2) / spanY);
  return { midX: (minX + maxX) / 2, midY: (minY + maxY) / 2, scale };
}

function toCanvas(p: GridPoint, vp: Viewport): GridPoint {
  return { x: CANVAS_W / 2 + (p.x - vp.midX) * vp.scale, y: CANVAS_H / 2 - (p.y - vp.midY) * vp.scale };
}

function pickGridStep(scale: number): number {
  const minWorld = 28 / scale;
  const pow = Math.pow(10, Math.floor(Math.log10(minWorld)));
  for (const mult of [1, 2, 5, 10]) {
    if (mult * pow >= minWorld) return mult * pow;
  }
  return 10 * pow;
}

function drawStreetGrid(ctx: CanvasRenderingContext2D, vp: Viewport, theme: CanvasTheme): void {
  const step = pickGridStep(vp.scale);
  const gridRgb = mixRgb(parseCssRgb(theme.bg, [246, 248, 250]), parseCssRgb(theme.border, [208, 215, 222]), 0.65);
  ctx.strokeStyle = rgbCss(gridRgb);
  ctx.lineWidth = 1;
  const halfW = (CANVAS_W / 2) / vp.scale;
  const halfH = (CANVAS_H / 2) / vp.scale;
  for (let gx = Math.floor((vp.midX - halfW) / step) * step; gx <= Math.ceil((vp.midX + halfW) / step) * step; gx += step) {
    const sx = CANVAS_W / 2 + (gx - vp.midX) * vp.scale;
    ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, CANVAS_H); ctx.stroke();
  }
  for (let gy = Math.floor((vp.midY - halfH) / step) * step; gy <= Math.ceil((vp.midY + halfH) / step) * step; gy += step) {
    const sy = CANVAS_H / 2 - (gy - vp.midY) * vp.scale;
    ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(CANVAS_W, sy); ctx.stroke();
  }
}

function drawOriginCrosshair(ctx: CanvasRenderingContext2D, vp: Viewport, theme: CanvasTheme): void {
  const o = toCanvas({ x: 0, y: 0 }, vp);
  ctx.save();
  ctx.strokeStyle = theme.muted; ctx.lineWidth = 1; ctx.globalAlpha = 0.5; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(o.x, 0); ctx.lineTo(o.x, CANVAS_H); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, o.y); ctx.lineTo(CANVAS_W, o.y); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = theme.surface; ctx.strokeStyle = theme.muted; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(o.x, o.y, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}

function drawManhattanBracket(ctx: CanvasRenderingContext2D, pos: GridPoint, vp: Viewport, theme: CanvasTheme): void {
  if (pos.x === 0 && pos.y === 0) return;
  const o = toCanvas({ x: 0, y: 0 }, vp);
  const corner = toCanvas({ x: pos.x, y: 0 }, vp);
  const target = toCanvas(pos, vp);
  ctx.save();
  ctx.strokeStyle = theme.gold; ctx.lineWidth = 1.75; ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(corner.x, corner.y); ctx.lineTo(target.x, target.y); ctx.stroke();
  ctx.restore();
}

function drawRoutePolyline(ctx: CanvasRenderingContext2D, path: readonly GridPoint[], vp: Viewport, theme: CanvasTheme): void {
  if (path.length < 2) return;
  const startRgb = parseCssRgb(theme.muted, [89, 99, 110]);
  const endRgb = parseCssRgb(theme.accent, [9, 105, 218]);
  const segments = path.length - 1;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.lineWidth = segments > 80 ? 2 : 2.6;
  for (let i = 0; i < segments; i += 1) {
    const a = toCanvas(path[i]!, vp);
    const b = toCanvas(path[i + 1]!, vp);
    ctx.strokeStyle = rgbCss(mixRgb(startRgb, endRgb, segments === 1 ? 1 : i / (segments - 1)));
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
}

function drawHeadingArrow(ctx: CanvasRenderingContext2D, pos: GridPoint, heading: number, vp: Viewport, theme: CanvasTheme): void {
  const c = toCanvas(pos, vp);
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.rotate(HEADING_ANGLES[heading] ?? -Math.PI / 2);
  ctx.fillStyle = theme.accent; ctx.strokeStyle = theme.surface; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-6, -6); ctx.lineTo(-3, 0); ctx.lineTo(-6, 6); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawRevisitStar(ctx: CanvasRenderingContext2D, revisit: GridPoint, vp: Viewport, theme: CanvasTheme): void {
  const c = toCanvas(revisit, vp);
  ctx.save();
  ctx.fillStyle = theme.ok; ctx.strokeStyle = theme.surface; ctx.lineWidth = 1.75;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? 9.5 : 4.2;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = c.x + Math.cos(angle) * r;
    const py = c.y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function renderStreetGrid(canvas: HTMLCanvasElement, frame: TaxicabTraceFrame, boundsPoints: readonly GridPoint[]): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  const vp = computeViewport(boundsPoints);
  ctx.fillStyle = theme.bg; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawStreetGrid(ctx, vp, theme);
  drawOriginCrosshair(ctx, vp, theme);
  drawManhattanBracket(ctx, frame.position, vp, theme);
  drawRoutePolyline(ctx, frame.pathPoints, vp, theme);
  drawHeadingArrow(ctx, frame.position, frame.heading, vp, theme);
  if (frame.revisitPoint !== null) drawRevisitStar(ctx, frame.revisitPoint, vp, theme);
}

/** HiDPI Canvas 2D city street grid visualizer for AoC 2016 Day 1. */
export function StreetGridCanvas({
  frame, boundsPoints,
}: { readonly frame: TaxicabTraceFrame; readonly boundsPoints: readonly GridPoint[] }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderStreetGrid(canvasRef.current, frame, boundsPoints);
  }, [frame, boundsPoints]);
  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Taxicab street grid at step ${frame.step}: ${frame.summary}`}
      style={{
        width: '100%', maxWidth: `${CANVAS_W}px`, aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        display: 'block', borderRadius: '8px', border: '1px solid var(--border)',
      }}
    />
  );
}
