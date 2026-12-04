import { useEffect, useRef, type CSSProperties, type ReactElement } from 'react';
import { prepareHiDpiCanvas, resolveCanvasTheme, type CanvasTheme } from '../../../../shared/viz/canvasTokens';
import type { BarcodeColor, PeriodProbeStep } from '../../shared';

const CANVAS_W = 680;
const CANVAS_H = 340;
const MAX_COLS = 72;
const MAX_ROWS = 24;
const PAD_L = 40;
const PAD_R = 14;
const PAD_T = 24;
const PAD_B = 12;

const COLOR_MAP: Readonly<Record<BarcodeColor, { hex: string; ink: string; label: string }>> = {
  r: { hex: '#dc2626', ink: '#ffffff', label: 'r Red' },
  o: { hex: '#c2410c', ink: '#ffffff', label: 'o Orange' },
  y: { hex: '#facc15', ink: '#1f2328', label: 'y Yellow' },
  g: { hex: '#15803d', ink: '#ffffff', label: 'g Green' },
  b: { hex: '#2563eb', ink: '#ffffff', label: 'b Blue' },
  v: { hex: '#7c3aed', ink: '#ffffff', label: 'v Violet' },
};

interface Viewport {
  readonly colStart: number;
  readonly visCols: number;
  readonly rowStart: number;
  readonly visRows: number;
  readonly cell: number;
  readonly ox: number;
  readonly oy: number;
}

function computeViewport(rawLen: number, step: PeriodProbeStep): Viewport {
  const p = step.period;
  const totalRows = Math.ceil(rawLen / p);
  const visCols = Math.min(p, MAX_COLS);
  const visRows = Math.min(totalRows, MAX_ROWS);
  let colStart = 0;
  let rowStart = 0;
  if (step.conflict !== null) {
    colStart = Math.max(0, Math.min(p - visCols, step.conflict.residue - Math.floor(visCols / 2)));
    const r2 = Math.floor(step.conflict.secondIndex / p);
    if (r2 >= visRows) rowStart = Math.max(0, Math.min(totalRows - visRows, r2 - visRows + 2));
  }
  const cell = Math.max(4, Math.min(24, Math.floor(Math.min((CANVAS_W - PAD_L - PAD_R) / visCols, (CANVAS_H - PAD_T - PAD_B) / visRows))));
  const ox = PAD_L + Math.floor((CANVAS_W - PAD_L - PAD_R - cell * visCols) / 2);
  return { colStart, visCols, rowStart, visRows, cell, ox, oy: PAD_T };
}

function drawAxisLabels(ctx: CanvasRenderingContext2D, vp: Viewport, step: PeriodProbeStep, theme: CanvasTheme): void {
  ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  const colStep = vp.cell >= 18 ? 1 : vp.cell >= 9 ? 4 : 8;
  for (let dc = 0; dc < vp.visCols; dc += 1) {
    const col = vp.colStart + dc;
    const isClash = step.conflict?.residue === col;
    if (!isClash && dc % colStep !== 0) continue;
    ctx.fillStyle = isClash ? theme.err : theme.muted;
    ctx.fillText(String(col), vp.ox + (dc + 0.5) * vp.cell, vp.oy - 4);
  }
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  const rowStep = vp.cell >= 14 ? 1 : 4;
  ctx.fillStyle = theme.muted;
  for (let dr = 0; dr < vp.visRows; dr += rowStep) {
    ctx.fillText(String(vp.rowStart + dr), vp.ox - 6, vp.oy + (dr + 0.5) * vp.cell);
  }
}

