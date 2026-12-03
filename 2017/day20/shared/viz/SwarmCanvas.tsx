import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
} from '../../../../shared/viz';
import type { SwarmPointSnapshot, SwarmTraceFrame } from '../index';

const CANVAS_W = 640;
const CANVAS_H = 480;
const PAD = 24;
const TOP_Y = 34;

interface Viewport {
  readonly minX: number;
  readonly minY: number;
  readonly spanX: number;
  readonly spanY: number;
  readonly plotW: number;
  readonly plotH: number;
}

function projectPoint(pt: { readonly x: number; readonly y: number; readonly z: number }): readonly [number, number] {
  return [pt.x + pt.z * 0.45, -pt.y - pt.z * 0.25];
}

function computeViewport(particles: readonly SwarmPointSnapshot[]): Viewport {
  let minX = 0;
  let maxX = 0;
  let minY = 0;
  let maxY = 0;
  for (const pt of particles) {
    if (!pt.alive && !pt.collidedNow) continue;
    const [px, py] = projectPoint(pt);
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
  }
  const rawW = Math.max(4, maxX - minX);
  const rawH = Math.max(4, maxY - minY);
  const padX = rawW * 0.12;
  const padY = rawH * 0.12;
  return {
    minX: minX - padX,
    minY: minY - padY,
    spanX: rawW + padX * 2,
    spanY: rawH + padY * 2,
    plotW: CANVAS_W - PAD * 2,
    plotH: CANVAS_H - TOP_Y - PAD,
  };
}

function toCanvasXY(vp: Viewport, x: number, y: number, z: number): readonly [number, number] {
  const [px, py] = projectPoint({ x, y, z });
  return [PAD + ((px - vp.minX) / vp.spanX) * vp.plotW, TOP_Y + ((py - vp.minY) / vp.spanY) * vp.plotH];
}

function drawOriginCrosshair(ctx: CanvasRenderingContext2D, vp: Viewport, theme: CanvasTheme): void {
  ctx.fillStyle = theme.surface;
  ctx.fillRect(PAD, TOP_Y, vp.plotW, vp.plotH);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.strokeRect(PAD - 0.5, TOP_Y - 0.5, vp.plotW + 1, vp.plotH + 1);
  const [ox, oy] = toCanvasXY(vp, 0, 0, 0);
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(PAD, oy);
  ctx.lineTo(PAD + vp.plotW, oy);
  ctx.moveTo(ox, TOP_Y);
  ctx.lineTo(ox, TOP_Y + vp.plotH);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = theme.muted;
  ctx.font = '600 10px ui-monospace, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillText('<0,0,0>', Math.min(ox + 5, CANVAS_W - PAD - 48), Math.max(oy - 4, TOP_Y + 14));
}

function drawAliveDots(ctx: CanvasRenderingContext2D, frame: SwarmTraceFrame, vp: Viewport, theme: CanvasTheme): void {
  const [r, g, b] = mixRgb(parseCssRgb(theme.surface, [255, 255, 255]), parseCssRgb(theme.accent, [9, 105, 218]), 0.78);
  const dotRadius = frame.particles.length > 250 ? 2.1 : 3.5;
  ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
  for (const pt of frame.particles) {
    if (!pt.alive || pt.id === frame.focusParticleId) continue;
    const [cx, cy] = toCanvasXY(vp, pt.x, pt.y, pt.z);
    ctx.beginPath();
    ctx.arc(cx, cy, dotRadius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCollisionBursts(ctx: CanvasRenderingContext2D, frame: SwarmTraceFrame, vp: Viewport, theme: CanvasTheme): void {
  ctx.strokeStyle = theme.err;
  ctx.fillStyle = theme.gold;
  ctx.lineWidth = 2;
  for (const pt of frame.particles) {
    if (!pt.collidedNow) continue;
    const [cx, cy] = toCanvasXY(vp, pt.x, pt.y, pt.z);
    ctx.beginPath();
    ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawFocusMarker(ctx: CanvasRenderingContext2D, frame: SwarmTraceFrame, vp: Viewport, theme: CanvasTheme): void {
  if (frame.focusParticleId < 0) return;
  const focus = frame.particles.find((pt) => pt.id === frame.focusParticleId);
  if (focus === undefined) return;
  const [cx, cy] = toCanvasXY(vp, focus.x, focus.y, focus.z);
  ctx.strokeStyle = theme.gold;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = theme.ok;
  ctx.beginPath();
  ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = theme.text;
  ctx.font = '700 11px ui-monospace, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`#${focus.id}`, Math.min(cx + 10, CANVAS_W - PAD - 36), cy);
}

function drawHeader(ctx: CanvasRenderingContext2D, frame: SwarmTraceFrame, theme: CanvasTheme): void {
  ctx.font = '600 11px ui-monospace, Menlo, monospace';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = theme.text;
  ctx.textAlign = 'left';
  ctx.fillText(`Tick ${frame.tick} · Step ${frame.step}/${frame.totalSteps}`, PAD, 21);
  ctx.textAlign = 'right';
  ctx.fillStyle = frame.mode === 'closest' ? theme.ok : theme.accent;
  const rightText =
    frame.mode === 'closest'
      ? `Closest: #${frame.focusParticleId}`
      : `Alive: ${frame.aliveCount} (${frame.destroyedNow} collided)`;
  ctx.fillText(rightText, CANVAS_W - PAD, 21);
}

function renderSwarmCanvas(canvas: HTMLCanvasElement, frame: SwarmTraceFrame): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  const vp = computeViewport(frame.particles);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawOriginCrosshair(ctx, vp, theme);
  drawAliveDots(ctx, frame, vp, theme);
  drawCollisionBursts(ctx, frame, vp, theme);
  drawFocusMarker(ctx, frame, vp, theme);
  drawHeader(ctx, frame, theme);
}

/** HiDPI Canvas 2D 3D-projected particle swarm visualizer for AoC 2017 Day 20. */
export function SwarmCanvas({ frame }: { readonly frame: SwarmTraceFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderSwarmCanvas(canvasRef.current, frame);
  }, [frame]);
  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Particle swarm frame: ${frame.summary}`}
      style={{
        width: '100%',
        maxWidth: `${CANVAS_W}px`,
        aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        display: 'block',
        borderRadius: '8px',
        border: '1px solid var(--border)',
      }}
    />
  );
}
