import type { LicenseNode, LicenseTraceFrame, LicenseTree } from '../index';
import { LargeTreeProfileView } from './LargeTreeProfileView';

interface LicenseTreeSvgProps {
  readonly tree: LicenseTree;
  readonly frame: LicenseTraceFrame;
  readonly order: readonly LicenseNode[];
  readonly valueById: ReadonlyMap<number, number>;
  readonly policyLabel: string;
}

interface NodePos {
  readonly x: number;
  readonly y: number;
}

const SVG_W = 740;
const SVG_H = 290;
const SMALL_TREE_LIMIT = 40;

function computeSubtreeSpans(order: readonly LicenseNode[]): ReadonlyMap<number, number> {
  const span = new Map<number, number>();
  for (const node of order) {
    if (node.children.length === 0) {
      span.set(node.id, 1);
      continue;
    }
    let total = 0;
    for (const child of node.children) total += span.get(child.id)!;
    span.set(node.id, total);
  }
  return span;
}

function computeSmallTreePositions(
  tree: LicenseTree,
  order: readonly LicenseNode[],
): ReadonlyMap<number, NodePos> {
  const span = computeSubtreeSpans(order);
  const startX = new Map<number, number>([[tree.root.id, 0]]);
  for (const node of tree.nodes) {
    let cursor = startX.get(node.id)!;
    for (const child of node.children) {
      startX.set(child.id, cursor);
      cursor += span.get(child.id)!;
    }
  }
  const rootSpan = Math.max(1, span.get(tree.root.id)!);
  const depthSpan = Math.max(1, tree.maxDepth);
  const pos = new Map<number, NodePos>();
  for (const node of tree.nodes) {
    const mid = startX.get(node.id)! + span.get(node.id)! / 2;
    const x = 44 + (mid / rootSpan) * (SVG_W - 88);
    const y = tree.maxDepth === 0 ? 148 : 56 + (node.depth / depthSpan) * 186;
    pos.set(node.id, { x, y });
  }
  return pos;
}

function nodeColors(
  nodeId: number,
  activeId: number,
  visitedIds: ReadonlySet<number>,
): { readonly fill: string; readonly stroke: string; readonly textFill: string } {
  if (nodeId === activeId) return { fill: 'var(--accent)', stroke: 'var(--accent)', textFill: '#ffffff' };
  if (visitedIds.has(nodeId)) return { fill: 'var(--ok)', stroke: 'var(--ok)', textFill: '#ffffff' };
  return { fill: 'var(--surface)', stroke: 'var(--border)', textFill: 'var(--text)' };
}

function referencedChildren(tree: LicenseTree, frame: LicenseTraceFrame): ReadonlySet<number> {
  const refs = new Set<number>();
  if (frame.mode !== 'root-value') return refs;
  const active = tree.nodes[frame.activeNodeId];
  if (active === undefined || active.children.length === 0) return refs;
  for (const idx of active.metadata) {
    if (idx >= 1 && idx <= active.children.length) {
      refs.add(active.children[idx - 1]!.id);
    }
  }
  return refs;
}

function TreeEdges({
  tree,
  positions,
  activeNodeId,
  refIds,
  visitedIds,
}: {
  readonly tree: LicenseTree;
  readonly positions: ReadonlyMap<number, NodePos>;
  readonly activeNodeId: number;
  readonly refIds: ReadonlySet<number>;
  readonly visitedIds: ReadonlySet<number>;
}) {
  return (
    <g>
      {tree.nodes.map((parent) =>
        parent.children.map((child) => {
          const p = positions.get(parent.id)!;
          const c = positions.get(child.id)!;
          const isRef = parent.id === activeNodeId && refIds.has(child.id);
          const stroke = isRef ? 'var(--gold)' : visitedIds.has(child.id) ? 'var(--ok)' : 'var(--border)';
          return (
            <line key={`${parent.id}-${child.id}`} x1={p.x} y1={p.y} x2={c.x} y2={c.y} stroke={stroke} strokeWidth={isRef ? 2.5 : 1.5} />
          );
        }),
      )}
    </g>
  );
}

function TreeNodes({
  tree,
  positions,
  activeNodeId,
  visitedIds,
  valueById,
}: {
  readonly tree: LicenseTree;
  readonly positions: ReadonlyMap<number, NodePos>;
  readonly activeNodeId: number;
  readonly visitedIds: ReadonlySet<number>;
  readonly valueById: ReadonlyMap<number, number>;
}) {
  return (
    <g>
      {tree.nodes.map((node) => {
        const p = positions.get(node.id)!;
        const style = nodeColors(node.id, activeNodeId, visitedIds);
        const visited = visitedIds.has(node.id);
        return (
          <g key={node.id}>
            <circle cx={p.x} cy={p.y} r={14} fill={style.fill} stroke={style.stroke} strokeWidth={2} />
            <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={style.textFill}>
              {visited ? valueById.get(node.id)! : `#${node.id}`}
            </text>
            <text x={p.x} y={p.y + 26} textAnchor="middle" fontSize={9.5} fill="var(--muted)">
              {node.id === activeNodeId ? `[${node.metadata.join(',')}]` : `#${node.id}`}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** Light-mode SVG visualizing license tree evaluation (full tree <= 40 nodes, depth profile otherwise). */
export function LicenseTreeSvg({ tree, frame, order, valueById, policyLabel }: LicenseTreeSvgProps) {
  const visitedIds = new Set(order.slice(0, frame.visitedNodes).map((n) => n.id));
  const isSmall = tree.nodeCount <= SMALL_TREE_LIMIT;
  const positions = isSmall ? computeSmallTreePositions(tree, order) : null;
  const refIds = isSmall ? referencedChildren(tree, frame) : new Set<number>();

  return (
    <svg
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      role="img"
      aria-label={`${policyLabel} license tree at step ${frame.stepIndex + 1}`}
      className="chart-svg"
    >
      <text x={18} y={24} fontSize={12} fontWeight={700} fill="var(--text)">
        {policyLabel} — {isSmall ? 'License Tree' : 'Depth Profile & Token Span'}
      </text>
      <text x={SVG_W - 18} y={24} fontSize={11} fontWeight={700} textAnchor="end" fill="var(--ok)">
        Visited {frame.visitedNodes}/{frame.totalNodes} | Total {frame.runningTotal}
      </text>
      {positions !== null ? (
        <g>
          <TreeEdges tree={tree} positions={positions} activeNodeId={frame.activeNodeId} refIds={refIds} visitedIds={visitedIds} />
          <TreeNodes tree={tree} positions={positions} activeNodeId={frame.activeNodeId} visitedIds={visitedIds} valueById={valueById} />
        </g>
      ) : (
        <LargeTreeProfileView tree={tree} frame={frame} visitedIds={visitedIds} />
      )}
    </svg>
  );
}
