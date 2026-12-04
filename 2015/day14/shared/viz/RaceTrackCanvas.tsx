import { useEffect, useRef } from 'react';
import {
  mixRgb, parseCssRgb, prepareHiDpiCanvas, resolveCanvasTheme,
  type CanvasTheme, type RgbTuple,
} from '../../../../shared/viz/canvasTokens';
import type { RaceScoringPolicy, RaceTraceStep, ReindeerStanding } from '../index';

const CANVAS_W = 660;
const HEADER_H = 34;
const LANE_H = 38;
const FOOTER_PAD = 10;
const NAME_X = 14;
const TRACK_X = 128;
const TRACK_W = 374;
const STATS_X = 646;
const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';

function blendTint(baseCss: string, targetCss: string, fallback: RgbTuple, t: number): string {
  const [r, g, b] = mixRgb(parseCssRgb(baseCss, [255, 255, 255]), parseCssRgb(targetCss, fallback), t);
  return `rgb(${r}, ${g}, ${b})`;
}

function drawLegendDot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  label: string,
  theme: CanvasTheme,
): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = theme.muted;
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 8, y + 0.5);
}

function drawHeaderLegend(ctx: CanvasRenderingContext2D, step: RaceTraceStep, theme: CanvasTheme): void {
  ctx.save();
  ctx.font = `700 11px ${MONO_FONT}`;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = theme.text;
  ctx.textAlign = 'left';
  ctx.fillText(`RACE CLOCK  ${step.second} / ${step.totalSeconds} s`, NAME_X, 17);
  ctx.font = `600 10px ${MONO_FONT}`;
  drawLegendDot(ctx, 434, 17, theme.ok, 'Flying', theme);
  drawLegendDot(ctx, 502, 17, theme.warn, 'Resting', theme);
  drawLegendDot(ctx, 574, 17, theme.gold, 'Leader', theme);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(NAME_X, HEADER_H - 2);
  ctx.lineTo(STATS_X, HEADER_H - 2);
  ctx.stroke();
  ctx.restore();
}

function drawTrackBar(
  ctx: CanvasRenderingContext2D,
  yCenter: number,
  standing: ReindeerStanding,
  maxDistanceKm: number,
  isPolicyLeader: boolean,
  theme: CanvasTheme,
): void {
  const barH = 14;
  const barY = yCenter - barH / 2;
  const ratio = maxDistanceKm > 0 ? Math.min(1, standing.distanceKm / maxDistanceKm) : 0;
  const fillW = standing.distanceKm > 0 ? Math.max(6, ratio * TRACK_W) : 0;

  ctx.fillStyle = theme.surface;
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.fillRect(TRACK_X, barY, TRACK_W, barH);
  ctx.strokeRect(TRACK_X, barY, TRACK_W, barH);

  if (fillW > 0) {
    ctx.fillStyle = isPolicyLeader
      ? blendTint(theme.surface, theme.gold, [154, 103, 0], 0.35)
      : blendTint(theme.surface, theme.accent, [9, 105, 218], standing.isFlying ? 0.42 : 0.2);
    ctx.fillRect(TRACK_X + 1, barY + 1, Math.max(0, fillW - 2), barH - 2);
  }
  const markerX = TRACK_X + fillW;
  ctx.fillStyle = standing.isFlying ? theme.ok : theme.warn;
  ctx.strokeStyle = theme.surface;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(markerX, yCenter, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawReindeerLane(
  ctx: CanvasRenderingContext2D,
  standing: ReindeerStanding,
  index: number,
  maxDistanceKm: number,
  isPolicyLeader: boolean,
  theme: CanvasTheme,
): void {
  const top = HEADER_H + index * LANE_H;
  const yCenter = top + LANE_H / 2;
  ctx.save();
  if (isPolicyLeader) {
    ctx.fillStyle = blendTint(theme.surface, theme.gold, [154, 103, 0], 0.1);
    ctx.fillRect(8, top + 2, CANVAS_W - 16, LANE_H - 4);
  }
  ctx.fillStyle = standing.isFlying ? theme.ok : theme.warn;
  ctx.beginPath();
  ctx.arc(NAME_X + 4, yCenter, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = isPolicyLeader ? theme.gold : theme.text;
  ctx.font = `${isPolicyLeader ? '700' : '600'} 12px ${MONO_FONT}`;
  const label = isPolicyLeader ? `${standing.name} ★` : standing.name;
  ctx.fillText(label, NAME_X + 14, yCenter + 0.5);

  drawTrackBar(ctx, yCenter, standing, maxDistanceKm, isPolicyLeader, theme);

  ctx.textAlign = 'right';
  ctx.fillStyle = isPolicyLeader ? theme.text : theme.muted;
  ctx.font = `${isPolicyLeader ? '700' : '500'} 11px ${MONO_FONT}`;
  ctx.fillText(`${standing.distanceKm} km · ${standing.leadPoints} pts`, STATS_X, yCenter + 0.5);
  ctx.restore();
}

function renderRaceTrack(
  canvas: HTMLCanvasElement,
  step: RaceTraceStep,
  maxDistanceKm: number,
  policy: RaceScoringPolicy,
): void {
  const height = HEADER_H + step.standings.length * LANE_H + FOOTER_PAD;
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, height);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_W, height);
  drawHeaderLegend(ctx, step, theme);
  const winningScore = policy.winningMetric(step);
  step.standings.forEach((standing, index) => {
    const isPolicyLeader = winningScore > 0 && policy.scoreOf(standing) === winningScore;
    drawReindeerLane(ctx, standing, index, maxDistanceKm, isPolicyLeader, theme);
  });
}

export interface RaceTrackCanvasProps {
  readonly step: RaceTraceStep;
  readonly maxDistanceKm: number;
  readonly policy: RaceScoringPolicy;
}

/** HiDPI Canvas 2D multi-lane reindeer race track with flying/resting and leader indicators. */
export function RaceTrackCanvas({ step, maxDistanceKm, policy }: RaceTrackCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const height = HEADER_H + step.standings.length * LANE_H + FOOTER_PAD;
  useEffect(() => {
    if (canvasRef.current !== null) {
      renderRaceTrack(canvasRef.current, step, maxDistanceKm, policy);
    }
  }, [step, maxDistanceKm, policy]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Reindeer race track at second ${step.second} of ${step.totalSeconds}`}
      style={{
        width: '100%', maxWidth: `${CANVAS_W}px`, aspectRatio: `${CANVAS_W} / ${height}`,
        display: 'block', borderRadius: '8px', border: '1px solid var(--border)',
      }}
    />
  );
}
