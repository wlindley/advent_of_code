import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type RgbTuple,
} from '../../../../shared/viz/canvasTokens';
import { cantorSequenceIndex, type WeatherCodeTraceFrame } from '../index';

const WIDTH = 760;
const HEIGHT = 276;

interface Palette {
  readonly bg: string; readonly surface: string; readonly border: string; readonly text: string;
  readonly muted: string; readonly accent: string; readonly gold: string; readonly ok: string;
  readonly activeFill: string; readonly okFill: string; readonly doneFill: string;
}

function rgbCss(rgb: RgbTuple): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function buildPalette(canvas: HTMLCanvasElement): Palette {
  const t = resolveCanvasTheme(canvas);
  const surf = parseCssRgb(t.surface, [255, 255, 255]);
  const accent = parseCssRgb(t.accent, [9, 105, 218]);
  const ok = parseCssRgb(t.ok, [26, 127, 55]);
  const border = parseCssRgb(t.border, [208, 215, 222]);
  return {
    bg: t.bg, surface: t.surface, border: t.border, text: t.text,
    muted: t.muted, accent: t.accent, gold: t.gold, ok: t.ok,
    activeFill: rgbCss(mixRgb(surf, accent, 0.16)),
    okFill: rgbCss(mixRgb(surf, ok, 0.16)),
    doneFill: rgbCss(mixRgb(surf, border, 0.35)),
  };
}

function drawPanelFrame(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, title: string, pal: Palette): void {
  ctx.fillStyle = pal.surface; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = pal.text; ctx.font = '700 12px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.fillText(title, x + 12, y + 10);
}

function drawCantorGrid(ctx: CanvasRenderingContext2D, frame: WeatherCodeTraceFrame, pal: Palette): void {
  drawPanelFrame(ctx, 14, 14, 336, 248, 'Cantor Diagonal Grid (1..6 preview)', pal);
  const cell = 31; const gx = 42; const gy = 40;
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1.2;
  for (let d = 2; d <= 6; d += 1) {
    ctx.beginPath(); ctx.moveTo(gx + cell * 0.5, gy + (d - 0.5) * cell); ctx.lineTo(gx + (d - 0.5) * cell, gy + cell * 0.5); ctx.stroke();
  }
  for (let r = 1; r <= 6; r += 1) {
    for (let c = 1; c <= 6; c += 1) {
      const cx = gx + (c - 1) * cell; const cy = gy + (r - 1) * cell;
      const isTarget = frame.row === r && frame.col === c;
      ctx.fillStyle = isTarget ? pal.okFill : r + c - 1 <= 6 ? pal.bg : pal.surface;
      ctx.fillRect(cx + 1, cy + 1, cell - 2, cell - 2);
      ctx.strokeStyle = isTarget ? pal.ok : pal.border; ctx.lineWidth = isTarget ? 2 : 1;
      ctx.strokeRect(cx + 1, cy + 1, cell - 2, cell - 2);
      ctx.fillStyle = isTarget ? pal.ok : pal.text;
      ctx.font = `${isTarget ? '700' : '500'} 10px ui-monospace, monospace`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(cantorSequenceIndex(r, c).toString(), cx + cell * 0.5, cy + cell * 0.5);
    }
  }
  drawGridAxes(ctx, gx, gy, cell, frame, pal);
}

function drawGridAxes(ctx: CanvasRenderingContext2D, gx: number, gy: number, cell: number, frame: WeatherCodeTraceFrame, pal: Palette): void {
  ctx.fillStyle = pal.muted; ctx.font = '600 10px ui-monospace, monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
  for (let i = 1; i <= 6; i += 1) ctx.fillText(`c${i}`, gx + (i - 0.5) * cell, gy - 2);
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  for (let i = 1; i <= 6; i += 1) ctx.fillText(`r${i}`, gx - 5, gy + (i - 0.5) * cell);
  const outOfGrid = frame.row > 6 || frame.col > 6;
  ctx.fillStyle = outOfGrid ? pal.accent : pal.ok;
  ctx.font = '600 11px ui-monospace, monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  const marker = outOfGrid
    ? `Extrapolated: (${frame.row}, ${frame.col}) on diagonal d=${frame.diagonal}`
    : `Target cell: (${frame.row}, ${frame.col}) -> index #${frame.sequenceIndex}`;
  ctx.fillText(marker, 26, 236);
}

function computeBitWindow(totalBits: number, activeBit: number): { readonly start: number; readonly end: number } {
  const maxChips = 14;
  if (totalBits <= maxChips) return { start: 0, end: totalBits };
  const center = activeBit >= 0 ? totalBits - 1 - activeBit : totalBits - 1;
  const start = Math.max(0, Math.min(totalBits - maxChips, center - Math.floor(maxChips / 2)));
  return { start, end: start + maxChips };
}

