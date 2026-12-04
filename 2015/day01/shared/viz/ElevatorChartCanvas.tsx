import { useEffect, useRef } from 'react';
import { prepareHiDpiCanvas, resolveCanvasTheme, type CanvasTheme } from '../../../../shared/viz';
import type { ElevatorFrame } from '../index';

const CANVAS_W = 580;
const CANVAS_H = 300;
const PAD_L = 48;
const PAD_R = 24;
const PAD_T = 22;
const PAD_B = 28;
const PLOT_W = CANVAS_W - PAD_L - PAD_R;
const PLOT_H = CANVAS_H - PAD_T - PAD_B;

interface ChartBounds { readonly yMin: number; readonly yMax: number; readonly totalSteps: number; }

function toX(position: number, totalSteps: number): number {
  return PAD_L + (totalSteps <= 0 ? 0 : position / totalSteps) * PLOT_W;
}

function toY(floor: number, yMin: number, yMax: number): number {
  return PAD_T + ((yMax - floor) / Math.max(1, yMax - yMin)) * PLOT_H;
}

function drawGridAndThresholds(ctx: CanvasRenderingContext2D, bounds: ChartBounds, theme: CanvasTheme): void {
  const { yMin, yMax } = bounds;
  ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'right';
  const levels = Array.from(new Set([yMax, 0, -1, yMin]));
  for (const level of levels) {
    const y = toY(level, yMin, yMax);
    ctx.save();
    ctx.strokeStyle = level === -1 ? theme.gold : level === 0 ? theme.muted : theme.border;
    ctx.lineWidth = level === 0 || level === -1 ? 1.4 : 1;
    if (level === -1) ctx.setLineDash([5, 4]);
    if (level !== 0 && level !== -1) ctx.globalAlpha = 0.6;
    ctx.beginPath(); ctx.moveTo(PAD_L, y); ctx.lineTo(PAD_L + PLOT_W, y); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = level === -1 ? theme.gold : theme.muted;
    ctx.fillText(String(level), PAD_L - 8, y);
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = theme.gold;
  ctx.fillText('basement (-1)', PAD_L + 6, toY(-1, yMin, yMax) - 10);
}

function drawElevationCurve(ctx: CanvasRenderingContext2D, frame: ElevatorFrame, bounds: ChartBounds, theme: CanvasTheme): void {
  const floors = frame.recentFloors;
  if (floors.length < 2) return;
  const zeroY = toY(0, bounds.yMin, bounds.yMax);
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < floors.length; i += 1) {
    const x = toX((i / (floors.length - 1)) * frame.position, bounds.totalSteps);
    const y = toY(floors[i]!, bounds.yMin, bounds.yMax);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = theme.accent; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.stroke();
  ctx.lineTo(toX(frame.position, bounds.totalSteps), zeroY);
  ctx.lineTo(toX(0, bounds.totalSteps), zeroY);
  ctx.closePath();
  ctx.fillStyle = theme.accent; ctx.globalAlpha = 0.12;
  ctx.fill();
  ctx.restore();
}

function drawPin(ctx: CanvasRenderingContext2D, x: number, y: number, fill: string, stroke: string, radius: number): void {
  ctx.save();
  ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawMarkers(ctx: CanvasRenderingContext2D, frame: ElevatorFrame, bounds: ChartBounds, theme: CanvasTheme): void {
  if (frame.firstBasementPosition !== null) {
    drawPin(ctx, toX(frame.firstBasementPosition, bounds.totalSteps), toY(-1, bounds.yMin, bounds.yMax), theme.gold, theme.surface, 5.5);
  }
  const pinColor = frame.floor < 0 ? theme.gold : theme.ok;
  drawPin(ctx, toX(frame.position, bounds.totalSteps), toY(frame.floor, bounds.yMin, bounds.yMax), pinColor, theme.surface, 6);
}

function renderChart(canvas: HTMLCanvasElement, frame: ElevatorFrame, minFloorBound: number, maxFloorBound: number): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  const bounds: ChartBounds = {
    yMin: Math.min(-2, minFloorBound),
    yMax: Math.max(2, maxFloorBound),
    totalSteps: Math.max(1, frame.totalSteps),
  };
  ctx.fillStyle = theme.bg; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawGridAndThresholds(ctx, bounds, theme);
  drawElevationCurve(ctx, frame, bounds, theme);
  drawMarkers(ctx, frame, bounds, theme);
  ctx.fillStyle = theme.muted; ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textBaseline = 'top'; ctx.textAlign = 'left';
  ctx.fillText('pos 0', PAD_L, CANVAS_H - 18);
  ctx.textAlign = 'right';
  ctx.fillText(`pos ${frame.totalSteps.toLocaleString()}`, PAD_L + PLOT_W, CANVAS_H - 18);
}

export interface ElevatorChartCanvasProps {
  readonly frame: ElevatorFrame;
  readonly minFloorBound: number;
  readonly maxFloorBound: number;
}

/** HiDPI Canvas 2D floor-elevation profile visualizer for AoC 2015 Day 1. */
export function ElevatorChartCanvas({ frame, minFloorBound, maxFloorBound }: ElevatorChartCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) {
      renderChart(canvasRef.current, frame, minFloorBound, maxFloorBound);
    }
  }, [frame, minFloorBound, maxFloorBound]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Elevator floor profile at position ${frame.position} on floor ${frame.floor}`}
      style={{
        width: '100%', maxWidth: `${CANVAS_W}px`, aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        display: 'block', borderRadius: '8px', border: '1px solid var(--border)',
      }}
    />
  );
}
