import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
} from '../../../../shared/viz';
import type { FractalTraceFrame } from '../index';

const CANVAS_W = 560;
const CANVAS_H = 576;
const PAD = 24;
const TOP_Y = 36;
const BOARD_SIZE = CANVAS_W - PAD * 2;

function drawHeader(ctx: CanvasRenderingContext2D, frame: FractalTraceFrame, theme: CanvasTheme): void {
  const totalPixels = frame.gridSize * frame.gridSize;
  const pct = ((frame.litPixels / totalPixels) * 100).toFixed(1);
  ctx.font = '600 11px ui-monospace, Menlo, monospace';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = theme.text;
  ctx.textAlign = 'left';
  const cropNote = frame.isCropped ? ` · crop ${frame.previewSize}×${frame.previewSize}` : '';
  ctx.fillText(`Iter ${frame.iteration} · ${frame.gridSize}×${frame.gridSize}${cropNote}`, PAD, 22);
  ctx.textAlign = 'right';
  ctx.fillStyle = theme.accent;
  ctx.fillText(`${frame.litPixels.toLocaleString()} / ${totalPixels.toLocaleString()} (${pct}%)`, CANVAS_W - PAD, 22);
}

function drawPixels(ctx: CanvasRenderingContext2D, frame: FractalTraceFrame, theme: CanvasTheme): void {
  const n = frame.previewSize;
  const cell = BOARD_SIZE / n;
  const [lr, lg, lb] = mixRgb(parseCssRgb(theme.text, [31, 35, 40]), parseCssRgb(theme.accent, [9, 105, 218]), 0.25);
  ctx.fillStyle = theme.surface;
  ctx.fillRect(PAD, TOP_Y, BOARD_SIZE, BOARD_SIZE);
  ctx.fillStyle = `rgb(${lr}, ${lg}, ${lb})`;
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      if (frame.previewPixels[r * n + c]! !== 0) {
        const x = PAD + c * cell;
        const y = TOP_Y + r * cell;
        ctx.fillRect(x, y, Math.max(1, cell), Math.max(1, cell));
      }
    }
  }
}

function drawSubdivisionLines(ctx: CanvasRenderingContext2D, frame: FractalTraceFrame, theme: CanvasTheme): void {
  const n = frame.previewSize;
  const cell = BOARD_SIZE / n;
  const block = frame.gridSize % 2 === 0 ? 2 : 3;
  const [br, bg, bb] = mixRgb(parseCssRgb(theme.border, [208, 215, 222]), parseCssRgb(theme.gold, [154, 103, 0]), 0.38);
  ctx.strokeStyle = `rgba(${br}, ${bg}, ${bb}, 0.72)`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = block; i < n; i += block) {
    const pos = Math.round(i * cell) + 0.5;
    ctx.moveTo(PAD + pos, TOP_Y);
    ctx.lineTo(PAD + pos, TOP_Y + BOARD_SIZE);
    ctx.moveTo(PAD, TOP_Y + pos);
    ctx.lineTo(PAD + BOARD_SIZE, TOP_Y + pos);
  }
  ctx.stroke();
  ctx.strokeStyle = theme.border;
  ctx.strokeRect(PAD - 0.5, TOP_Y - 0.5, BOARD_SIZE + 1, BOARD_SIZE + 1);
}

function renderFractalCanvas(canvas: HTMLCanvasElement, frame: FractalTraceFrame): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawHeader(ctx, frame, theme);
  drawPixels(ctx, frame, theme);
  drawSubdivisionLines(ctx, frame, theme);
}

/** HiDPI Canvas 2D fractal art grid renderer with 2x2 / 3x3 subdivision lines. */
export function FractalCanvas({ frame }: { readonly frame: FractalTraceFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderFractalCanvas(canvasRef.current, frame);
  }, [frame]);
  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Fractal art frame: ${frame.summary}`}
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
