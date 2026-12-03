import { ALPHABET_SIZE, LOWER_A_CODE, type PolymerTraceFrame, type UnitRemovalTrial } from '../index';

interface PolymerChartSvgProps {
  readonly frames: readonly PolymerTraceFrame[];
  readonly currentIndex: number;
  readonly policyLabel: string;
}

const SVG_W = 720;
const SVG_H = 260;
const PAD_L = 56;
const PAD_R = 24;
const PAD_T = 46;
const PAD_B = 56;
const PLOT_W = SVG_W - PAD_L - PAD_R;
const PLOT_H = SVG_H - PAD_T - PAD_B;
const ALPHABET_INDICES = Array.from({ length: ALPHABET_SIZE }, (_, i) => i);

function mapX(fraction: number): number {
  return PAD_L + Math.max(0, Math.min(1, fraction)) * PLOT_W;
}

function mapY(value: number, maxValue: number): number {
  const safeMax = Math.max(1, maxValue);
  return PAD_T + PLOT_H - (Math.max(0, value) / safeMax) * PLOT_H;
}

function buildPolylinePoints(
  frames: readonly PolymerTraceFrame[],
  endIndex: number,
  maxUnits: number,
): string {
  const points: string[] = [];
  for (let i = 0; i <= endIndex; i += 1) {
    const f = frames[i]!;
    const x = mapX(maxUnits === 0 ? 1 : f.scannedUnits / maxUnits);
    const y = mapY(f.stackLength, maxUnits);
    points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return points.join(' ');
}

function ReactCurveView({ frames, currentIndex, policyLabel }: PolymerChartSvgProps) {
  const frame = frames[currentIndex]!;
  const maxUnits = Math.max(1, frame.totalUnits);
  const curX = mapX(frame.scannedUnits / maxUnits);
  const curY = mapY(frame.stackLength, maxUnits);
  const tailText = frame.tailPreview.length === 0 ? '(empty stack)' : frame.tailPreview;

  return (
    <svg
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      role="img"
      aria-label={`${policyLabel} reduction curve at step ${frame.stepIndex + 1}`}
      className="chart-svg"
    >
      <text x={18} y={24} fontSize={12} fontWeight={700} fill="var(--text)">
        {policyLabel} — Active Stack Length
      </text>
      <text x={SVG_W - 18} y={24} fontSize={11} fontWeight={700} textAnchor="end" fill="var(--ok)">
        Stack: {frame.stackLength.toLocaleString()} | Reactions: {frame.reactionCount.toLocaleString()}
      </text>
      <line x1={PAD_L} y1={PAD_T} x2={PAD_L} y2={PAD_T + PLOT_H} stroke="var(--border)" />
      <line x1={PAD_L} y1={PAD_T + PLOT_H} x2={PAD_L + PLOT_W} y2={PAD_T + PLOT_H} stroke="var(--border)" />
      <line x1={PAD_L} y1={PAD_T + PLOT_H / 2} x2={PAD_L + PLOT_W} y2={PAD_T + PLOT_H / 2} className="chart-grid" />
      <text x={PAD_L - 8} y={PAD_T + 4} textAnchor="end" className="chart-axis-text">
        {frame.totalUnits.toLocaleString()}
      </text>
      <text x={PAD_L - 8} y={PAD_T + PLOT_H + 4} textAnchor="end" className="chart-axis-text">
        0
      </text>
      <polyline fill="none" stroke="var(--border)" strokeWidth={1.5} points={buildPolylinePoints(frames, frames.length - 1, maxUnits)} />
      <polyline fill="none" stroke="var(--accent)" strokeWidth={2.5} points={buildPolylinePoints(frames, currentIndex, maxUnits)} />
      <line x1={curX} y1={PAD_T} x2={curX} y2={PAD_T + PLOT_H} className="chart-cursor" />
      <circle cx={curX} cy={curY} r={4.5} fill="var(--gold)" stroke="var(--surface)" strokeWidth={1.5} />
      <rect x={PAD_L} y={SVG_H - 36} width={PLOT_W} height={24} rx={4} fill="var(--bg)" stroke="var(--border)" />
      <text x={PAD_L + 10} y={SVG_H - 20} fontSize={11} fontFamily="ui-monospace, Menlo, monospace" fill="var(--text)">
        Tail: {tailText}
      </text>
    </svg>
  );
}

function getMaxTrialLength(frames: readonly PolymerTraceFrame[]): number {
  const last = frames[frames.length - 1]!;
  let maxLen = Math.max(1, last.stackLength);
  for (let i = 0; i < last.trials.length; i += 1) {
    const len = last.trials[i]!.reactedLength;
    if (len > maxLen) maxLen = len;
  }
  return maxLen;
}

function TrialBar({
  index,
  trial,
  bestUnitType,
  maxLen,
}: {
  readonly index: number;
  readonly trial: UnitRemovalTrial | undefined;
  readonly bestUnitType: string | null;
  readonly maxLen: number;
}) {
  const slotW = PLOT_W / ALPHABET_SIZE;
  const barW = Math.max(8, slotW - 4);
  const letter = String.fromCharCode(LOWER_A_CODE + index);
  const isBest = trial !== undefined && trial.unitType === bestUnitType;
  const x = PAD_L + index * slotW + (slotW - barW) / 2;
  const h = trial ? Math.max(3, (trial.reactedLength / maxLen) * PLOT_H) : 6;
  const y = PAD_T + PLOT_H - h;

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={barW}
        height={h}
        rx={trial ? 2 : 1}
        fill={trial ? (isBest ? 'var(--gold)' : 'var(--accent)') : 'var(--bg)'}
        fillOpacity={trial ? (isBest ? 0.92 : 0.78) : 1}
        stroke={trial ? 'none' : 'var(--border)'}
      />
      <text
        x={x + barW / 2}
        y={PAD_T + PLOT_H + 16}
        textAnchor="middle"
        fontSize={10}
        fontWeight={isBest ? 700 : 500}
        fill={isBest ? 'var(--gold)' : 'var(--muted)'}
      >
        {letter}
      </text>
    </g>
  );
}

