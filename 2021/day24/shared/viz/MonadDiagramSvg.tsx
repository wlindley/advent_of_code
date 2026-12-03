import type { ReactNode } from 'react';
import type { DigitConstraint, MonadBlock, MonadTraceFrame } from '../index';

export interface MonadDiagramSvgProps {
  readonly frame: MonadTraceFrame;
}

const SLOT_X0 = 23.5;
const SLOT_STEP = 57;
const CARD_W = 52;
const CARD_H = 78;
const CARD_Y = 122;
const BAND_Y = 222;

function blockCenterX(index: number): number {
  return SLOT_X0 + index * SLOT_STEP + CARD_W / 2;
}

function formatSigned(value: number): string {
  return value >= 0 ? `+${value}` : String(value);
}

function computeArcLevels(constraints: readonly DigitConstraint[]): readonly number[] {
  const levels = new Array<number>(constraints.length).fill(0);
  for (let pass = 0; pass < constraints.length; pass += 1) {
    for (let i = 0; i < constraints.length; i += 1) {
      const outer = constraints[i]!;
      for (let j = 0; j < constraints.length; j += 1) {
        const inner = constraints[j]!;
        if (outer.pushIndex < inner.pushIndex && inner.popIndex < outer.popIndex) {
          levels[i] = Math.max(levels[i]!, levels[j]! + 1);
        }
      }
    }
  }
  return levels;
}

function ConstraintArc({
  c,
  level,
  isActive,
  isSolved,
}: {
  readonly c: DigitConstraint;
  readonly level: number;
  readonly isActive: boolean;
  readonly isSolved: boolean;
}) {
  const x1 = blockCenterX(c.pushIndex);
  const x2 = blockCenterX(c.popIndex);
  const midX = (x1 + x2) / 2;
  const peakY = Math.max(22, 92 - level * 15);
  const ctrlY = 2 * peakY - CARD_Y;
  const stroke = isActive ? 'var(--accent)' : isSolved ? 'var(--ok)' : 'var(--border)';
  const textFill = isActive ? 'var(--accent)' : isSolved ? 'var(--ok)' : 'var(--muted)';
  return (
    <g>
      <path d={`M ${x1},${CARD_Y} Q ${midX},${ctrlY} ${x2},${CARD_Y}`} fill="none" stroke={stroke} strokeWidth={isActive ? 2.5 : 1.6} />
      <rect x={midX - 19} y={peakY - 12} width={38} height={15} rx={4} fill="var(--surface)" stroke={stroke} strokeWidth={1} />
      <text x={midX} y={peakY - 1} textAnchor="middle" fontSize={10} fontWeight={700} fill={textFill}>{`Δ${formatSigned(c.delta)}`}</text>
    </g>
  );
}

function ConstraintArcs({ frame }: { readonly frame: MonadTraceFrame }) {
  const { constraints } = frame.solution.structure;
  const levels = computeArcLevels(constraints);
  const nodes: ReactNode[] = [];
  for (let i = 0; i < constraints.length; i += 1) {
    const c = constraints[i]!;
    nodes.push(<ConstraintArc key={c.pushIndex} c={c} level={levels[i]!} isActive={frame.activeConstraint === c} isSolved={frame.digitsProcessed > c.popIndex} />);
  }
  return <g>{nodes}</g>;
}

function BlockCard({
  block, digit, isProcessed, isCurrent,
}: {
  readonly block: MonadBlock; readonly digit: number; readonly isProcessed: boolean; readonly isCurrent: boolean;
}) {
  const x = SLOT_X0 + block.index * SLOT_STEP;
  const isPush = block.kind === 'push';
  const border = isCurrent ? 'var(--accent)' : isProcessed ? 'var(--ok)' : 'var(--border)';
  const fill = isCurrent ? 'color-mix(in srgb, var(--accent) 10%, var(--surface))' : 'var(--surface)';
  return (
    <g>
      <rect x={x} y={CARD_Y} width={CARD_W} height={CARD_H} rx={6} fill={fill} stroke={border} strokeWidth={isCurrent ? 2.4 : 1.3} />
      <text x={x + 26} y={CARD_Y + 15} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--muted)">{`D${block.index}`}</text>
      <text x={x + 26} y={CARD_Y + 30} textAnchor="middle" fontSize={10} fontWeight={700} fill={isPush ? 'var(--accent)' : 'var(--gold)'}>{isPush ? 'PUSH' : 'POP'}</text>
      <text x={x + 26} y={CARD_Y + 45} textAnchor="middle" fontSize={10} fill="var(--muted)">{isPush ? `y${formatSigned(block.addY)}` : `x${formatSigned(block.addX)}`}</text>
      <text x={x + 26} y={CARD_Y + 67} textAnchor="middle" fontSize={16} fontWeight={700} fill={isProcessed ? 'var(--text)' : 'var(--muted)'}>{isProcessed ? String(digit) : '?'}</text>
    </g>
  );
}

