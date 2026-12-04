import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type RgbTuple,
} from '../../../../shared/viz/canvasTokens';
import type { ClockCandidateFrame } from '../types';

const WIDTH = 720;
const HEIGHT = 228;
const PAD = { top: 34, right: 20, bottom: 30, left: 40 };

interface ScopePalette {
  readonly bg: string; readonly surface: string; readonly border: string; readonly muted: string;
  readonly accent: string; readonly ok: string; readonly err: string; readonly cycleFill: string; readonly gridLine: string;
}

interface ScopeLayout {
  readonly plotX: number; readonly plotY: number; readonly plotW: number; readonly plotH: number;
  readonly yLow: number; readonly yHigh: number; readonly slots: number; readonly slotW: number;
}

function rgbCss(rgb: RgbTuple): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function buildPalette(canvas: HTMLCanvasElement): ScopePalette {
  const t = resolveCanvasTheme(canvas);
  const surface = parseCssRgb(t.surface, [255, 255, 255]);
  const ok = parseCssRgb(t.ok, [26, 127, 55]);
  const border = parseCssRgb(t.border, [208, 215, 222]);
  return {
    bg: t.bg, surface: t.surface, border: t.border, muted: t.muted, accent: t.accent, ok: t.ok, err: t.err,
    cycleFill: rgbCss(mixRgb(surface, ok, 0.13)), gridLine: rgbCss(mixRgb(surface, border, 0.65)),
  };
}

function computeLayout(outputsLen: number): ScopeLayout {
  const plotW = WIDTH - PAD.left - PAD.right;
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const slots = Math.max(8, outputsLen);
  return {
    plotX: PAD.left, plotY: PAD.top, plotW, plotH,
    yHigh: PAD.top + plotH * 0.2, yLow: PAD.top + plotH * 0.8, slots, slotW: plotW / slots,
  };
}

function bitY(bit: number, l: ScopeLayout): number {
  return bit >= 1 ? l.yHigh : l.yLow;
}

function drawRailsAndGrid(ctx: CanvasRenderingContext2D, l: ScopeLayout, pal: ScopePalette): void {
  ctx.fillStyle = pal.surface; ctx.fillRect(l.plotX, l.plotY, l.plotW, l.plotH);
  ctx.strokeStyle = pal.gridLine; ctx.lineWidth = 1;
  const step = Math.max(1, Math.ceil(l.slots / 16));
  for (let i = 0; i <= l.slots; i += step) {
    const x = l.plotX + i * l.slotW;
    ctx.beginPath(); ctx.moveTo(x, l.plotY); ctx.lineTo(x, l.plotY + l.plotH); ctx.stroke();
  }
  ctx.save(); ctx.setLineDash([4, 4]);
  for (const y of [l.yHigh, l.yLow]) {
    ctx.beginPath(); ctx.moveTo(l.plotX, y); ctx.lineTo(l.plotX + l.plotW, y); ctx.stroke();
  }
  ctx.restore();
}

function drawCycleAndExpected(
  ctx: CanvasRenderingContext2D, frame: ClockCandidateFrame, l: ScopeLayout, pal: ScopePalette,
): void {
  if (frame.cycleStartIndex !== null && frame.cyclePeriod !== null) {
    const x0 = l.plotX + frame.cycleStartIndex * l.slotW;
    const w = frame.cyclePeriod * l.slotW;
    ctx.fillStyle = pal.cycleFill; ctx.fillRect(x0, l.plotY, w, l.plotH);
    ctx.strokeStyle = pal.ok; ctx.lineWidth = 1.5; ctx.strokeRect(x0, l.plotY, w, l.plotH);
    ctx.fillStyle = pal.ok; ctx.font = '700 11px ui-monospace, monospace';
    ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    ctx.fillText(`PROVEN CYCLE (T=${frame.cyclePeriod})`, x0 + 4, l.plotY - 4);
  }
  ctx.save(); ctx.strokeStyle = pal.border; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]);
  ctx.beginPath();
  for (let i = 0; i < l.slots; i += 1) {
    const x0 = l.plotX + i * l.slotW; const y = bitY(i & 1, l);
    if (i === 0) ctx.moveTo(x0, y); else ctx.lineTo(x0, y);
    ctx.lineTo(x0 + l.slotW, y);
  }
  ctx.stroke(); ctx.restore();
}

