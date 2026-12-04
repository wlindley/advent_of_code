import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
} from '../../../../shared/viz';
import type { CircuitTrace, CircuitTraceStep } from '../types';

const CANVAS_W = 560;
const CANVAS_H = 300;
const PAD = 16;

function drawWireWave(
  ctx: CanvasRenderingContext2D,
  trace: CircuitTrace,
  activeStep: CircuitTraceStep,
  theme: CanvasTheme,
): void {
  const count = trace.steps.length;
  const cols = Math.max(1, Math.min(24, Math.ceil(Math.sqrt(count * 2.2))));
  const rows = Math.max(1, Math.ceil(count / cols));
  const areaW = CANVAS_W - PAD * 2;
  const areaH = 186;
  const cellW = areaW / cols;
  const cellH = Math.min(28, areaH / rows);
  const surfaceRgb = parseCssRgb(theme.surface, [255, 255, 255]);
  const okRgb = parseCssRgb(theme.ok, [26, 127, 55]);
  const goldRgb = parseCssRgb(theme.gold, [154, 103, 0]);

  ctx.fillStyle = theme.muted;
  ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`Topological Wave (${activeStep.resolvedCount}/${trace.totalWires} wires)`, PAD, 14);

  for (let i = 0; i < count; i += 1) {
    const step = trace.steps[i]!;
    const x = PAD + (i % cols) * cellW;
    const y = 22 + Math.floor(i / cols) * cellH;
    const isActive = i === activeStep.stepIndex;
    const isResolved = i < activeStep.stepIndex;
    if (isActive) {
      ctx.fillStyle = theme.accent;
    } else if (isResolved) {
      const ratio = step.value / 65535;
      const tone = mixRgb(okRgb, goldRgb, ratio);
      const [r, g, b] = mixRgb(surfaceRgb, tone, 0.28 + 0.65 * ratio);
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    } else {
      ctx.fillStyle = theme.surface;
    }
    ctx.fillRect(x + 1, y + 1, Math.max(2, cellW - 2), Math.max(2, cellH - 2));
    ctx.strokeStyle = isActive ? theme.text : theme.border;
    ctx.lineWidth = isActive ? 1.5 : 0.75;
    ctx.strokeRect(x + 1, y + 1, Math.max(2, cellW - 2), Math.max(2, cellH - 2));
  }
}

function drawBitRegister(
  ctx: CanvasRenderingContext2D,
  step: CircuitTraceStep,
  theme: CanvasTheme,
): void {
  const topY = 236;
  const cellW = (CANVAS_W - PAD * 2) / 16;
  const hex = step.value.toString(16).toUpperCase().padStart(4, '0');
  ctx.fillStyle = theme.text;
  ctx.font = '600 12px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`16-Bit Register: ${step.wire} = ${step.value} (0x${hex})`, PAD, topY - 8);

  for (let bit = 15; bit >= 0; bit -= 1) {
    const idx = 15 - bit;
    const x = PAD + idx * cellW;
    const on = ((step.value >>> bit) & 1) === 1;
    ctx.fillStyle = on ? theme.accent : theme.surface;
    ctx.fillRect(x + 1, topY, cellW - 2, 34);
    ctx.strokeStyle = on ? theme.accent : theme.border;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 1, topY, cellW - 2, 34);

    ctx.fillStyle = on ? theme.surface : theme.muted;
    ctx.font = '700 13px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(on ? '1' : '0', x + cellW / 2, topY + 22);

    ctx.fillStyle = theme.muted;
    ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(String(bit), x + cellW / 2, topY + 48);
  }
}

function renderCircuitCanvas(
  canvas: HTMLCanvasElement,
  trace: CircuitTrace,
  activeStep: CircuitTraceStep,
): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawWireWave(ctx, trace, activeStep, theme);
  drawBitRegister(ctx, activeStep, theme);
}

export interface CircuitCanvasProps {
  readonly trace: CircuitTrace;
  readonly activeStep: CircuitTraceStep;
}

/** HiDPI Canvas 2D topological wave and 16-bit register view for AoC 2015 Day 7. */
export function CircuitCanvas({ trace, activeStep }: CircuitCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderCircuitCanvas(canvasRef.current, trace, activeStep);
  }, [trace, activeStep]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Wire ${activeStep.wire} evaluated to ${activeStep.value}`}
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