function BlockCards({ frame }: { readonly frame: MonadTraceFrame }) {
  const { blocks } = frame.solution.structure;
  const cards: ReactNode[] = [];
  for (let i = 0; i < blocks.length; i += 1) {
    cards.push(<BlockCard key={i} block={blocks[i]!} digit={frame.solution.digits[i]!} isProcessed={i < frame.digitsProcessed} isCurrent={i === frame.digitsProcessed - 1} />);
  }
  return <g>{cards}</g>;
}

function EmptyStackPill({ z, valid }: { readonly z: number; readonly valid: boolean }) {
  return (
    <g>
      <text x={24} y={BAND_Y + 14} fontSize={11} fontWeight={600} fill="var(--muted)">{`Base-26 z stack (z = ${z})`}</text>
      <rect x={24} y={BAND_Y + 24} width={valid ? 236 : 168} height={36} rx={18} fill={valid ? 'color-mix(in srgb, var(--ok) 12%, var(--surface))' : 'var(--bg)'} stroke={valid ? 'var(--ok)' : 'var(--border)'} strokeWidth={1.6} />
      <text x={valid ? 142 : 108} y={BAND_Y + 46} textAnchor="middle" fontSize={12} fontWeight={700} fill={valid ? 'var(--ok)' : 'var(--muted)'}>{valid ? 'Empty stack (z = 0 — VALID)' : 'Empty stack (z = 0)'}</text>
    </g>
  );
}

function Base26StackBand({ frame }: { readonly frame: MonadTraceFrame }) {
  const stack = frame.base26Stack;
  if (stack.length === 0) return <EmptyStackPill z={frame.state.z} valid={frame.isComplete} />;
  const cells: ReactNode[] = [];
  for (let i = 0; i < stack.length; i += 1) {
    const cx = 24 + i * 86;
    const isTop = i === stack.length - 1;
    cells.push(
      <g key={i}>
        <rect x={cx} y={BAND_Y + 24} width={76} height={44} rx={6} fill={isTop ? 'color-mix(in srgb, var(--accent) 12%, var(--surface))' : 'var(--surface)'} stroke={isTop ? 'var(--accent)' : 'var(--border)'} strokeWidth={isTop ? 2 : 1.3} />
        <text x={cx + 38} y={BAND_Y + 46} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--text)">{stack[i]}</text>
        <text x={cx + 38} y={BAND_Y + 61} textAnchor="middle" fontSize={9} fontWeight={600} fill={isTop ? 'var(--accent)' : 'var(--muted)'}>{isTop ? 'TOP' : `frame ${i}`}</text>
      </g>,
    );
  }
  return (
    <g>
      <text x={24} y={BAND_Y + 14} fontSize={11} fontWeight={600} fill="var(--muted)">{`Base-26 z stack (bottom → top, z = ${frame.state.z.toLocaleString()})`}</text>
      {cells}
    </g>
  );
}

/** Three-band SVG diagram of MONAD pairing arcs, 14 digit blocks, and live base-26 z stack. */
export function MonadDiagramSvg({ frame }: MonadDiagramSvgProps) {
  return (
    <svg viewBox="0 0 840 310" className="chart-svg" role="img" aria-label={`MONAD step ${frame.digitsProcessed} of ${frame.totalBlocks}`}>
      <ConstraintArcs frame={frame} />
      <BlockCards frame={frame} />
      <Base26StackBand frame={frame} />
    </svg>
  );
}
