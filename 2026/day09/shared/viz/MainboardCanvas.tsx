import { useEffect, useRef } from 'react';
import { prepareHiDpiCanvas, resolveCanvasTheme, type CanvasTheme } from '../../../../shared/viz';
import { isPipeChar, PIPE_MASK, type MainboardTraceStep, type PipeChar } from '../index';

const CANVAS_PX = 448;
const PAD_PX = 10;

export interface MainboardCanvasProps {
  readonly step: MainboardTraceStep;
  readonly initialKnownIndices: ReadonlySet<number>;
}

function addPipeSegments(
  ctx: CanvasRenderingContext2D,
  pipe: PipeChar,
  cx: number,
  cy: number,
  half: number,
): void {
  const mask = PIPE_MASK[pipe];
  if ((mask & 1) !== 0) {
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy - half);
  }
  if ((mask & 2) !== 0) {
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + half, cy);
  }
  if ((mask & 4) !== 0) {
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy + half);
  }
  if ((mask & 8) !== 0) {
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - half, cy);
  }
}

function paintCellBackground(
  ctx: CanvasRenderingContext2D, ch: string, x: number, y: number,
  cellSize: number, isActive: boolean, theme: CanvasTheme,
): void {
  if (ch === '#') {
    ctx.fillStyle = theme.muted;
    ctx.fillRect(x, y, cellSize, cellSize);
  } else if (isActive) {
    ctx.fillStyle = 'rgba(191, 135, 0, 0.2)';
    ctx.fillRect(x, y, cellSize, cellSize);
  } else if (ch === '.') {
    ctx.fillStyle = theme.surface;
    ctx.fillRect(x, y, cellSize, cellSize);
  }
  if (cellSize >= 10) {
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 0.6;
    ctx.strokeRect(x, y, cellSize, cellSize);
  }
}

function drawCellsBackground(
  ctx: CanvasRenderingContext2D, step: MainboardTraceStep, cellSize: number,
  ox: number, oy: number, activeSet: ReadonlySet<number>, theme: CanvasTheme,
): void {
  for (let r = 0; r < step.height; r += 1) {
    for (let c = 0; c < step.width; c += 1) {
      const idx = r * step.width + c;
      paintCellBackground(
        ctx, step.tiles[idx]!, ox + c * cellSize, oy + r * cellSize,
        cellSize, activeSet.has(idx), theme,
      );
    }
  }
}

function drawPipeLayer(
  ctx: CanvasRenderingContext2D,
  step: MainboardTraceStep,
  cellSize: number,
  ox: number,
  oy: number,
  color: string,
  includeCell: (idx: number) => boolean,
): void {
  const half = cellSize * 0.5;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.2, cellSize * 0.24);
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let r = 0; r < step.height; r += 1) {
    for (let c = 0; c < step.width; c += 1) {
      const idx = r * step.width + c;
      const ch = step.tiles[idx]!;
      if (!isPipeChar(ch) || !includeCell(idx)) continue;
      addPipeSegments(ctx, ch, ox + c * cellSize + half, oy + r * cellSize + half, half);
    }
  }
  ctx.stroke();
}

function drawScene(
  canvas: HTMLCanvasElement,
  step: MainboardTraceStep,
  initialKnownIndices: ReadonlySet<number>,
): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_PX, CANVAS_PX);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_PX, CANVAS_PX);

  const cellSize = (CANVAS_PX - PAD_PX * 2) / Math.max(step.width, step.height, 1);
  const ox = (CANVAS_PX - step.width * cellSize) * 0.5;
  const oy = (CANVAS_PX - step.height * cellSize) * 0.5;
  const activeSet = new Set(step.activeCells);

  drawCellsBackground(ctx, step, cellSize, ox, oy, activeSet, theme);
  drawPipeLayer(ctx, step, cellSize, ox, oy, theme.accent, (i) => initialKnownIndices.has(i));
  drawPipeLayer(ctx, step, cellSize, ox, oy, theme.ok, (i) => !initialKnownIndices.has(i) && !activeSet.has(i));
  drawPipeLayer(ctx, step, cellSize, ox, oy, theme.gold, (i) => activeSet.has(i));
}

/** HiDPI Canvas 2D renderer plotting intact, deduced, and active-wave PCB traces. */
export function MainboardCanvas({ step, initialKnownIndices }: MainboardCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas !== null) drawScene(canvas, step, initialKnownIndices);
  }, [step, initialKnownIndices]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', alignItems: 'center' }}>
      <canvas
        ref={canvasRef}
        style={{ width: `${CANVAS_PX}px`, maxWidth: '100%', height: 'auto', borderRadius: '8px', border: '1px solid var(--border)' }}
        aria-label="PCB mainboard trace deduction canvas"
      />
      <span className="eyebrow">
        {step.width}×{step.height} Mainboard · Blue = Intact · Green = Deduced · Gold = Active Wave · Slate = #
      </span>
    </div>
  );
}
