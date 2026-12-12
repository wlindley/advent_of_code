import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
} from '../../../../shared/viz';
import type { PathSegment, PortalSide, WorkshopTraceFrame } from '../index';

const CANVAS_SIZE = 540;
const PAD = 16;

export interface WorkshopCanvasProps {
  readonly frame: WorkshopTraceFrame;
}

function edgeMidpoint(
  x: number,
  y: number,
  cellSize: number,
  side: PortalSide,
): readonly [number, number] {
  const half = cellSize * 0.5;
  const offsets: readonly (readonly [number, number])[] = [
    [x + half, y],
    [x + half, y + cellSize],
    [x, y + half],
    [x + cellSize, y + half],
  ];
  return offsets[side]!;
}

function buildPathCellSet(segments: readonly PathSegment[], gridSize: number): Set<number> {
  const active = new Set<number>();
  for (const seg of segments) {
    active.add(seg.row * gridSize + seg.col);
  }
  return active;
}

function drawSubroomStubs(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cellSize: number,
  mask: number,
  theme: CanvasTheme,
): void {
  const cx = x + cellSize * 0.5;
  const cy = y + cellSize * 0.5;
  ctx.strokeStyle = theme.muted;
  ctx.lineWidth = Math.max(1, cellSize * 0.06);
  for (let side = 0; side < 4; side += 1) {
    if ((mask & (1 << side)) === 0) continue;
    const [ex, ey] = edgeMidpoint(x, y, cellSize, side as PortalSide);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
  }
}

function drawSubroomCell(
  ctx: CanvasRenderingContext2D,
  frame: WorkshopTraceFrame,
  idx: number,
  cellSize: number,
  onPath: boolean,
  theme: CanvasTheme,
  pathFill: string,
): void {
  const x = PAD + (idx % frame.gridSize) * cellSize;
  const y = PAD + Math.floor(idx / frame.gridSize) * cellSize;
  const mask = frame.activeMasks[idx]!;
  ctx.fillStyle = onPath ? pathFill : mask === 0 ? theme.bg : theme.surface;
  ctx.fillRect(x, y, cellSize, cellSize);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, cellSize, cellSize);
  drawSubroomStubs(ctx, x, y, cellSize, mask, theme);
  if (cellSize >= 20) {
    ctx.fillStyle = theme.text;
    ctx.font = `600 ${Math.round(cellSize * 0.28)}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(frame.roomNames[idx]!, x + cellSize * 0.5, y + cellSize * 0.5);
  }
}

function drawShortestPath(
  ctx: CanvasRenderingContext2D,
  frame: WorkshopTraceFrame,
  cellSize: number,
  theme: CanvasTheme,
): void {
  const segments = frame.pathSegments;
  if (segments.length === 0) return;
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = Math.max(2.2, cellSize * 0.14);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i]!;
    const x = PAD + seg.col * cellSize;
    const y = PAD + seg.row * cellSize;
    const [sx, sy] = edgeMidpoint(x, y, cellSize, seg.entrySide);
    const [ex, ey] = edgeMidpoint(x, y, cellSize, seg.exitSide);
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
    ctx.lineTo(x + cellSize * 0.5, y + cellSize * 0.5);
    ctx.lineTo(ex, ey);
  }
  ctx.stroke();
}

function drawEndpoints(
  ctx: CanvasRenderingContext2D,
  frame: WorkshopTraceFrame,
  cellSize: number,
  theme: CanvasTheme,
): void {
  const first = frame.pathSegments[0]!;
  const last = frame.pathSegments[frame.pathSegments.length - 1]!;
  const [sx, sy] = edgeMidpoint(PAD + first.col * cellSize, PAD + first.row * cellSize, cellSize, first.entrySide);
  const [ex, ey] = edgeMidpoint(PAD + last.col * cellSize, PAD + last.row * cellSize, cellSize, last.exitSide);
  const radius = Math.max(3.5, Math.min(7, cellSize * 0.18));
  ctx.fillStyle = theme.ok;
  ctx.beginPath();
  ctx.arc(sx, sy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = theme.gold;
  ctx.beginPath();
  ctx.arc(ex, ey, radius, 0, Math.PI * 2);
  ctx.fill();
}

function renderWorkshopScene(canvas: HTMLCanvasElement, frame: WorkshopTraceFrame): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_SIZE, CANVAS_SIZE);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  const [r, g, b] = mixRgb(parseCssRgb(theme.surface, [255, 255, 255]), parseCssRgb(theme.accent, [9, 105, 218]), 0.14);
  const pathFill = `rgb(${r}, ${g}, ${b})`;
  const cellSize = (CANVAS_SIZE - PAD * 2) / frame.gridSize;
  const onPath = buildPathCellSet(frame.pathSegments, frame.gridSize);

  for (let i = 0; i < frame.roomNames.length; i += 1) {
    drawSubroomCell(ctx, frame, i, cellSize, onPath.has(i), theme, pathFill);
  }
  drawShortestPath(ctx, frame, cellSize, theme);
  drawEndpoints(ctx, frame, cellSize, theme);
}

/** HiDPI Canvas 2D subroom portal network and optimal corridor overlay for 2026 Day 12. */
export function WorkshopCanvas({ frame }: WorkshopCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas !== null) renderWorkshopScene(canvas, frame);
  }, [frame]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', alignItems: 'center' }}>
      <canvas
        ref={canvasRef}
        style={{
          width: `${CANVAS_SIZE}px`,
          maxWidth: '100%',
          height: 'auto',
          borderRadius: '8px',
          border: '1px solid var(--border)',
        }}
        aria-label={`Workshop expansion ${frame.expansion} subroom portal map`}
      />
      <span className="eyebrow">
        Green = Entry Doorway · Gold = Exit Doorway · Blue = Shortest Center-Portal Route · Shaded = Isolated Subroom
      </span>
    </div>
  );
}