function drawBitRibbon(ctx: CanvasRenderingContext2D, frame: WeatherCodeTraceFrame, pal: Palette): void {
  const bin = frame.exponentBinary;
  const { start, end } = computeBitWindow(bin.length, frame.bitIndex);
  const chipW = Math.min(24, Math.floor(356 / Math.max(1, end - start)) - 3);
  const x0 = 378; const y0 = 50;
  ctx.fillStyle = pal.muted; ctx.font = '600 10px ui-monospace, monospace';
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.fillText(`exp bits (${bin.length} bits, MSB -> LSB)`, x0, 34);
  for (let idx = start; idx < end; idx += 1) {
    const bitPos = bin.length - 1 - idx;
    const isActive = bitPos === frame.bitIndex;
    const isDone = frame.bitIndex >= 0 && bitPos < frame.bitIndex;
    const ch = bin[idx]!;
    const cx = x0 + (idx - start) * (chipW + 3);
    ctx.fillStyle = isActive ? (ch === '1' ? pal.okFill : pal.activeFill) : isDone ? pal.doneFill : pal.bg;
    ctx.fillRect(cx, y0, chipW, 28);
    ctx.strokeStyle = isActive ? (ch === '1' ? pal.ok : pal.accent) : pal.border;
    ctx.lineWidth = isActive ? 2 : 1; ctx.strokeRect(cx, y0, chipW, 28);
    ctx.fillStyle = isActive ? (ch === '1' ? pal.ok : pal.accent) : pal.text;
    ctx.font = '700 12px ui-monospace, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(ch, cx + chipW * 0.5, y0 + 14);
    ctx.fillStyle = pal.muted; ctx.font = '500 9px ui-monospace, monospace';
    ctx.fillText(String(bitPos), cx + chipW * 0.5, y0 + 36);
  }
}

function drawRegisterCard(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, label: string, value: string, color: string, pal: Palette): void {
  ctx.fillStyle = pal.bg; ctx.fillRect(x, y, w, 40);
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1; ctx.strokeRect(x, y, w, 40);
  ctx.fillStyle = pal.muted; ctx.font = '600 10px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(label, x + 8, y + 5);
  ctx.fillStyle = color; ctx.font = '700 13px ui-monospace, monospace'; ctx.fillText(value, x + 8, y + 20);
}

function drawExponentiationPanel(ctx: CanvasRenderingContext2D, frame: WeatherCodeTraceFrame, pal: Palette): void {
  drawPanelFrame(ctx, 362, 14, 384, 248, 'Binary Exponentiation (mod 33554393)', pal);
  drawBitRibbon(ctx, frame, pal);
  drawRegisterCard(ctx, 378, 104, 170, 'Accumulator (mod M)', frame.accumulator.toString(), pal.accent, pal);
  drawRegisterCard(ctx, 560, 104, 170, 'Factor (base^2^k)', frame.factor.toString(), pal.text, pal);
  drawRegisterCard(ctx, 378, 154, 352, 'Current Weather Code (20151125 * acc mod M)', frame.currentCode.toString(), pal.gold, pal);
  ctx.fillStyle = pal.muted; ctx.font = '600 11px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.fillText(`Step ${frame.step}: ${frame.bitIndex < 0 ? 'Initial state' : `Bit ${frame.bitIndex} = ${frame.bitValue}`}`, 378, 208);
  ctx.fillStyle = frame.bitValue === 1 ? pal.ok : pal.muted;
  ctx.fillText(frame.bitIndex < 0 ? 'Ready for LSB -> MSB scan' : frame.bitValue === 1 ? 'Bit = 1: multiplied acc & squared factor' : 'Bit = 0: skipped multiply, squared factor', 378, 228);
}

function renderCanvas(canvas: HTMLCanvasElement, frame: WeatherCodeTraceFrame): void {
  const ctx = prepareHiDpiCanvas(canvas, WIDTH, HEIGHT);
  if (ctx === null) return;
  const pal = buildPalette(canvas);
  ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  drawCantorGrid(ctx, frame, pal);
  drawExponentiationPanel(ctx, frame, pal);
}

/** HiDPI Canvas 2D renderer showing Cantor diagonal grid and modular binary exponentiation registers. */
export function WeatherMachineCanvas({ frame }: { readonly frame: WeatherCodeTraceFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => { if (canvasRef.current !== null) renderCanvas(canvasRef.current, frame); }, [frame]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Weather machine code trace for row ${frame.row}, column ${frame.col}: current code ${frame.currentCode}`}
      style={{ width: '100%', maxWidth: `${WIDTH}px`, aspectRatio: `${WIDTH} / ${HEIGHT}`, height: 'auto', display: 'block', margin: '0 auto', borderRadius: '6px', border: '1px solid var(--border)' }}
    />
  );
}