function drawActualWave(
  ctx: CanvasRenderingContext2D, frame: ClockCandidateFrame, l: ScopeLayout, pal: ScopePalette,
): void {
  const { outputs, mismatchAt, valid } = frame;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 0; i < outputs.length; i += 1) {
    const isGlitch = i === mismatchAt;
    const x0 = l.plotX + i * l.slotW;
    const y = bitY(outputs[i]!, l);
    ctx.strokeStyle = isGlitch ? pal.err : valid ? pal.ok : pal.accent;
    ctx.lineWidth = isGlitch ? 3 : 2.5;
    ctx.beginPath();
    ctx.moveTo(x0, i > 0 ? bitY(outputs[i - 1]!, l) : y);
    ctx.lineTo(x0, y); ctx.lineTo(x0 + l.slotW, y); ctx.stroke();
    if (isGlitch) {
      ctx.fillStyle = pal.err;
      ctx.beginPath(); ctx.arc(x0 + l.slotW * 0.5, y, 5, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawAxesAndLabels(
  ctx: CanvasRenderingContext2D, frame: ClockCandidateFrame, l: ScopeLayout, pal: ScopePalette,
): void {
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.strokeRect(l.plotX, l.plotY, l.plotW, l.plotH);
  ctx.fillStyle = pal.muted; ctx.font = '600 11px ui-monospace, monospace';
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  ctx.fillText('1', l.plotX - 8, l.yHigh); ctx.fillText('0', l.plotX - 8, l.yLow);
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.fillText(`a = ${frame.initialA}`, l.plotX, 10);
  if (frame.mismatchAt !== null) {
    ctx.fillStyle = pal.err; ctx.textAlign = 'right';
    ctx.fillText(`GLITCH @ bit ${frame.mismatchAt}: got ${frame.outputs[frame.mismatchAt]}, exp ${frame.mismatchAt & 1}`, l.plotX + l.plotW, 10);
  }
  ctx.fillStyle = pal.muted; ctx.textAlign = 'center';
  const step = Math.max(1, Math.ceil(l.slots / 12));
  for (let i = 0; i < l.slots; i += step) ctx.fillText(String(i), l.plotX + (i + 0.5) * l.slotW, l.plotY + l.plotH + 8);
}

function renderScope(canvas: HTMLCanvasElement, frame: ClockCandidateFrame): void {
  const ctx = prepareHiDpiCanvas(canvas, WIDTH, HEIGHT);
  if (ctx === null) return;
  const pal = buildPalette(canvas);
  const layout = computeLayout(frame.outputs.length);
  ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  drawRailsAndGrid(ctx, layout, pal);
  drawCycleAndExpected(ctx, frame, layout, pal);
  drawActualWave(ctx, frame, layout, pal);
  drawAxesAndLabels(ctx, frame, layout, pal);
}

/** HiDPI Canvas 2D square-wave oscilloscope displaying emitted bits, glitches, and proven cycle bounds. */
export function ClockOscilloscopeCanvas({ frame }: { readonly frame: ClockCandidateFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => { if (canvasRef.current !== null) renderScope(canvasRef.current, frame); }, [frame]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Clock oscilloscope for candidate a=${frame.initialA}, ${frame.outputs.length} bits emitted, status ${frame.reason}`}
      style={{ width: '100%', maxWidth: `${WIDTH}px`, aspectRatio: `${WIDTH} / ${HEIGHT}`, height: 'auto', display: 'block', margin: '0 auto', borderRadius: '6px', border: '1px solid var(--border)' }}
    />
  );
}