function drawCell(ctx: CanvasRenderingContext2D, ch: string, x: number, y: number, size: number, theme: CanvasTheme): void {
  const w = size - (size >= 8 ? 1 : 0);
  if (ch === '?') {
    ctx.fillStyle = theme.bg;
    ctx.fillRect(x, y, w, w);
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, Math.max(1, w - 1), Math.max(1, w - 1));
  } else {
    ctx.fillStyle = COLOR_MAP[ch as BarcodeColor].hex;
    ctx.fillRect(x, y, w, w);
  }
  if (size >= 13) {
    ctx.fillStyle = ch === '?' ? theme.muted : COLOR_MAP[ch as BarcodeColor].ink;
    ctx.font = `700 ${Math.min(12, Math.floor(size * 0.55))}px ui-monospace, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ch, x + w / 2, y + w / 2 + 0.5);
  }
}

function drawMarkers(ctx: CanvasRenderingContext2D, vp: Viewport, step: PeriodProbeStep, theme: CanvasTheme): void {
  const c = step.conflict;
  if (c === null) {
    ctx.strokeStyle = theme.ok;
    ctx.lineWidth = 2;
    ctx.strokeRect(vp.ox - 1, vp.oy - 1, vp.visCols * vp.cell + 2, vp.visRows * vp.cell + 2);
    return;
  }
  const dc = c.residue - vp.colStart;
  if (dc < 0 || dc >= vp.visCols) return;
  ctx.strokeStyle = theme.err;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(vp.ox + dc * vp.cell - 0.5, vp.oy - 0.5, vp.cell, vp.visRows * vp.cell + 1);
  for (const idx of [c.firstIndex, c.secondIndex]) {
    const dr = Math.floor(idx / step.period) - vp.rowStart;
    if (dr >= 0 && dr < vp.visRows) {
      ctx.lineWidth = 2.5;
      ctx.strokeRect(vp.ox + dc * vp.cell, vp.oy + dr * vp.cell, vp.cell - 1, vp.cell - 1);
    }
  }
}

function drawMatrix(ctx: CanvasRenderingContext2D, raw: string, step: PeriodProbeStep, theme: CanvasTheme): void {
  ctx.fillStyle = theme.surface;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const vp = computeViewport(raw.length, step);
  drawAxisLabels(ctx, vp, step, theme);
  for (let dr = 0; dr < vp.visRows; dr += 1) {
    const row = vp.rowStart + dr;
    for (let dc = 0; dc < vp.visCols; dc += 1) {
      const idx = row * step.period + vp.colStart + dc;
      if (idx >= raw.length) break;
      drawCell(ctx, raw[idx]!, vp.ox + dc * vp.cell, vp.oy + dr * vp.cell, vp.cell, theme);
    }
  }
  drawMarkers(ctx, vp, step, theme);
}

const SWATCH_ROW: CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text)' };
const SWATCH_ITEM: CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: '0.25rem' };
const CANVAS_STYLE: CSSProperties = { width: '100%', maxWidth: CANVAS_W, height: 'auto', display: 'block', margin: '0 auto', borderRadius: 8, border: '1px solid var(--border)' };

function renderLegend(): ReactElement {
  return (
    <div style={SWATCH_ROW}>
      {Object.entries(COLOR_MAP).map(([key, meta]) => (
        <span key={key} style={SWATCH_ITEM}>
          <span style={{ width: 12, height: 12, borderRadius: 3, background: meta.hex, border: '1px solid var(--border)' }} />
          <code>{meta.label}</code>
        </span>
      ))}
      <span style={SWATCH_ITEM}>
        <span style={{ width: 12, height: 12, borderRadius: 3, background: 'var(--bg)', border: '1px dashed var(--muted)' }} />
        <code>? Unknown</code>
      </span>
    </div>
  );
}

export interface PeriodFoldCanvasProps {
  readonly raw: string;
  readonly step: PeriodProbeStep;
}

/** HiDPI Canvas 2D renderer showing the barcode folded at candidate period `p`. */
export function PeriodFoldCanvas({ raw, step }: PeriodFoldCanvasProps): ReactElement {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) return;
    const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
    if (ctx !== null) drawMatrix(ctx, raw, step, resolveCanvasTheme(canvas));
  }, [raw, step]);

  return (
    <div className="stack">
      <canvas ref={canvasRef} role="img" aria-label={`Period ${step.period} fold matrix (${step.valid ? 'valid' : 'conflict'})`} style={CANVAS_STYLE} />
      {renderLegend()}
    </div>
  );
}
