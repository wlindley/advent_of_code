import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
} from '../../../../shared/viz/canvasTokens';
import type { YardTraceStep } from '../types';

const CANVAS_SIZE = 440;
const PAD = 18;
const INNER = CANVAS_SIZE - PAD * 2;

interface GridLayout {
  readonly cellPx: number;
  readonly originX: number;
  readonly originY: number;
  readonly gridW: number;
  readonly gridH: number;
}

function computeLayout(width: number, height: number): GridLayout {
  const cellPx = Math.min(INNER / width, INNER / height);
  const gridW = cellPx * width;
  const gridH = cellPx * height;
  return {
    cellPx,
    originX: PAD + (INNER - gridW) / 2,
    originY: PAD + (INNER - gridH) / 2,
    gridW,
    gridH,
  };
}

function isCornerCell(x: number, y: number, width: number, height: number): boolean {
  return (x === 0 || x === width - 1) && (y === 0 || y === height - 1);
}

function drawCells(
  ctx: CanvasRenderingContext2D,
  step: YardTraceStep,
  layout: GridLayout,
  cornersStuckOn: boolean,
  theme: CanvasTheme,
): void {
  const surfaceRgb = parseCssRgb(theme.surface, [255, 255, 255]);
  const borderRgb = parseCssRgb(theme.border, [208, 215, 222]);
  const [offR, offG, offB] = mixRgb(surfaceRgb, borderRgb, 0.35);
  const offColor = `rgb(${offR}, ${offG}, ${offB})`;
  const gap = layout.cellPx >= 6 ? Math.min(2, layout.cellPx * 0.14) : 0;
  const drawSize = Math.max(1, layout.cellPx - gap);

  for (let y = 0; y < step.height; y += 1) {
    const rowOffset = y * step.width;
    const py = layout.originY + y * layout.cellPx + gap / 2;
    for (let x = 0; x < step.width; x += 1) {
      const px = layout.originX + x * layout.cellPx + gap / 2;
      const lit = step.cells[rowOffset + x] === 1;
      const pinned = cornersStuckOn && isCornerCell(x, y, step.width, step.height);
      ctx.fillStyle = pinned ? theme.gold : lit ? theme.ok : offColor;
      ctx.fillRect(px, py, drawSize, drawSize);
    }
  }
}

function drawCornerPins(
  ctx: CanvasRenderingContext2D,
  step: YardTraceStep,
  layout: GridLayout,
  theme: CanvasTheme,
): void {
  const corners: ReadonlyArray<readonly [number, number]> = [
    [0, 0],
    [step.width - 1, 0],
    [0, step.height - 1],
    [step.width - 1, step.height - 1],
  ];
  const markerSize = Math.max(6, layout.cellPx);
  ctx.strokeStyle = theme.text;
  ctx.lineWidth = 1.5;
  for (const [cx, cy] of corners) {
    const x = layout.originX + cx * layout.cellPx + layout.cellPx / 2 - markerSize / 2;
    const y = layout.originY + cy * layout.cellPx + layout.cellPx / 2 - markerSize / 2;
    ctx.fillStyle = theme.gold;
    ctx.fillRect(x, y, markerSize, markerSize);
    ctx.strokeRect(x, y, markerSize, markerSize);
  }
}

function drawChrome(
  ctx: CanvasRenderingContext2D,
  step: YardTraceStep,
  layout: GridLayout,
  theme: CanvasTheme,
): void {
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.strokeRect(layout.originX, layout.originY, layout.gridW, layout.gridH);
  ctx.fillStyle = theme.muted;
  ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`0,0`, layout.originX, 3);
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText(`${step.width - 1},${step.height - 1}`, layout.originX + layout.gridW, CANVAS_SIZE - 2);
}

function renderYardCanvas(
  canvas: HTMLCanvasElement,
  step: YardTraceStep,
  cornersStuckOn: boolean,
): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_SIZE, CANVAS_SIZE);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  const layout = computeLayout(step.width, step.height);

  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  ctx.fillStyle = theme.surface;
  ctx.fillRect(layout.originX, layout.originY, layout.gridW, layout.gridH);
  drawCells(ctx, step, layout, cornersStuckOn, theme);
  if (cornersStuckOn) drawCornerPins(ctx, step, layout, theme);
  drawChrome(ctx, step, layout, theme);
}

export interface YardLifeCanvasProps {
  readonly step: YardTraceStep;
  readonly cornersStuckOn: boolean;
}

/** HiDPI Canvas 2D matrix view for the Day 18 yard light automaton. */
export function YardLifeCanvas({ step, cornersStuckOn }: YardLifeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) {
      renderYardCanvas(canvasRef.current, step, cornersStuckOn);
    }
  }, [step, cornersStuckOn]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Yard light grid generation ${step.generation} of ${step.totalGenerations}, ${step.litCount} lights on`}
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
