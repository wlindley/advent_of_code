import { useEffect, useRef } from 'react';
import { mixRgb, parseCssRgb, prepareHiDpiCanvas, resolveCanvasTheme, type CanvasTheme } from '../../../../shared/viz/canvasTokens';
import type { SeatingPair, SeatingSolution, SeatingTraceStep } from '../index';

const CANVAS_W = 580;
const CANVAS_H = 380;
const TABLE_RADIUS = 82;
const SEAT_RING_RADIUS = 134;
const SEAT_RADIUS = 15;
const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';

interface SeatLayout {
  readonly x: number;
  readonly y: number;
  readonly angle: number;
}

function computeSeatLayouts(count: number): readonly SeatLayout[] {
  const cx = CANVAS_W / 2;
  const cy = CANVAS_H / 2;
  return Array.from({ length: count }, (_, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / count;
    return { x: cx + Math.cos(angle) * SEAT_RING_RADIUS, y: cy + Math.sin(angle) * SEAT_RING_RADIUS, angle };
  });
}

function blendGold(theme: CanvasTheme, t: number): string {
  const [r, g, b] = mixRgb(parseCssRgb(theme.surface, [255, 255, 255]), parseCssRgb(theme.gold, [154, 103, 0]), t);
  return `rgb(${r}, ${g}, ${b})`;
}

function pairColor(delta: number, theme: CanvasTheme): string {
  return delta > 0 ? theme.ok : delta < 0 ? theme.err : theme.muted;
}

function drawBanquetTable(ctx: CanvasRenderingContext2D, theme: CanvasTheme): void {
  const cx = CANVAS_W / 2;
  const cy = CANVAS_H / 2;
  ctx.save();
  ctx.fillStyle = blendGold(theme, 0.12);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, TABLE_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = theme.muted;
  ctx.font = `700 10px ${MONO_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BANQUET TABLE', cx, cy);
  ctx.restore();
}

function drawDeltaBadge(ctx: CanvasRenderingContext2D, midAngle: number, pair: SeatingPair, isActive: boolean, theme: CanvasTheme): void {
  const bx = CANVAS_W / 2 + Math.cos(midAngle) * (TABLE_RADIUS + 20);
  const by = CANVAS_H / 2 + Math.sin(midAngle) * (TABLE_RADIUS + 20);
  const label = pair.mutualDelta > 0 ? `+${pair.mutualDelta}` : String(pair.mutualDelta);
  ctx.save();
  ctx.font = `700 10px ${MONO_FONT}`;
  const w = Math.max(26, ctx.measureText(label).width + 8);
  ctx.fillStyle = theme.surface;
  ctx.strokeStyle = isActive ? theme.gold : pairColor(pair.mutualDelta, theme);
  ctx.lineWidth = isActive ? 2 : 1.25;
  ctx.fillRect(bx - w / 2, by - 8, w, 16);
  ctx.strokeRect(bx - w / 2, by - 8, w, 16);
  ctx.fillStyle = pairColor(pair.mutualDelta, theme);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, bx, by + 0.5);
  ctx.restore();
}

function drawAdjacentArc(
  ctx: CanvasRenderingContext2D, index: number, count: number,
  pair: SeatingPair, isPlaced: boolean, isActive: boolean, theme: CanvasTheme,
): void {
  const span = (2 * Math.PI) / count;
  const startAngle = -Math.PI / 2 + index * span;
  ctx.save();
  ctx.beginPath();
  ctx.arc(CANVAS_W / 2, CANVAS_H / 2, SEAT_RING_RADIUS, startAngle, startAngle + span);
  if (!isPlaced) {
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
    return;
  }
  if (isActive) {
    ctx.strokeStyle = theme.gold;
    ctx.lineWidth = 6;
    ctx.stroke();
  }
  ctx.strokeStyle = pairColor(pair.mutualDelta, theme);
  ctx.lineWidth = isActive ? 3 : 2.25;
  ctx.stroke();
  ctx.restore();
  drawDeltaBadge(ctx, startAngle + span / 2, pair, isActive, theme);
}

function drawGuestLabel(ctx: CanvasRenderingContext2D, name: string, seat: SeatLayout, isHighlight: boolean, theme: CanvasTheme): void {
  const cos = Math.cos(seat.angle);
  const sin = Math.sin(seat.angle);
  const labelDist = SEAT_RADIUS + 11;
  ctx.fillStyle = isHighlight ? theme.gold : name === 'Me' ? theme.muted : theme.text;
  ctx.font = `${isHighlight || name === 'Me' ? '700' : '600'} 11px ${MONO_FONT}`;
  ctx.textAlign = Math.abs(cos) < 0.25 ? 'center' : cos > 0 ? 'left' : 'right';
  ctx.textBaseline = Math.abs(sin) < 0.25 ? 'middle' : sin > 0 ? 'top' : 'bottom';
  ctx.fillText(name, seat.x + cos * labelDist, seat.y + sin * labelDist);
}

function drawSeatMedallion(
  ctx: CanvasRenderingContext2D, name: string, seat: SeatLayout,
  isPlaced: boolean, isHighlight: boolean, theme: CanvasTheme,
): void {
  const isHost = name === 'Me';
  ctx.save();
  if (isHost) ctx.setLineDash([3, 2]);
  ctx.fillStyle = isHost ? blendGold(theme, 0.16) : isPlaced ? theme.accent : theme.surface;
  ctx.strokeStyle = isHighlight || isHost ? theme.gold : isPlaced ? theme.surface : theme.border;
  ctx.lineWidth = isHighlight ? 3 : 2;
  ctx.beginPath();
  ctx.arc(seat.x, seat.y, isHighlight ? SEAT_RADIUS + 2 : SEAT_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = isHost || !isPlaced ? theme.text : theme.surface;
  ctx.font = `700 10px ${MONO_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name.slice(0, 2).toUpperCase(), seat.x, seat.y + 0.5);
  drawGuestLabel(ctx, name, seat, isHighlight, theme);
  ctx.restore();
}

