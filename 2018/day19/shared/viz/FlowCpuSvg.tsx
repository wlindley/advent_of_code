import type { IpProgram, SymbolicInstruction } from '../../../shared/wristDevice';
import { REGISTER_COUNT, type FlowTraceFrame } from '../types';

export interface FlowCpuSvgProps {
  readonly program: IpProgram;
  readonly frame: FlowTraceFrame;
}

const SVG_W = 620;
const REG_Y = 14;
const REG_W = 92;
const REG_H = 52;
const REG_GAP = 8;
const REG_START_X = 14;
const LIST_TOP = 84;
const ROW_H = 22;
const WINDOW_SIZE = 11;

function RegisterCard({
  index,
  value,
  isIpReg,
  isHaltedAnswer,
}: {
  readonly index: number;
  readonly value: number;
  readonly isIpReg: boolean;
  readonly isHaltedAnswer: boolean;
}) {
  const x = REG_START_X + index * (REG_W + REG_GAP);
  const stroke = isHaltedAnswer ? 'var(--ok)' : isIpReg ? 'var(--gold)' : 'var(--border)';
  const strokeWidth = isHaltedAnswer || isIpReg ? 1.8 : 1;
  const tag = isIpReg ? 'IP' : index === 0 ? 'ANS' : '';
  return (
    <g>
      <rect x={x} y={REG_Y} width={REG_W} height={REG_H} rx={6} fill="var(--surface)" stroke={stroke} strokeWidth={strokeWidth} />
      <rect x={x} y={REG_Y} width={REG_W} height={REG_H} rx={6} fill={stroke} fillOpacity={isHaltedAnswer || isIpReg ? 0.08 : 0} />
      <text x={x + 8} y={REG_Y + 17} className="chart-axis-text" style={{ fill: isIpReg ? 'var(--gold)' : 'var(--muted)', fontWeight: 700 }}>
        {tag ? `R${index} (${tag})` : `R${index}`}
      </text>
      <text x={x + 8} y={REG_Y + 39} className="chart-axis-text" style={{ fill: 'var(--text)', fontSize: '13px', fontWeight: 700 }}>
        {value.toLocaleString()}
      </text>
    </g>
  );
}

function InstructionRow({
  idx,
  rowIdx,
  inst,
  isExecuted,
  isNextIp,
  isFastForward,
}: {
  readonly idx: number;
  readonly rowIdx: number;
  readonly inst: SymbolicInstruction;
  readonly isExecuted: boolean;
  readonly isNextIp: boolean;
  readonly isFastForward: boolean;
}) {
  const y = LIST_TOP + rowIdx * ROW_H;
  const fill = isFastForward ? 'var(--gold)' : isExecuted ? 'var(--accent)' : isNextIp ? 'var(--ok)' : 'transparent';
  const marker = isExecuted && isNextIp ? '»→' : isExecuted ? '»' : isNextIp ? '→' : '';
  const textColor = isFastForward ? 'var(--gold)' : isExecuted ? 'var(--accent)' : isNextIp ? 'var(--ok)' : 'var(--text)';
  return (
    <g>
      <rect x={14} y={y} width={SVG_W - 28} height={ROW_H - 2} rx={4} fill={fill} fillOpacity={fill === 'transparent' ? 0 : 0.12} />
      <text x={24} y={y + 14} className="chart-axis-text" style={{ fill: textColor, fontWeight: marker ? 700 : 400 }}>
        {marker.padEnd(2, ' ')} [{String(idx).padStart(2, '0')}] {inst.op} {inst.a} {inst.b} {inst.c}
      </text>
    </g>
  );
}

function computeWindowRange(programLength: number, focusIp: number): readonly [number, number] {
  if (programLength <= WINDOW_SIZE) return [0, programLength];
  const half = Math.floor(WINDOW_SIZE / 2);
  const clampedFocus = Math.max(0, Math.min(programLength - 1, focusIp));
  const start = Math.max(0, Math.min(programLength - WINDOW_SIZE, clampedFocus - half));
  return [start, Math.min(programLength, start + WINDOW_SIZE)];
}

/** Light-mode SVG showing 6 wrist-device registers (`R0..R5`) and active instruction window. */
export function FlowCpuSvg({ program, frame }: FlowCpuSvgProps) {
  const focusIp = frame.executedIp ?? frame.ip;
  const [startIdx, endIdx] = computeWindowRange(program.length, focusIp);
  const visibleRows = program.instructions.slice(startIdx, endIdx);
  const svgH = LIST_TOP + Math.max(1, visibleRows.length) * ROW_H + 14;
  const isFastForwardStep = frame.executedIp === 1 && frame.fastForwardedTarget !== null && frame.ip === 16;

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${SVG_W} ${svgH}`}
      role="img"
      aria-label="Wrist device 6-register CPU state and instruction window"
    >
      {Array.from({ length: REGISTER_COUNT }, (_, idx) => (
        <RegisterCard
          key={idx}
          index={idx}
          value={frame.regs[idx] ?? 0}
          isIpReg={idx === program.ipRegister}
          isHaltedAnswer={frame.halted && idx === 0}
        />
      ))}
      {visibleRows.map((inst, offset) => {
        const idx = startIdx + offset;
        const isExecuted = frame.executedIp === idx;
        return (
          <InstructionRow
            key={idx}
            idx={idx}
            rowIdx={offset}
            inst={inst}
            isExecuted={isExecuted}
            isNextIp={!frame.halted && frame.ip === idx}
            isFastForward={isExecuted && isFastForwardStep}
          />
        );
      })}
    </svg>
  );
}
