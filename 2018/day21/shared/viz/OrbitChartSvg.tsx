import type { IpProgram, SymbolicInstruction } from '../../../shared/wristDevice';
import { REGISTER_COUNT, type ConversionTraceFrame } from '../types';

export interface OrbitChartSvgProps {
  readonly program: IpProgram;
  readonly frames: readonly ConversionTraceFrame[];
  readonly step: number;
}

const SVG_W = 620;
const REG_W = 92;
const REG_H = 50;
const REG_GAP = 8;
const WINDOW_SIZE = 11;
const ROW_H = 21;
const LIST_TOP = 78;
const PLOT_W = 544;
const PLOT_H = 190;
const PAD_L = 56;
const PAD_T = 20;

function RegisterBox({
  index,
  value,
  isIp,
  isCompare,
  isSolved,
}: {
  readonly index: number;
  readonly value: number;
  readonly isIp: boolean;
  readonly isCompare: boolean;
  readonly isSolved: boolean;
}) {
  const x = 14 + index * (REG_W + REG_GAP);
  const stroke = isSolved ? 'var(--ok)' : isCompare ? 'var(--accent)' : isIp ? 'var(--gold)' : 'var(--border)';
  const tag = isIp ? 'IP' : isCompare ? 'CMP' : '';
  return (
    <g>
      <rect x={x} y={12} width={REG_W} height={REG_H} rx={6} fill="var(--surface)" stroke={stroke} strokeWidth={tag ? 1.7 : 1} />
      <rect x={x} y={12} width={REG_W} height={REG_H} rx={6} fill={stroke} fillOpacity={tag ? 0.08 : 0} />
      <text x={x + 8} y={29} className="chart-axis-text" style={{ fill: tag ? stroke : 'var(--muted)', fontWeight: 700 }}>
        {tag ? `R${index} (${tag})` : `R${index}`}
      </text>
      <text x={x + 8} y={49} className="chart-axis-text" style={{ fill: 'var(--text)', fontSize: '13px', fontWeight: 700 }}>
        {value.toLocaleString()}
      </text>
    </g>
  );
}

function CpuInstructionRow({
  idx,
  rowIdx,
  inst,
  isExecuted,
  isNext,
  isHaltCheck,
}: {
  readonly idx: number;
  readonly rowIdx: number;
  readonly inst: SymbolicInstruction;
  readonly isExecuted: boolean;
  readonly isNext: boolean;
  readonly isHaltCheck: boolean;
}) {
  const y = LIST_TOP + rowIdx * ROW_H;
  const fill = isHaltCheck && isNext ? 'var(--ok)' : isExecuted ? 'var(--accent)' : isNext ? 'var(--ok)' : isHaltCheck ? 'var(--gold)' : 'transparent';
  const marker = isExecuted && isNext ? '»→' : isExecuted ? '»' : isNext ? '→' : isHaltCheck ? '◆' : '';
  const color = fill === 'transparent' ? 'var(--text)' : fill;
  return (
    <g>
      <rect x={14} y={y} width={SVG_W - 28} height={ROW_H - 2} rx={4} fill={fill} fillOpacity={fill === 'transparent' ? 0 : 0.12} />
      <text x={24} y={y + 13} className="chart-axis-text" style={{ fill: color, fontWeight: marker ? 700 : 400 }}>
        {marker.padEnd(2, ' ')} [{String(idx).padStart(2, '0')}] {inst.op} {inst.a} {inst.b} {inst.c}
      </text>
    </g>
  );
}

function FewestCpuSvg({ program, frame }: { readonly program: IpProgram; readonly frame: ConversionTraceFrame }) {
  const focus = frame.executedIp ?? frame.ip;
  const half = Math.floor(WINDOW_SIZE / 2);
  const start = program.length <= WINDOW_SIZE ? 0 : Math.max(0, Math.min(program.length - WINDOW_SIZE, focus - half));
  const visible = program.instructions.slice(start, Math.min(program.length, start + WINDOW_SIZE));
  const svgH = LIST_TOP + Math.max(1, visible.length) * ROW_H + 14;
  const regs = frame.regs ?? [0, 0, 0, 0, 0, 0];

  return (
    <svg className="chart-svg" viewBox={`0 0 ${SVG_W} ${svgH}`} role="img" aria-label="6-register CPU trace to first halt check">
      {Array.from({ length: REGISTER_COUNT }, (_, idx) => (
        <RegisterBox
          key={idx}
          index={idx}
          value={regs[idx] ?? 0}
          isIp={idx === program.ipRegister}
          isCompare={idx === frame.compareReg}
          isSolved={idx === frame.compareReg && frame.firstValue !== null}
        />
      ))}
      {visible.map((inst, offset) => {
        const idx = start + offset;
        return (
          <CpuInstructionRow
            key={idx}
            idx={idx}
            rowIdx={offset}
            inst={inst}
            isExecuted={frame.executedIp === idx}
            isNext={frame.ip === idx}
            isHaltCheck={idx === frame.haltCheckIp}
          />
        );
      })}
    </svg>
  );
}

