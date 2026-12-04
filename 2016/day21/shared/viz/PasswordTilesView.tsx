import { useId } from 'react';
import type { ScramblerFrame } from '../index';

export interface PasswordTilesViewProps {
  readonly frame: ScramblerFrame;
}

interface TileTransition {
  readonly from: number;
  readonly to: number;
}

const TILE_SIZE = 42;
const TILE_GAP = 14;
const PITCH = TILE_SIZE + TILE_GAP;
const PAD_X = 24;
const TOP_Y = 26;
const BOT_Y = 104;
const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';

function computeTransitions(before: string, after: string): readonly TileTransition[] {
  const used = new Array<boolean>(after.length).fill(false);
  const transitions: TileTransition[] = [];

  for (let i = 0; i < before.length; i += 1) {
    const ch = before[i]!;
    let target = i;
    if (after[i] === ch && !used[i]) {
      used[i] = true;
    } else {
      for (let j = 0; j < after.length; j += 1) {
        if (!used[j] && after[j] === ch) {
          used[j] = true;
          target = j;
          break;
        }
      }
    }
    transitions.push({ from: i, to: target });
  }
  return transitions;
}

function tileCenterX(index: number): number {
  return PAD_X + index * PITCH + TILE_SIZE / 2;
}

function TransitionArrows({ transitions, markerId }: {
  readonly transitions: readonly TileTransition[];
  readonly markerId: string;
}) {
  const startY = TOP_Y + TILE_SIZE;
  const endY = BOT_Y - 2;
  const midY = (startY + endY) / 2;

  return (
    <g>
      {transitions.map(({ from, to }) => {
        const x1 = tileCenterX(from);
        const x2 = tileCenterX(to);
        const moved = from !== to;
        return (
          <path
            key={`${from}-${to}`}
            d={`M ${x1} ${startY} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${endY}`}
            fill="none"
            stroke={moved ? 'var(--accent)' : 'var(--border)'}
            strokeWidth={moved ? 2 : 1.2}
            strokeOpacity={moved ? 0.9 : 0.7}
            markerEnd={moved ? `url(#${markerId})` : undefined}
          />
        );
      })}
    </g>
  );
}

function TileRow({ chars, y, changed, showIndexLabels }: {
  readonly chars: string;
  readonly y: number;
  readonly changed: ReadonlySet<number>;
  readonly showIndexLabels: boolean;
}) {
  return (
    <g>
      {[...chars].map((ch, i) => {
        const x = PAD_X + i * PITCH;
        const isChanged = changed.has(i);
        return (
          <g key={`${y}-${i}`}>
            {showIndexLabels && (
              <text x={x + TILE_SIZE / 2} y={y - 8} textAnchor="middle" fontSize={11} fill="var(--muted)" fontFamily={MONO_FONT}>
                {i}
              </text>
            )}
            <rect
              x={x}
              y={y}
              width={TILE_SIZE}
              height={TILE_SIZE}
              rx={8}
              fill="var(--surface)"
              stroke={isChanged ? 'var(--accent)' : 'var(--border)'}
              strokeWidth={isChanged ? 2.2 : 1.2}
            />
            <text
              x={x + TILE_SIZE / 2}
              y={y + TILE_SIZE / 2 + 6}
              textAnchor="middle"
              fontSize={18}
              fontWeight={700}
              fill={isChanged ? 'var(--accent)' : 'var(--text)'}
              fontFamily={MONO_FONT}
            >
              {ch}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** Light-mode SVG strip visualizing character tile swaps, rotations, reversals, and moves. */
export function PasswordTilesView({ frame }: PasswordTilesViewProps) {
  const markerId = useId();
  const len = Math.max(1, frame.after.length);
  const width = PAD_X * 2 + len * TILE_SIZE + (len - 1) * TILE_GAP;
  const height = BOT_Y + TILE_SIZE + 16;
  const changed = new Set(frame.changedIndices);
  const transitions = computeTransitions(frame.before, frame.after);

  return (
    <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '8px', padding: '0.65rem', overflowX: 'auto' }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', maxWidth: `${width}px`, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label={`Password state transition from ${frame.before} to ${frame.after}`}
      >
        <defs>
          <marker id={markerId} viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--accent)" />
          </marker>
        </defs>
        <TileRow chars={frame.before} y={TOP_Y} changed={changed} showIndexLabels />
        <TransitionArrows transitions={transitions} markerId={markerId} />
        <TileRow chars={frame.after} y={BOT_Y} changed={changed} showIndexLabels={false} />
      </svg>
    </div>
  );
}