function OptimizationBarsView({ frames, currentIndex, policyLabel }: PolymerChartSvgProps) {
  const frame = frames[currentIndex]!;
  const maxLen = getMaxTrialLength(frames);

  return (
    <svg
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      role="img"
      aria-label={`${policyLabel} unit removal chart at step ${frame.stepIndex + 1}`}
      className="chart-svg"
    >
      <text x={18} y={24} fontSize={12} fontWeight={700} fill="var(--text)">
        {policyLabel} — Reacted Length by Removed Unit Type
      </text>
      <text x={SVG_W - 18} y={24} fontSize={11} fontWeight={700} textAnchor="end" fill={frame.bestUnitType ? 'var(--gold)' : 'var(--muted)'}>
        {frame.bestUnitType !== null && frame.bestLength !== null
          ? `Best: ${frame.bestUnitType}/${frame.bestUnitType.toUpperCase()} → ${frame.bestLength.toLocaleString()}`
          : 'Evaluating unit types a–z'}
      </text>
      <line x1={PAD_L} y1={PAD_T} x2={PAD_L} y2={PAD_T + PLOT_H} stroke="var(--border)" />
      <line x1={PAD_L} y1={PAD_T + PLOT_H} x2={PAD_L + PLOT_W} y2={PAD_T + PLOT_H} stroke="var(--border)" />
      <text x={PAD_L - 8} y={PAD_T + 4} textAnchor="end" className="chart-axis-text">
        {maxLen.toLocaleString()}
      </text>
      <text x={PAD_L - 8} y={PAD_T + PLOT_H + 4} textAnchor="end" className="chart-axis-text">
        0
      </text>
      {ALPHABET_INDICES.map((i) => (
        <TrialBar key={i} index={i} trial={frame.trials[i]} bestUnitType={frame.bestUnitType} maxLen={maxLen} />
      ))}
    </svg>
  );
}

/** Light-mode SVG visualization for AoC 2018 Day 5 polymer reaction and optimization. */
export function PolymerChartSvg({ frames, currentIndex, policyLabel }: PolymerChartSvgProps) {
  const frame = frames[currentIndex]!;
  if (frame.mode === 'optimize') {
    return <OptimizationBarsView frames={frames} currentIndex={currentIndex} policyLabel={policyLabel} />;
  }
  return <ReactCurveView frames={frames} currentIndex={currentIndex} policyLabel={policyLabel} />;
}
