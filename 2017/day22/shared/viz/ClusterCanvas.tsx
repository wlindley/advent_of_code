import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
} from '../../../../shared/viz';
import { NODE_FLAGGED, NODE_INFECTED, NODE_WEAKENED, type VirusTraceFrame } from '../index';

const CANVAS_W = 560;
const CANVAS_H = 576;
const PAD = 24;
const TOP_Y = 36;
const BOARD_SIZE = CANVAS_W - PAD * 2;
const DIR_ANGLES = [-Math.PI / 2, 0, Math.PI / 2, Math.PI] as const;

function buildStateColors(theme: CanvasTheme): readonly [string, string, string, string] {
  const surface = parseCssRgb(theme.surface, [255, 255, 255]);
  const gold = parseCssRgb(theme.gold, [154, 103, 0]);
  const err = parseCssRgb(theme.err, [207, 34, 46]);
  const text = parseCssRgb(theme.text, [31, 35, 40]);
  const accent = parseCssRgb(theme.accent, [9, 105, 218]);
  const [wr, wg, wb] = mixRgb(surface, gold, 0.48);
  const [ir, ig, ib] = mixRgb(err, text, 0.12);
  const [fr, fg, fb] = mixRgb(surface, accent, 0.65);
  return [theme.surface, `rgb(${wr}, ${wg}, ${wb})`, `rgb(${ir}, ${ig}, ${ib})`, `rgb(${fr}, ${fg}, ${fb})`];
}

function drawHeader(ctx: CanvasRenderingContext2D, frame: VirusTraceFrame, theme: CanvasTheme): void {
  ctx.font = '600 11px ui-monospace, Menlo, monospace';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = theme.text;
  ctx.textAlign = 'left';
  ctx.fillText(
    `Burst ${frame.burst.toLocaleString()} / ${frame.totalBursts.toLocaleString()} · ${frame.viewSide}×${frame.viewSide}`,
    PAD,
    22,
  );
  ctx.textAlign = 'right';
  ctx.fillStyle = theme.accent;
  ctx.fillText(`${frame.infectionsSoFar.toLocaleString()} infections`, CANVAS_W - PAD, 22);
}

function drawCells(ctx: CanvasRenderingContext2D, frame: VirusTraceFrame, theme: CanvasTheme): void {
  const n = frame.viewSide;
  const cell = BOARD_SIZE / n;
  const colors = buildStateColors(theme);
  ctx.fillStyle = theme.surface;
  ctx.fillRect(PAD, TOP_Y, BOARD_SIZE, BOARD_SIZE);

  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      const state = frame.viewCells[r * n + c]!;
      if (state === NODE_WEAKENED || state === NODE_INFECTED || state === NODE_FLAGGED) {
        ctx.fillStyle = colors[state]!;
        ctx.fillRect(PAD + c * cell, TOP_Y + r * cell, Math.max(1, cell), Math.max(1, cell));
      }
    }
  }

  if (cell >= 7) {
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    for (let i = 1; i < n; i += 1) {
      const p = Math.round(i * cell) + 0.5;
      ctx.moveTo(PAD + p, TOP_Y);
      ctx.lineTo(PAD + p, TOP_Y + BOARD_SIZE);
      ctx.moveTo(PAD, TOP_Y + p);
      ctx.lineTo(PAD + BOARD_SIZE, TOP_Y + p);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.strokeRect(PAD - 0.5, TOP_Y - 0.5, BOARD_SIZE + 1, BOARD_SIZE + 1);
}

function drawCarrier(ctx: CanvasRenderingContext2D, frame: VirusTraceFrame, theme: CanvasTheme): void {
  const half = frame.viewHalfSpan;
  if (Math.abs(frame.carrierDr) > half || Math.abs(frame.carrierDc) > half) return;
  const cell = BOARD_SIZE / frame.viewSide;
  const cx = PAD + (frame.carrierDc + half + 0.5) * cell;
  const cy = TOP_Y + (frame.carrierDr + half + 0.5) * cell;
  const radius = Math.max(4.5, cell * 0.42);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(DIR_ANGLES[frame.carrierDir]!);
  ctx.beginPath();
  ctx.moveTo(radius, 0);
  ctx.lineTo(-radius * 0.72, -radius * 0.68);
  ctx.lineTo(-radius * 0.35, 0);
  ctx.lineTo(-radius * 0.72, radius * 0.68);
  ctx.closePath();
  ctx.fillStyle = theme.text;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = theme.surface;
  ctx.stroke();
  ctx.restore();
}

function renderClusterCanvas(canvas: HTMLCanvasElement, frame: VirusTraceFrame): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawHeader(ctx, frame, theme);
  drawCells(ctx, frame, theme);
  drawCarrier(ctx, frame, theme);
}

/** HiDPI Canvas 2D cluster heatmap and directional virus carrier renderer. */
export function ClusterCanvas({ frame }: { readonly frame: VirusTraceFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderClusterCanvas(canvasRef.current, frame);
  }, [frame]);
  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Sporifica virus frame: ${frame.summary}`}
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
