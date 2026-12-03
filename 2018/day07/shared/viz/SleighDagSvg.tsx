import type { AssemblyGraph, AssemblyTraceFrame, WorkerAssignment } from '../index';

interface NodePos {
  readonly x: number;
  readonly y: number;
}

interface SleighDagSvgProps {
  readonly graph: AssemblyGraph;
  readonly frame: AssemblyTraceFrame;
  readonly policyLabel: string;
}

const SVG_W = 740;
const DAG_TOP = 48;
const DAG_BOTTOM = 236;
const DAG_LEFT = 46;
const DAG_RIGHT = 694;
const NODE_R = 14;

function computeStepDepths(graph: AssemblyGraph): {
  readonly depth: ReadonlyMap<string, number>;
  readonly maxDepth: number;
} {
  const inDeg = graph.inDegrees();
  const depth = new Map<string, number>();
  const queue: string[] = [];
  for (const step of graph.steps) {
    depth.set(step, 0);
    if (inDeg.get(step) === 0) queue.push(step);
  }
  let head = 0;
  let maxDepth = 0;
  while (head < queue.length) {
    const u = queue[head++]!;
    const nextDepth = depth.get(u)! + 1;
    for (const v of graph.successorsOf(u)) {
      if (nextDepth > depth.get(v)!) {
        depth.set(v, nextDepth);
        if (nextDepth > maxDepth) maxDepth = nextDepth;
      }
      const rem = inDeg.get(v)! - 1;
      inDeg.set(v, rem);
      if (rem === 0) queue.push(v);
    }
  }
  return { depth, maxDepth };
}

function computeNodePositions(graph: AssemblyGraph): ReadonlyMap<string, NodePos> {
  const { depth, maxDepth } = computeStepDepths(graph);
  const layers = new Map<number, string[]>();
  for (const step of graph.steps) {
    const d = depth.get(step) ?? 0;
    const bucket = layers.get(d) ?? [];
    bucket.push(step);
    layers.set(d, bucket);
  }
  const pos = new Map<string, NodePos>();
  const xSpan = Math.max(1, maxDepth);
  for (let d = 0; d <= maxDepth; d += 1) {
    const bucket = layers.get(d) ?? [];
    const x = maxDepth === 0 ? SVG_W / 2 : DAG_LEFT + (d / xSpan) * (DAG_RIGHT - DAG_LEFT);
    const stepY = (DAG_BOTTOM - DAG_TOP) / (bucket.length + 1);
    for (let i = 0; i < bucket.length; i += 1) {
      pos.set(bucket[i]!, { x, y: DAG_TOP + (i + 1) * stepY });
    }
  }
  return pos;
}

function edgePath(from: NodePos, to: NodePos): string {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy) || 1;
  const sx = from.x + (dx / dist) * NODE_R;
  const sy = from.y + (dy / dist) * NODE_R;
  const ex = to.x - (dx / dist) * (NODE_R + 5);
  const ey = to.y - (dy / dist) * (NODE_R + 5);
  if (Math.abs(dy) < 4 && dx > 120) {
    return `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${((sx + ex) / 2).toFixed(1)} ${(sy - 22).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  }
  return `M ${sx.toFixed(1)} ${sy.toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)}`;
}

function nodeStyle(
  step: string,
  completedSet: ReadonlySet<string>,
  activeSet: ReadonlySet<string>,
  readySet: ReadonlySet<string>,
): { readonly fill: string; readonly stroke: string; readonly textFill: string } {
  if (completedSet.has(step)) return { fill: 'var(--ok)', stroke: 'var(--ok)', textFill: '#ffffff' };
  if (activeSet.has(step)) return { fill: 'var(--accent)', stroke: 'var(--accent)', textFill: '#ffffff' };
  if (readySet.has(step)) return { fill: 'var(--gold)', stroke: 'var(--gold)', textFill: '#ffffff' };
  return { fill: 'var(--surface)', stroke: 'var(--border)', textFill: 'var(--text)' };
}

function WorkerLaneChips({ workers, y }: { readonly workers: readonly WorkerAssignment[]; readonly y: number }) {
  if (workers.length === 0) return null;
  const gap = 8;
  const chipW = Math.min(130, (DAG_RIGHT - DAG_LEFT - gap * (workers.length - 1)) / workers.length);
  return (
    <g aria-label="Worker slots">
      {workers.map((slot, idx) => {
        const x = DAG_LEFT + idx * (chipW + gap);
        const busy = slot.step !== null;
        return (
          <g key={slot.workerId}>
            <rect
              x={x}
              y={y}
              width={chipW}
              height={32}
              rx={6}
              fill={busy ? 'var(--accent)' : 'var(--bg)'}
              fillOpacity={busy ? 0.12 : 1}
              stroke={busy ? 'var(--accent)' : 'var(--border)'}
            />
            <text x={x + chipW / 2} y={y + 20} textAnchor="middle" fontSize={11} fontWeight={600} fill={busy ? 'var(--accent)' : 'var(--muted)'}>
              {busy ? `W${slot.workerId}: ${slot.step} (→${slot.finishTime}s)` : `W${slot.workerId}: idle`}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** Light-mode SVG visualizing the sleigh assembly DAG layers, states, and worker lanes. */
export function SleighDagSvg({ graph, frame, policyLabel }: SleighDagSvgProps) {
  const positions = computeNodePositions(graph);
  const completedSet = new Set(frame.completedOrder.split(''));
  const activeSet = new Set(frame.workers.map((w) => w.step).filter((s): s is string => s !== null));
  const readySet = new Set(frame.readySteps);
  const svgH = frame.workers.length > 0 ? 296 : 254;

  return (
    <svg viewBox={`0 0 ${SVG_W} ${svgH}`} role="img" aria-label={`${policyLabel} sleigh DAG at step ${frame.stepIndex + 1}`} className="chart-svg">
      <defs>
        <marker id="sleigh-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="var(--muted)" />
        </marker>
      </defs>
      <text x={18} y={24} fontSize={12} fontWeight={700} fill="var(--text)">
        {policyLabel} — Dependency DAG
      </text>
      <text x={SVG_W - 18} y={24} fontSize={11} fontWeight={700} textAnchor="end" fill="var(--ok)">
        {frame.mode === 'parallel' ? `t = ${frame.time}s` : `Step ${frame.time}`} | Done {frame.completedOrder.length}/{frame.totalSteps}
      </text>
      {graph.edges.map((edge) => {
        const from = positions.get(edge.before)!;
        const to = positions.get(edge.after)!;
        const bothDone = completedSet.has(edge.before) && completedSet.has(edge.after);
        const unlocked = completedSet.has(edge.before);
        return (
          <path
            key={`${edge.before}-${edge.after}`}
            d={edgePath(from, to)}
            fill="none"
            stroke={bothDone ? 'var(--ok)' : unlocked ? 'var(--accent)' : 'var(--border)'}
            strokeWidth={unlocked ? 1.75 : 1.25}
            strokeOpacity={bothDone ? 0.65 : 0.9}
            markerEnd="url(#sleigh-arrow)"
          />
        );
      })}
      {graph.steps.map((step) => {
        const p = positions.get(step)!;
        const style = nodeStyle(step, completedSet, activeSet, readySet);
        return (
          <g key={step}>
            <circle cx={p.x} cy={p.y} r={NODE_R} fill={style.fill} stroke={style.stroke} strokeWidth={2} />
            <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill={style.textFill}>
              {step}
            </text>
          </g>
        );
      })}
      <WorkerLaneChips workers={frame.workers} y={250} />
    </svg>
  );
}
