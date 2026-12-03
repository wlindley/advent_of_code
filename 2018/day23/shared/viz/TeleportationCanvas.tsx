import { useEffect, useRef } from 'react';
import { prepareHiDpiCanvas, resolveCanvasTheme, type CanvasTheme } from '../../../../shared/viz/canvasTokens';
import type { Box3D, Nanobot, Point3D, TeleportationTraceFrame } from '../index';

const CANVAS_W = 720;
const CANVAS_H = 250;
const PAD = 12;
const PANEL = 224;
const GAP = 12;

interface PlaneSpec {
  readonly label: string;
  readonly getH: (p: Point3D) => number;
  readonly getV: (p: Point3D) => number;
  readonly boxH: (b: Box3D) => number;
  readonly boxV: (b: Box3D) => number;
}

const PLANES: readonly PlaneSpec[] = [
  { label: 'XY', getH: (p) => p.x, getV: (p) => p.y, boxH: (b) => b.minX, boxV: (b) => b.minY },
  { label: 'XZ', getH: (p) => p.x, getV: (p) => p.z, boxH: (b) => b.minX, boxV: (b) => b.minZ },
  { label: 'YZ', getH: (p) => p.y, getV: (p) => p.z, boxH: (b) => b.minY, boxV: (b) => b.minZ },
];

interface Bounds {
  readonly minX: number;
  readonly minY: number;
  readonly minZ: number;
  readonly span: number;
}

function computeBounds(bots: readonly Nanobot[], optimal: Point3D | null): Bounds {
  let minX = 0, maxX = 0, minY = 0, maxY = 0, minZ = 0, maxZ = 0;
  for (const b of bots) {
    minX = Math.min(minX, b.x); maxX = Math.max(maxX, b.x);
    minY = Math.min(minY, b.y); maxY = Math.max(maxY, b.y);
    minZ = Math.min(minZ, b.z); maxZ = Math.max(maxZ, b.z);
  }
  if (optimal !== null) {
    minX = Math.min(minX, optimal.x); maxX = Math.max(maxX, optimal.x);
    minY = Math.min(minY, optimal.y); maxY = Math.max(maxY, optimal.y);
    minZ = Math.min(minZ, optimal.z); maxZ = Math.max(maxZ, optimal.z);
  }
  const rawSpan = Math.max(4, maxX - minX, maxY - minY, maxZ - minZ);
  const pad = rawSpan * 0.12;
  return { minX: (minX + maxX - rawSpan) / 2 - pad, minY: (minY + maxY - rawSpan) / 2 - pad, minZ: (minZ + maxZ - rawSpan) / 2 - pad, span: rawSpan + pad * 2 };
}

function toPx(val: number, min: number, span: number, origin: number): number {
  return origin + ((val - min) / span) * PANEL;
}

function drawCrosshair(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - size, cy); ctx.lineTo(cx + size, cy);
  ctx.moveTo(cx, cy - size); ctx.lineTo(cx, cy + size);
  ctx.stroke();
}

function drawDiamond(ctx: CanvasRenderingContext2D, cx: number, cy: number, rPx: number, color: string): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(cx, cy - rPx); ctx.lineTo(cx + rPx, cy);
  ctx.lineTo(cx, cy + rPx); ctx.lineTo(cx - rPx, cy);
  ctx.closePath();
  ctx.stroke();
}

function drawFocusBox(
  ctx: CanvasRenderingContext2D, box: Box3D, plane: PlaneSpec, minH: number, minV: number, span: number, ox: number, oy: number, theme: CanvasTheme,
): void {
  const x0 = Math.max(ox, toPx(plane.boxH(box), minH, span, ox));
  const y0 = Math.max(oy, toPx(plane.boxV(box), minV, span, oy));
  const x1 = Math.min(ox + PANEL, toPx(plane.boxH(box) + box.size, minH, span, ox));
  const y1 = Math.min(oy + PANEL, toPx(plane.boxV(box) + box.size, minV, span, oy));
  if (x1 <= x0 || y1 <= y0) return;
  ctx.strokeStyle = box.size === 1 ? theme.ok : theme.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(x0, y0, Math.max(2, x1 - x0), Math.max(2, y1 - y0));
}

function drawPlane(
  ctx: CanvasRenderingContext2D, frame: TeleportationTraceFrame, plane: PlaneSpec, idx: number, bounds: Bounds, activeSet: Set<number>, theme: CanvasTheme,
): void {
  const ox = PAD + idx * (PANEL + GAP);
  const oy = PAD;
  const minH = plane.label === 'YZ' ? bounds.minY : bounds.minX;
  const minV = plane.label === 'XY' ? bounds.minY : bounds.minZ;
  ctx.fillStyle = theme.surface; ctx.fillRect(ox, oy, PANEL, PANEL);
  ctx.strokeStyle = theme.border; ctx.lineWidth = 1; ctx.strokeRect(ox, oy, PANEL, PANEL);
  const dotR = frame.bots.length > 60 ? 2 : 3.2;
  const activeColor = frame.mode === 'strongest-range' ? theme.ok : theme.accent;
  for (const bot of frame.bots) {
    ctx.fillStyle = activeSet.has(bot.index) ? activeColor : theme.muted;
    ctx.beginPath();
    ctx.arc(toPx(plane.getH(bot), minH, bounds.span, ox), toPx(plane.getV(bot), minV, bounds.span, oy), dotR, 0, Math.PI * 2);
    ctx.fill();
  }
  drawCrosshair(ctx, toPx(0, minH, bounds.span, ox), toPx(0, minV, bounds.span, oy), 4, theme.border);
  if (frame.strongest !== null && frame.currentRadius !== null) {
    const sx = toPx(plane.getH(frame.strongest), minH, bounds.span, ox);
    const sy = toPx(plane.getV(frame.strongest), minV, bounds.span, oy);
    drawDiamond(ctx, sx, sy, (frame.currentRadius / bounds.span) * PANEL, theme.accent);
    drawCrosshair(ctx, sx, sy, 6, theme.gold);
  }
  if (frame.focusBox !== null) drawFocusBox(ctx, frame.focusBox, plane, minH, minV, bounds.span, ox, oy, theme);
  if (frame.optimalPoint !== null) {
    drawCrosshair(ctx, toPx(plane.getH(frame.optimalPoint), minH, bounds.span, ox), toPx(plane.getV(frame.optimalPoint), minV, bounds.span, oy), 7, theme.ok);
  }
  ctx.fillStyle = theme.text; ctx.font = 'bold 11px ui-monospace, Menlo, monospace';
  ctx.fillText(plane.label, ox + 7, oy + 15);
}

function renderCanvas(canvas: HTMLCanvasElement, frame: TeleportationTraceFrame): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  const bounds = computeBounds(frame.bots, frame.optimalPoint);
  const activeSet = new Set(frame.activeIndices);
  ctx.fillStyle = theme.bg; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  for (let i = 0; i < PLANES.length; i += 1) drawPlane(ctx, frame, PLANES[i]!, i, bounds, activeSet, theme);
}

/** HiDPI 3-plane orthographic Canvas 2D projection for Day 23 nanobots. */
export function TeleportationCanvas({ frame }: { readonly frame: TeleportationTraceFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderCanvas(canvasRef.current, frame);
  }, [frame]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Orthographic 3D projection of ${frame.bots.length} nanobots: ${frame.summary}`}
      style={{ width: '100%', maxWidth: `${CANVAS_W}px`, aspectRatio: `${CANVAS_W} / ${CANVAS_H}`, display: 'block', borderRadius: '8px' }}
    />
  );
}