function renderDinnerTable(canvas: HTMLCanvasElement, solution: SeatingSolution, step: SeatingTraceStep): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  const n = solution.seatIndices.length;
  const layouts = computeSeatLayouts(n);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawBanquetTable(ctx, theme);
  const placedPairs = step.closesTable ? n : step.placedCount - 1;
  for (let i = 0; i < n; i += 1) {
    const isActive = step.activePair !== null && i === (step.closesTable ? n - 1 : step.placedCount - 2);
    drawAdjacentArc(ctx, i, n, solution.pairs[i]!, i < placedPairs, isActive, theme);
  }
  for (let i = 0; i < n; i += 1) {
    const idx = solution.seatIndices[i]!;
    const isHighlight = step.activePair !== null && (step.activePair.leftIndex === idx || step.activePair.rightIndex === idx);
    drawSeatMedallion(ctx, solution.seatNames[i]!, layouts[i]!, i < step.placedCount, isHighlight, theme);
  }
}

export interface DinnerTableCanvasProps {
  readonly solution: SeatingSolution;
  readonly step: SeatingTraceStep;
}

/** HiDPI Canvas 2D round-table seating and happiness arc visualizer for AoC 2015 Day 13. */
export function DinnerTableCanvas({ solution, step }: DinnerTableCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderDinnerTable(canvasRef.current, solution, step);
  }, [solution, step]);
  return (
    <canvas ref={canvasRef} role="img"
      aria-label={`Round banquet table with ${step.placedCount} of ${step.totalGuests} guests seated`}
      style={{
        width: '100%', maxWidth: `${CANVAS_W}px`, aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        display: 'block', borderRadius: '8px', border: '1px solid var(--border)',
      }}
    />
  );
}
