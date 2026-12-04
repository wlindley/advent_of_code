import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
} from '../../../../shared/viz';
import type { LightAction, LightGridFrame, LightInstruction } from '../types';

const CANVAS_SIZE = 436;
const PAD = 18;
const GRID_PX = CANVAS_SIZE - PAD * 2;

function drawHeatmap(
  ctx: CanvasRenderingContext2D,
  frame: LightGridFrame,
  scaleMax: number,
  theme: CanvasTheme,
): void {
  const surfaceRgb = parseCssRgb(theme.surface, [255, 255, 255]);
  const warnRgb = parseCssRgb(theme.warn, [191, 135, 0]);
  const goldRgb = parseCssRgb(theme.gold, [154, 103, 0]);
  const size = frame.previewSize;
  const cellPx = GRID_PX / size;

  ctx.fillStyle = theme.surface;
  ctx.fillRect(PAD, PAD, GRID_PX, GRID_PX);

  for (let py = 0; py < size; py += 1) {
    const rowOffset = py * size;
    for (let px = 0; px < size; px += 1) {
      const value = frame.previewCells[rowOffset + px]!;
      if (value <= 0) continue;
      const ratio = Math.min(1, value / scaleMax);
      const tone = mixRgb(warnRgb, goldRgb, ratio);
      const [r, g, b] = mixRgb(surfaceRgb, tone, 0.25 + 0.75 * ratio);
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.fillRect(PAD + px * cellPx, PAD + py * cellPx, Math.ceil(cellPx), Math.ceil(cellPx));
    }
  }
}

function actionColor(action: LightAction, theme: CanvasTheme): string {
  const palette: Readonly<Record<LightAction, string>> = {
    on: theme.ok,
    off: theme.err,
    toggle: theme.gold,
  };
  return palette[action];
}

function drawInstructionOverlay(
  ctx: CanvasRenderingContext2D,
  inst: LightInstruction,
  gridSize: number,
  theme: CanvasTheme,
): void {
  const rx = PAD + (inst.x1 / gridSize) * GRID_PX;
  const ry = PAD + (inst.y1 / gridSize) * GRID_PX;
  const rw = Math.max(2, ((inst.x2 - inst.x1 + 1) / gridSize) * GRID_PX);
  const rh = Math.max(2, ((inst.y2 - inst.y1 + 1) / gridSize) * GRID_PX);
  const stroke = actionColor(inst.action, theme);
  const [r, g, b] = parseCssRgb(stroke, [154, 103, 0]);

  ctx.save();
  ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.14)`;
  ctx.fillRect(rx, ry, rw, rh);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  if (inst.action === 'toggle') ctx.setLineDash([5, 3]);
  ctx.strokeRect(rx, ry, rw, rh);
  ctx.restore();
}

function drawFrameChrome(ctx: CanvasRenderingContext2D, gridSize: number, theme: CanvasTheme): void {
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.strokeRect(PAD, PAD, GRID_PX, GRID_PX);

  ctx.fillStyle = theme.muted;
  ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('0,0', PAD, 3);
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText(`${gridSize - 1},${gridSize - 1}`, PAD + GRID_PX, CANVAS_SIZE - 2);
}

function renderCanvas(canvas: HTMLCanvasElement, frame: LightGridFrame, scaleMax: number): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_SIZE, CANVAS_SIZE);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  drawHeatmap(ctx, frame, scaleMax, theme);
  if (frame.currentInstruction !== null) {
    drawInstructionOverlay(ctx, frame.currentInstruction, frame.gridSize, theme);
  }
  drawFrameChrome(ctx, frame.gridSize, theme);
}

export interface LightGridCanvasProps {
  readonly frame: LightGridFrame;
  readonly scaleMax: number;
}

/** HiDPI Canvas 2D heatmap visualizer for the 1000x1000 AoC 2015 Day 6 light grid. */
export function LightGridCanvas({ frame, scaleMax }: LightGridCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderCanvas(canvasRef.current, frame, scaleMax);
  }, [frame, scaleMax]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Light grid step ${frame.stepIndex}, total value ${frame.totalValue}`}
      style={{
        width: '100%',
        maxWidth: `${CANVAS_SIZE}px`,
        aspectRatio: '1 / 1',
        display: 'block',
        borderRadius: '8px',
        border: '1px solid var(--border)',
      }}
    />
  );
}
