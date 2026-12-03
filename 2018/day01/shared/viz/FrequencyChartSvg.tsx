import type { CalibrationTraceFrame } from '../index';

interface FrequencyChartSvgProps {
  readonly frame: CalibrationTraceFrame;
  readonly policyLabel: string;
}

interface PlotBounds {
  readonly dataMin: number;
  readonly dataMax: number;
  readonly lo: number;
  readonly hi: number;
}

interface Point {
  readonly x: number;
  readonly y: number;
}

const PLOT_X = 64;
const PLOT_Y = 44;
const PLOT_W = 596;
const PLOT_H = 192;

function formatSigned(value: number): string {
  return value > 0 ? `+${value.toLocaleString()}` : value.toLocaleString();
}

function computePlotBounds(history: readonly number[]): PlotBounds {
  let dataMin = history[0] ?? 0;
  let dataMax = dataMin;
  for (let i = 1; i < history.length; i += 1) {
    const val = history[i]!;
    if (val < dataMin) dataMin = val;
    if (val > dataMax) dataMax = val;
  }
  if (dataMin === dataMax) {
    return { dataMin, dataMax, lo: dataMin - 1, hi: dataMax + 1 };
  }
  const pad = Math.max(1, (dataMax - dataMin) * 0.1);
  return { dataMin, dataMax, lo: dataMin - pad, hi: dataMax + pad };
}

function toPlotY(value: number, bounds: PlotBounds): number {
  return PLOT_Y + PLOT_H - ((value - bounds.lo) / (bounds.hi - bounds.lo)) * PLOT_H;
}

function buildPlotPoints(history: readonly number[], bounds: PlotBounds): readonly Point[] {
  const count = history.length;
  const points: Point[] = [];
  for (let i = 0; i < count; i += 1) {
    const x = count === 1 ? PLOT_X + PLOT_W / 2 : PLOT_X + (i / (count - 1)) * PLOT_W;
    const y = toPlotY(history[i]!, bounds);
    points.push({ x, y });
  }
  return points;
}

function ChartGrid({ bounds }: { readonly bounds: PlotBounds }) {
  const showZero = bounds.lo <= 0 && bounds.hi >= 0;
  const zeroY = toPlotY(0, bounds);
  const mid = Math.round((bounds.dataMin + bounds.dataMax) / 2);
  const ticks = [
    { val: bounds.dataMax, y: toPlotY(bounds.dataMax, bounds) },
    { val: mid, y: toPlotY(mid, bounds) },
    { val: bounds.dataMin, y: toPlotY(bounds.dataMin, bounds) },
  ];
  return (
    <g>
      <rect x={PLOT_X} y={PLOT_Y} width={PLOT_W} height={PLOT_H} rx={8} fill="var(--bg)" stroke="var(--border)" />
      {ticks.map((tick, idx) => (
        <g key={idx}>
          <line x1={PLOT_X} y1={tick.y} x2={PLOT_X + PLOT_W} y2={tick.y} className="chart-grid" />
          <text x={PLOT_X - 8} y={tick.y + 4} textAnchor="end" className="chart-axis-text">
            {tick.val.toLocaleString()}
          </text>
        </g>
      ))}
      {showZero && (
        <g>
          <line
            x1={PLOT_X}
            y1={zeroY}
            x2={PLOT_X + PLOT_W}
            y2={zeroY}
            stroke="var(--muted)"
            strokeWidth={1.25}
            strokeDasharray="4 3"
          />
          <text x={PLOT_X + 6} y={zeroY - 5} fontSize={10} fontWeight={600} fill="var(--muted)">
            0 Hz
          </text>
        </g>
      )}
    </g>
  );
}

function WaveformTrace({ points, repeated }: { readonly points: readonly Point[]; readonly repeated: boolean }) {
  const polylinePoints = points.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');
  const current = points[points.length - 1] ?? { x: PLOT_X + PLOT_W / 2, y: PLOT_Y + PLOT_H / 2 };
  return (
    <g>
      {points.length > 1 && (
        <polyline
          points={polylinePoints}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}
      {points.length <= 24 &&
        points.slice(0, -1).map((pt, idx) => (
          <circle key={idx} cx={pt.x} cy={pt.y} r={2.75} fill="var(--accent)" />
        ))}
      {repeated ? (
        <g>
          <circle cx={current.x} cy={current.y} r={14} fill="none" stroke="var(--gold)" strokeWidth={1.5} strokeDasharray="3 2" />
          <circle cx={current.x} cy={current.y} r={9.5} fill="none" stroke="var(--gold)" strokeWidth={2.5} />
          <circle cx={current.x} cy={current.y} r={5} fill="var(--gold)" stroke="var(--surface)" strokeWidth={1.5} />
        </g>
      ) : (
        <circle cx={current.x} cy={current.y} r={5} fill="var(--ok)" stroke="var(--surface)" strokeWidth={2} />
      )}
    </g>
  );
}

/** Light-mode SVG frequency oscilloscope plotting recent calibration steps and lock markers. */
export function FrequencyChartSvg({ frame, policyLabel }: FrequencyChartSvgProps) {
  const bounds = computePlotBounds(frame.history);
  const points = buildPlotPoints(frame.history, bounds);
  const ariaLabel = `${policyLabel} waveform at step ${frame.stepIndex} of ${frame.totalSteps}, frequency ${frame.frequency}`;
  return (
    <svg viewBox="0 0 680 268" role="img" aria-label={ariaLabel} className="chart-svg">
      <text x={16} y={26} fontSize={12} fontWeight={700} fill="var(--text)">
        {policyLabel} Oscilloscope
      </text>
      <text
        x={660}
        y={26}
        fontSize={12}
        fontWeight={700}
        textAnchor="end"
        fill={frame.repeated ? 'var(--gold)' : 'var(--text)'}
      >
        {frame.repeated ? `LOCKED @ ${formatSigned(frame.frequency)} Hz` : `Freq: ${formatSigned(frame.frequency)} Hz`}
      </text>
      <ChartGrid bounds={bounds} />
      <WaveformTrace points={points} repeated={frame.repeated} />
      <text x={PLOT_X} y={256} fontSize={11} fill="var(--muted)">
        Window: {frame.history.length} pts · Range [{bounds.dataMin.toLocaleString()}, {bounds.dataMax.toLocaleString()}]
      </text>
      <text x={660} y={256} fontSize={11} fontWeight={600} textAnchor="end" fill="var(--text)">
        Step {frame.stepIndex.toLocaleString()} / {frame.totalSteps.toLocaleString()}
      </text>
    </svg>
  );
}
