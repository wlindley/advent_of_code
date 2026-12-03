import type { LicenseTraceFrame, LicenseTree } from '../index';

interface DepthBucket {
  total: number;
  visited: number;
}

const SVG_W = 740;

function computeDepthBuckets(
  tree: LicenseTree,
  visitedIds: ReadonlySet<number>,
): readonly DepthBucket[] {
  const depths = Array.from({ length: tree.maxDepth + 1 }, () => ({ total: 0, visited: 0 }));
  for (const node of tree.nodes) {
    const bucket = depths[node.depth]!;
    bucket.total += 1;
    if (visitedIds.has(node.id)) bucket.visited += 1;
  }
  return depths;
}

function formatMetaPreview(metadata: readonly number[]): string {
  if (metadata.length === 0) return 'none';
  if (metadata.length > 8) return `${metadata.slice(0, 8).join(', ')}, ...`;
  return metadata.join(', ');
}

/** Renders a depth-profile histogram and active token span strip for large license trees. */
export function LargeTreeProfileView({
  tree,
  frame,
  visitedIds,
}: {
  readonly tree: LicenseTree;
  readonly frame: LicenseTraceFrame;
  readonly visitedIds: ReadonlySet<number>;
}) {
  const depths = computeDepthBuckets(tree, visitedIds);
  const maxBucket = Math.max(1, ...depths.map((d) => d.total));
  const barW = Math.max(2, (SVG_W - 80) / depths.length);
  const [spanStart, spanEnd] = frame.activeSpan;
  const spanLeft = 40 + (spanStart / tree.tokenCount) * (SVG_W - 80);
  const spanW = Math.max(3, ((spanEnd - spanStart) / tree.tokenCount) * (SVG_W - 80));

  return (
    <g>
      {depths.map((bucket, d) => {
        const x = 40 + d * barW;
        const totalH = (bucket.total / maxBucket) * 145;
        const visH = (bucket.visited / maxBucket) * 145;
        const fill = d === frame.activeDepth ? 'var(--accent)' : 'var(--ok)';
        return (
          <g key={d}>
            <rect x={x} y={195 - totalH} width={Math.max(1.5, barW - 1)} height={totalH} fill="var(--border)" />
            <rect x={x} y={195 - visH} width={Math.max(1.5, barW - 1)} height={visH} fill={fill} />
          </g>
        );
      })}
      <text x={40} y={214} fontSize={11} fontWeight={600} fill="var(--text)">
        Depth Profile (0..{tree.maxDepth}) | Active #{frame.activeNodeId} (depth {frame.activeDepth}) meta [{formatMetaPreview(frame.activeMetadata)}]
      </text>
      <rect x={40} y={230} width={SVG_W - 80} height={16} rx={4} fill="var(--surface)" stroke="var(--border)" />
      <rect x={spanLeft} y={230} width={spanW} height={16} rx={3} fill="var(--accent)" />
      <text x={40} y={264} fontSize={11} fill="var(--muted)">
        Token Span [{spanStart}..{spanEnd}) of {tree.tokenCount} tokens
      </text>
    </g>
  );
}
