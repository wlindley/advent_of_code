import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
} from '../../../../shared/viz';
import type { TubeDiagram, TubeTraceFrame } from '../index';

const CANVAS_W = 640;
const CANVAS_H = 540;
const PAD = 16;
const TOP_Y = 32;

interface GridLayout {
  readonly cellSize: number;
  readonly originX: number;
  readonly originY: number;
  readonly gridW: number;
  readonly gridH: number;
}

function computeLayout(diagram: TubeDiagram): GridLayout {
  const availW = CANVAS_W - PAD * 2;
  const availH = CANVAS_H - TOP_Y - PAD;
  const cellSize = Math.min(availW / diagram.cols, availH / diagram.rows);
  const gridW = cellSize * diagram.cols;
  const gridH = cellSize * diagram.rows;
  return {
    cellSize,
    originX: PAD + (availW - gridW) / 2,
    originY: TOP_Y + (availH - gridH) / 2,
    gridW,
    gridH,
  };
}

function cellCenter(layout: GridLayout, r: number, c: number): readonly [number, number] {
  return [layout.originX + (c + 0.5) * layout.cellSize, layout.originY + (r + 0.5) * layout.cellSize];
}

function drawGlyph(ctx: CanvasRenderingContext2D, ch: string, cx: number, cy: number, half: number): void {
  if (ch === '|' || ch === '+') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - half);
    ctx.lineTo(cx, cy + half);
    ctx.stroke();
  }
  if (ch === '-' || ch === '+') {
    ctx.beginPath();
    ctx.moveTo(cx - half, cy);
    ctx.lineTo(cx + half, cy);
    ctx.stroke();
  }
}

function drawBaseTracks(ctx: CanvasRenderingContext2D, diagram: TubeDiagram, layout: GridLayout, theme: CanvasTheme): void {
  ctx.fillStyle = theme.surface;
  ctx.fillRect(layout.originX, layout.originY, layout.gridW, layout.gridH);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.strokeRect(layout.originX - 0.5, layout.originY - 0.5, layout.gridW + 1, layout.gridH + 1);

  const [r0, g0, b0] = mixRgb(parseCssRgb(theme.border, [208, 215, 222]), parseCssRgb(theme.muted, [101, 109, 118]), 0.45);
  ctx.strokeStyle = `rgb(${r0}, ${g0}, ${b0})`;
  ctx.fillStyle = ctx.strokeStyle;
  ctx.lineWidth = Math.max(1.2, layout.cellSize * 0.18);
  const dot = Math.max(1.2, layout.cellSize * 0.65);

  for (let r = 0; r < diagram.rows; r += 1) {
    const rowStr = diagram.grid[r]!;
    for (let c = 0; c < diagram.cols; c += 1) {
      const ch = rowStr[c]!;
      if (ch === ' ' || (ch >= 'A' && ch <= 'Z')) continue;
      const [cx, cy] = cellCenter(layout, r, c);
      if (layout.cellSize >= 9) drawGlyph(ctx, ch, cx, cy, layout.cellSize * 0.5);
      else ctx.fillRect(cx - dot / 2, cy - dot / 2, dot, dot);
    }
  }
}

function drawVisitedPath(ctx: CanvasRenderingContext2D, frame: TubeTraceFrame, layout: GridLayout, theme: CanvasTheme): void {
  if (frame.visitedPath.length === 0) return;
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = Math.max(1.8, layout.cellSize * 0.36);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i < frame.visitedPath.length; i += 1) {
    const pt = frame.visitedPath[i]!;
    const [cx, cy] = cellCenter(layout, pt.row, pt.col);
    if (i === 0) ctx.moveTo(cx, cy);
    else ctx.lineTo(cx, cy);
  }
  ctx.stroke();
}

function drawLetterWaypoints(ctx: CanvasRenderingContext2D, frame: TubeTraceFrame, layout: GridLayout, theme: CanvasTheme): void {
  const visitedKeys = new Set(frame.visitedPath.map((pt) => `${pt.row},${pt.col}`));
  const radius = Math.max(4.5, Math.min(11, layout.cellSize * 0.42));
  ctx.font = '700 10px ui-monospace, Menlo, monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  for (let r = 0; r < frame.diagram.rows; r += 1) {
    const rowStr = frame.diagram.grid[r]!;
    for (let c = 0; c < frame.diagram.cols; c += 1) {
      const ch = rowStr[c]!;
      if (ch < 'A' || ch > 'Z') continue;
      const [cx, cy] = cellCenter(layout, r, c);
      const collected = visitedKeys.has(`${r},${c}`);
      ctx.fillStyle = collected ? theme.ok : theme.surface;
      ctx.strokeStyle = collected ? theme.ok : theme.gold;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = layout.cellSize >= 14 && collected ? theme.surface : collected ? theme.ok : theme.text;
      ctx.fillText(ch, cx, layout.cellSize >= 14 ? cy + 0.5 : cy - radius - 6);
    }
  }
}

function drawActivePacketAndHeader(ctx: CanvasRenderingContext2D, frame: TubeTraceFrame, layout: GridLayout, theme: CanvasTheme): void {
  const [cx, cy] = cellCenter(layout, frame.currentPos.row, frame.currentPos.col);
  const radius = Math.max(4.5, Math.min(8, layout.cellSize * 0.36));
  ctx.fillStyle = theme.err;
  ctx.strokeStyle = theme.surface;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.font = '600 11px ui-monospace, Menlo, monospace';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = theme.text;
  ctx.textAlign = 'left';
  ctx.fillText(`Step ${frame.stepsSoFar}/${frame.totalSteps} (${frame.direction})`, PAD, 20);
  ctx.textAlign = 'right';
  ctx.fillStyle = frame.stepsSoFar === frame.totalSteps ? theme.ok : theme.accent;
  ctx.fillText(`Letters: ${frame.lettersSoFar || '—'}`, CANVAS_W - PAD, 20);
}

function renderTubeCanvas(canvas: HTMLCanvasElement, frame: TubeTraceFrame): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  const layout = computeLayout(frame.diagram);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawBaseTracks(ctx, frame.diagram, layout, theme);
  drawVisitedPath(ctx, frame, layout, theme);
  drawLetterWaypoints(ctx, frame, layout, theme);
  drawActivePacketAndHeader(ctx, frame, layout, theme);
}

/** HiDPI Canvas 2D routing network and packet traversal visualizer for AoC 2017 Day 19. */
export function TubeMapCanvas({ frame }: { readonly frame: TubeTraceFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderTubeCanvas(canvasRef.current, frame);
  }, [frame]);
  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Tube routing diagram: ${frame.summary}`}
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