function OrbitAxes({ maxIdx, maxVal }: { readonly maxIdx: number; readonly maxVal: number }) {
  return (
    <g>
      <line x1={PAD_L} y1={PAD_T} x2={PAD_L} y2={PAD_T + PLOT_H} stroke="var(--border)" />
      <line x1={PAD_L} y1={PAD_T + PLOT_H} x2={PAD_L + PLOT_W} y2={PAD_T + PLOT_H} stroke="var(--border)" />
      <text x={8} y={PAD_T + 10} className="chart-axis-text" style={{ fill: 'var(--muted)' }}>{maxVal.toLocaleString()}</text>
      <text x={8} y={PAD_T + PLOT_H} className="chart-axis-text" style={{ fill: 'var(--muted)' }}>0</text>
      <text x={PAD_L} y={232} className="chart-axis-text" style={{ fill: 'var(--muted)' }}>Candidate 0</text>
      <text x={PAD_L + PLOT_W - 92} y={232} className="chart-axis-text" style={{ fill: 'var(--muted)' }}>Step {maxIdx.toLocaleString()}</text>
    </g>
  );
}

function OrbitPoint({
  frame,
  current,
  maxIdx,
  maxVal,
}: {
  readonly frame: ConversionTraceFrame;
  readonly current: ConversionTraceFrame;
  readonly maxIdx: number;
  readonly maxVal: number;
}) {
  const cx = PAD_L + ((frame.candidateIndex ?? 0) / maxIdx) * PLOT_W;
  const cy = PAD_T + PLOT_H - ((frame.activeCandidate ?? 0) / maxVal) * PLOT_H;
  const isFirst = frame.candidateIndex === 0;
  const isLastUnique = frame.activeCandidate === current.lastUniqueValue && frame.repeatValue === null;
  const fill = frame.repeatValue !== null ? 'var(--err)' : isLastUnique ? 'var(--gold)' : isFirst ? 'var(--accent)' : 'var(--text)';
  const r = frame.repeatValue !== null || isLastUnique || isFirst ? 4.5 : 2.3;
  return <circle cx={cx} cy={cy} r={r} fill={fill} fillOpacity={r > 3 ? 0.95 : 0.65} />;
}

function OrbitScatterSvg({ frames, step }: { readonly frames: readonly ConversionTraceFrame[]; readonly step: number }) {
  const current = frames[step]!;
  const visible = frames.slice(0, step + 1);
  const maxIdx = Math.max(1, frames[frames.length - 1]?.candidateIndex ?? 1);
  const maxVal = Math.max(1, ...frames.map((f) => f.activeCandidate ?? 0));
  const isClosing = current.repeatValue !== null && current.repeatIndex !== null;

  return (
    <svg className="chart-svg" viewBox={`0 0 ${SVG_W} 248`} role="img" aria-label="Halt-candidate orbit scatter plot">
      <OrbitAxes maxIdx={maxIdx} maxVal={maxVal} />
      {visible.map((f) => (
        <OrbitPoint key={f.stepIndex} frame={f} current={current} maxIdx={maxIdx} maxVal={maxVal} />
      ))}
      {isClosing && (
        <line
          x1={PAD_L + (current.repeatIndex! / maxIdx) * PLOT_W}
          y1={PAD_T + PLOT_H - (current.repeatValue! / maxVal) * PLOT_H}
          x2={PAD_L + ((current.candidateIndex ?? maxIdx) / maxIdx) * PLOT_W}
          y2={PAD_T + PLOT_H - (current.repeatValue! / maxVal) * PLOT_H}
          stroke="var(--err)"
          strokeWidth={1.8}
          strokeDasharray="5 4"
        />
      )}
    </svg>
  );
}

/** Light-mode SVG visualizing either the 6-register CPU trace (Part 1) or candidate orbit (Part 2). */
export function OrbitChartSvg({ program, frames, step }: OrbitChartSvgProps) {
  const frame = frames[step]!;
  return frame.mode === 'fewest-steps' ? <FewestCpuSvg program={program} frame={frame} /> : <OrbitScatterSvg frames={frames} step={step} />;
}
