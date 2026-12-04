import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
} from '../../../../shared/viz';
import type { DistanceGraph, RouteLeg, RouteSolution, RouteTraceStep } from '../index';

const CANVAS_W = 580;
const CANVAS_H = 380;
const RING_RADIUS = 126;
const NODE_RADIUS = 14;
const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';

interface Point {
  readonly x: number;
  readonly y: number;
}

function computePositions(count: number): readonly Point[] {
  const cx = CANVAS_W / 2;
  const cy = CANVAS_H / 2;
  return Array.from({ length: count }, (_, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / count;
    return { x: cx + Math.cos(angle) * RING_RADIUS, y: cy + Math.sin(angle) * RING_RADIUS };
  });
}

function drawCompleteEdges(ctx: CanvasRenderingContext2D, graph: DistanceGraph, positions: readonly Point[], theme: CanvasTheme): void {
  const [r, g, b] = mixRgb(parseCssRgb(theme.surface, [255, 255, 255]), parseCssRgb(theme.border, [208, 215, 222]), 0.85);
  ctx.save();
  ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;
  ctx.lineWidth = 1.25;
  for (let i = 0; i < graph.cityCount; i += 1) {
    for (let j = i + 1; j < graph.cityCount; j += 1) {
      ctx.beginPath();
      ctx.moveTo(positions[i]!.x, positions[i]!.y);
      ctx.lineTo(positions[j]!.x, positions[j]!.y);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawArrowhead(ctx: CanvasRenderingContext2D, from: Point, to: Point, color: string): void {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;
  const ux = dx / len;
  const uy = dy / len;
  const tipX = to.x - ux * (NODE_RADIUS + 3);
  const tipY = to.y - uy * (NODE_RADIUS + 3);
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.lineTo(tipX - ux * 9 - uy * 4.5, tipY - uy * 9 + ux * 4.5);
  ctx.lineTo(tipX - ux * 9 + uy * 4.5, tipY - uy * 9 - ux * 4.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLegBadge(ctx: CanvasRenderingContext2D, from: Point, to: Point, leg: RouteLeg, color: string, theme: CanvasTheme): void {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const label = String(leg.distance);
  ctx.save();
  ctx.font = `700 11px ${MONO_FONT}`;
  const boxW = Math.max(24, ctx.measureText(label).width + 10);
  ctx.fillStyle = theme.surface;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.fillRect(mx - boxW / 2, my - 9, boxW, 18);
  ctx.strokeRect(mx - boxW / 2, my - 9, boxW, 18);
  ctx.fillStyle = theme.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, mx, my + 0.5);
  ctx.restore();
}

function drawTraversedLegs(ctx: CanvasRenderingContext2D, solution: RouteSolution, step: RouteTraceStep, positions: readonly Point[], theme: CanvasTheme): void {
  const traversedCount = step.visitedCount - 1;
  for (let i = 0; i < traversedCount; i += 1) {
    const leg = solution.legs[i]!;
    const from = positions[leg.fromIndex]!;
    const to = positions[leg.toIndex]!;
    const isActive = i === traversedCount - 1;
    const color = isActive ? theme.gold : theme.accent;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = isActive ? 3.5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.restore();
    drawArrowhead(ctx, from, to, color);
    drawLegBadge(ctx, from, to, leg, color, theme);
  }
}

function drawCityLabel(ctx: CanvasRenderingContext2D, name: string, pos: Point, isCurrent: boolean, theme: CanvasTheme): void {
  const dx = pos.x - CANVAS_W / 2;
  const dy = pos.y - CANVAS_H / 2;
  const len = Math.hypot(dx, dy) || 1;
  ctx.fillStyle = isCurrent ? theme.gold : theme.text;
  ctx.font = `${isCurrent ? '700' : '600'} 11px ${MONO_FONT}`;
  ctx.textAlign = Math.abs(dx) < 18 ? 'center' : dx > 0 ? 'left' : 'right';
  ctx.textBaseline = Math.abs(dy) < 18 ? 'middle' : dy > 0 ? 'top' : 'bottom';
  ctx.fillText(name, pos.x + (dx / len) * (NODE_RADIUS + 14), pos.y + (dy / len) * (NODE_RADIUS + 14));
}

function drawCityNodes(ctx: CanvasRenderingContext2D, graph: DistanceGraph, step: RouteTraceStep, positions: readonly Point[], theme: CanvasTheme): void {
  const visited = new Set(step.visitedIndices);
  const currentIdx = step.visitedIndices[step.visitedIndices.length - 1]!;
  const startIdx = step.visitedIndices[0]!;
  for (let i = 0; i < graph.cityCount; i += 1) {
    const pos = positions[i]!;
    const isCurrent = i === currentIdx;
    const isVisited = visited.has(i);
    ctx.save();
    ctx.fillStyle = isCurrent ? theme.gold : isVisited ? theme.accent : theme.surface;
    ctx.strokeStyle = i === startIdx ? theme.ok : isVisited ? theme.surface : theme.border;
    ctx.lineWidth = i === startIdx || isCurrent ? 3 : 2;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, isCurrent ? NODE_RADIUS + 2 : NODE_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isVisited ? theme.surface : theme.text;
    ctx.font = `700 11px ${MONO_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), pos.x, pos.y + 0.5);
    drawCityLabel(ctx, graph.cities[i]!, pos, isCurrent, theme);
    ctx.restore();
  }
}

function renderRouteGraph(canvas: HTMLCanvasElement, graph: DistanceGraph, solution: RouteSolution, step: RouteTraceStep): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  const positions = computePositions(graph.cityCount);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawCompleteEdges(ctx, graph, positions, theme);
  drawTraversedLegs(ctx, solution, step, positions, theme);
  drawCityNodes(ctx, graph, step, positions, theme);
}

export interface RouteGraphCanvasProps {
  readonly graph: DistanceGraph;
  readonly solution: RouteSolution;
  readonly step: RouteTraceStep;
}

/** HiDPI Canvas 2D complete-graph and Hamiltonian-route visualizer for AoC 2015 Day 9. */
export function RouteGraphCanvas({ graph, solution, step }: RouteGraphCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderRouteGraph(canvasRef.current, graph, solution, step);
  }, [graph, solution, step]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Route graph with ${step.visitedCount} of ${step.totalCities} cities visited`}
      style={{
        width: '100%', maxWidth: `${CANVAS_W}px`, aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        display: 'block', borderRadius: '8px', border: '1px solid var(--border)',
      }}
    />
  );
}
