import { useEffect, useRef } from 'react';
import {
  mixRgb, parseCssRgb, prepareHiDpiCanvas, resolveCanvasTheme,
  type CanvasTheme, type RgbTuple,
} from '../../../../shared/viz/canvasTokens';
import { formatIpv4Dotted, MAX_IPV4, type FirewallFrame } from '../index';

const CANVAS_W = 640;
const CANVAS_H = 210;
const BAR_X = 28;
const BAR_Y = 82;
const BAR_W = CANVAS_W - BAR_X * 2;
const BAR_H = 44;
const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const rgbCss = (rgb: RgbTuple): string => `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;

function toBarX(ip: bigint, maxIp: bigint): number {
  const scaled = Number((ip * 10000n) / (maxIp + 1n)) / 10000;
  return BAR_X + Math.max(0, Math.min(1, scaled)) * BAR_W;
}

function drawText(
  ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, font: string,
): void {
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

function drawBlockedBands(
  ctx: CanvasRenderingContext2D, frame: FirewallFrame, maxIp: bigint, t: CanvasTheme,
): void {
  const surf = parseCssRgb(t.surface, [255, 255, 255]);
  const errRgb = parseCssRgb(t.err, [207, 34, 46]);
  const bandFill = rgbCss(mixRgb(surf, errRgb, 0.28));

  if (frame.mergedCount > frame.recentMerged.length && frame.recentMerged.length > 0) {
    const priorEndX = toBarX(frame.recentMerged[0]!.start, maxIp);
    ctx.fillStyle = rgbCss(mixRgb(surf, errRgb, 0.14));
    ctx.fillRect(BAR_X, BAR_Y, Math.max(2, priorEndX - BAR_X), BAR_H);
  }
  for (const band of frame.recentMerged) {
    const x1 = toBarX(band.start, maxIp);
    const w = Math.max(2, toBarX(band.end + 1n, maxIp) - x1);
    ctx.fillStyle = bandFill;
    ctx.fillRect(x1, BAR_Y, w, BAR_H);
    ctx.strokeStyle = t.err;
    ctx.lineWidth = 1;
    ctx.strokeRect(x1, BAR_Y, w, BAR_H);
  }
}

function drawAllowedMarkers(
  ctx: CanvasRenderingContext2D, frame: FirewallFrame, maxIp: bigint, t: CanvasTheme,
): void {
  for (const gap of frame.allowedGaps) {
    const x1 = toBarX(gap.start, maxIp);
    const width = Math.max(3, toBarX(gap.end + 1n, maxIp) - x1);
    ctx.fillStyle = t.ok;
    ctx.fillRect(x1, BAR_Y + 4, width, BAR_H - 8);
  }
  if (frame.currentRule !== null) {
    const rx1 = toBarX(frame.currentRule.start, maxIp);
    const rw = Math.max(4, toBarX(frame.currentRule.end + 1n, maxIp) - rx1);
    ctx.strokeStyle = t.accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(rx1, BAR_Y - 6, rw, BAR_H + 12);
  }
}

function drawLowestPin(
  ctx: CanvasRenderingContext2D, frame: FirewallFrame, maxIp: bigint, t: CanvasTheme,
): void {
  if (frame.lowestAllowed === null) {
    drawText(ctx, 'All IPs blocked', CANVAS_W / 2, 34, t.err, `700 12px ${MONO}`);
    return;
  }
  const pinX = toBarX(frame.lowestAllowed, maxIp);
  const clampedX = Math.max(92, Math.min(CANVAS_W - 92, pinX));
  const label = frame.lowestAllowed <= MAX_IPV4
    ? `Lowest: ${frame.lowestAllowed} (${formatIpv4Dotted(frame.lowestAllowed)})`
    : `Lowest: ${frame.lowestAllowed}`;

  ctx.strokeStyle = t.gold;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(pinX, 46);
  ctx.lineTo(pinX, BAR_Y + BAR_H + 8);
  ctx.stroke();
  ctx.fillStyle = t.gold;
  ctx.beginPath();
  ctx.arc(pinX, BAR_Y + BAR_H / 2, 5, 0, 2 * Math.PI);
  ctx.fill();
  drawText(ctx, label, clampedX, 30, t.gold, `700 12px ${MONO}`);
}

function renderFirewallBar(canvas: HTMLCanvasElement, frame: FirewallFrame, maxIp: bigint): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const t = resolveCanvasTheme(canvas);
  ctx.fillStyle = t.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = t.surface;
  ctx.fillRect(BAR_X, BAR_Y, BAR_W, BAR_H);
  drawBlockedBands(ctx, frame, maxIp, t);
  drawAllowedMarkers(ctx, frame, maxIp, t);
  ctx.strokeStyle = t.border;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(BAR_X, BAR_Y, BAR_W, BAR_H);
  drawLowestPin(ctx, frame, maxIp, t);

  ctx.font = `600 11px ${MONO}`;
  ctx.fillStyle = t.muted;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText('0 (0.0.0.0)', BAR_X, BAR_Y + BAR_H + 18);
  ctx.textAlign = 'right';
  const maxLabel = maxIp <= MAX_IPV4 ? `${maxIp} (${formatIpv4Dotted(maxIp)})` : `${maxIp}`;
  ctx.fillText(maxLabel, BAR_X + BAR_W, BAR_Y + BAR_H + 18);
  drawText(ctx, 'Red = Blocked | Green = Allowed Gap | Gold = Lowest IP', CANVAS_W / 2, CANVAS_H - 18, t.muted, `500 11px ${MONO}`);
}

/** HiDPI Canvas 2D renderer of the `[0..maxIp]` IPv4 firewall range bar. */
export function FirewallRangeCanvas({
  frame,
  maxIp,
}: {
  readonly frame: FirewallFrame;
  readonly maxIp: bigint;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderFirewallBar(canvasRef.current, frame, maxIp);
  }, [frame, maxIp]);
  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Firewall step ${frame.stepIndex}: ${frame.mergedCount} merged bands, ${frame.allowedCount} allowed IPs`}
      style={{
        width: '100%', maxWidth: `${CANVAS_W}px`, aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        height: 'auto', display: 'block', margin: '0 auto',
        borderRadius: '6px', border: '1px solid var(--border)',
      }}
    />
  );
}
