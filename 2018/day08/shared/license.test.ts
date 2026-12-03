import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MAX_TRACE_STEPS,
  EXAMPLE_LICENSE_INPUT,
  EXAMPLE_PART1_ANSWER,
  EXAMPLE_PART2_ANSWER,
  METADATA_SUM_POLICY,
  MemoryManeuverSolver,
  ROOT_VALUE_POLICY,
  computeMetadataSum,
  computeNodeValues,
  parseLicenseTokens,
  parseLicenseTree,
  traceLicenseEvaluation,
} from './index';

interface OracleResult {
  readonly nextCursor: number;
  readonly metadataSum: number;
  readonly nodeValue: number;
}

function recursiveOracle(tokens: readonly number[], cursor: number): OracleResult {
  const childCount = tokens[cursor]!;
  const metaCount = tokens[cursor + 1]!;
  let pos = cursor + 2;
  let metadataSum = 0;
  const childValues: number[] = [];
  for (let i = 0; i < childCount; i += 1) {
    const child = recursiveOracle(tokens, pos);
    pos = child.nextCursor;
    metadataSum += child.metadataSum;
    childValues.push(child.nodeValue);
  }
  const meta = tokens.slice(pos, pos + metaCount);
  const ownSum = meta.reduce((acc, v) => acc + v, 0);
  metadataSum += ownSum;
  let nodeValue = ownSum;
  if (childCount > 0) {
    nodeValue = 0;
    for (const idx of meta) {
      if (idx >= 1 && idx <= childCount) {
        nodeValue += childValues[idx - 1]!;
      }
    }
  }
  return { nextCursor: pos + metaCount, metadataSum, nodeValue };
}

function nextSeed(seed: number): number {
  return (seed * 1664525 + 1013904223) >>> 0;
}

function buildRandomLicenseTokens(initialSeed: number, maxDepth: number): readonly number[] {
  let seed = initialSeed >>> 0;
  const tokens: number[] = [];
  function emit(depth: number): void {
    seed = nextSeed(seed);
    const childCount = depth >= maxDepth ? 0 : seed % 4;
    seed = nextSeed(seed);
    const metaCount = (seed % 4) + (childCount === 0 ? 1 : 0);
    tokens.push(childCount, metaCount);
    for (let i = 0; i < childCount; i += 1) {
      emit(depth + 1);
    }
    for (let i = 0; i < metaCount; i += 1) {
      seed = nextSeed(seed);
      tokens.push(childCount === 0 ? (seed % 12) + 1 : seed % (childCount + 2));
    }
  }
  emit(0);
  return tokens;
}

describe('2018 Day 8 shared license tree domain', () => {
  it('parses the official example and computes Part 1 and Part 2 values', () => {
    const tree = parseLicenseTree(EXAMPLE_LICENSE_INPUT);
    expect(tree.nodeCount).toBe(4);
    expect(tree.maxDepth).toBe(2);
    expect(tree.tokenCount).toBe(16);
    expect(tree.root.startToken).toBe(0);
    expect(tree.root.endToken).toBe(16);
    expect(tree.root.ownMetadataSum).toBe(4);

    const p1 = computeMetadataSum(tree);
    expect(p1.total).toBe(Number(EXAMPLE_PART1_ANSWER));
    expect(p1.order.map((n) => n.id)).toEqual([1, 3, 2, 0]);

    const p2 = computeNodeValues(tree);
    expect(p2.rootValue).toBe(Number(EXAMPLE_PART2_ANSWER));
    expect(p2.valueById.get(1)).toBe(33);
    expect(p2.valueById.get(3)).toBe(99);
    expect(p2.valueById.get(2)).toBe(0);
    expect(p2.valueById.get(0)).toBe(66);
  });

  it('handles zero-metadata leaves and ignores 0 or out-of-range child indices', () => {
    const emptyLeaf = parseLicenseTree('0 0');
    expect(emptyLeaf.nodeCount).toBe(1);
    expect(emptyLeaf.maxDepth).toBe(0);
    expect(computeMetadataSum(emptyLeaf).total).toBe(0);
    expect(computeNodeValues(emptyLeaf).rootValue).toBe(0);

    const indexed = parseLicenseTree('1 4 0 1 7 0 1 2 99');
    expect(computeMetadataSum(indexed).total).toBe(109);
    expect(computeNodeValues(indexed).rootValue).toBe(7);
  });

  it('runs in O(N) on depth-20 repeated-reference chain and deep 2500-node chain', () => {
    const repeated: number[] = [];
    for (let d = 0; d < 20; d += 1) {
      repeated.push(1, 2);
    }
    repeated.push(0, 1, 3);
    for (let d = 0; d < 20; d += 1) {
      repeated.push(1, 1);
    }
    const repeatedTree = parseLicenseTree(repeated.join(' '));
    expect(repeatedTree.nodeCount).toBe(21);
    expect(repeatedTree.maxDepth).toBe(20);
    expect(computeNodeValues(repeatedTree).rootValue).toBe(3 * 2 ** 20);

    const deep: number[] = [];
    for (let d = 0; d < 2500; d += 1) {
      deep.push(1, 1);
    }
    deep.push(0, 1, 5);
    for (let d = 0; d < 2500; d += 1) {
      deep.push(1);
    }
    const deepTree = parseLicenseTree(deep.join(' '));
    expect(deepTree.nodeCount).toBe(2501);
    expect(computeMetadataSum(deepTree).total).toBe(2505);
    expect(computeNodeValues(deepTree).rootValue).toBe(5);
  });

  it('matches independent recursive reference oracle across 12 seeded random trees', () => {
    for (let i = 1; i <= 12; i += 1) {
      const tokens = buildRandomLicenseTokens(i * 977 + 13, 4);
      const tree = parseLicenseTree(tokens.join(' '));
      const expected = recursiveOracle(tokens, 0);
      expect(expected.nextCursor).toBe(tokens.length);
      expect(computeMetadataSum(tree).total).toBe(expected.metadataSum);
      expect(computeNodeValues(tree).rootValue).toBe(expected.nodeValue);
    }
  });

  it('supports MemoryManeuverSolver policies and bounded trace sampling', () => {
    const p1Solver = new MemoryManeuverSolver(METADATA_SUM_POLICY);
    const p2Solver = new MemoryManeuverSolver(ROOT_VALUE_POLICY);
    expect(p1Solver.policyLabel).toBe('Metadata Sum');
    expect(p1Solver.mode).toBe('metadata-sum');
    expect(p2Solver.policyLabel).toBe('Root Node Value');
    expect(p2Solver.mode).toBe('root-value');

    const tree = p1Solver.parse(EXAMPLE_LICENSE_INPUT);
    expect(p1Solver.solve(tree)).toBe(138);
    expect(p2Solver.solve(tree)).toBe(66);

    const fullP1 = p1Solver.trace(tree);
    expect(fullP1).toHaveLength(4);
    expect(fullP1[0]?.runningTotal).toBe(33);
    expect(fullP1[3]?.runningTotal).toBe(138);
    expect(fullP1[3]?.activeSpan).toEqual([0, 16]);

    const sampledP2 = p2Solver.trace(tree, { maxSteps: 2 });
    expect(sampledP2).toHaveLength(2);
    expect(sampledP2[0]?.activeNodeValue).toBe(33);
    expect(sampledP2[1]?.runningTotal).toBe(66);

    const capped = traceLicenseEvaluation(tree, 'metadata-sum', DEFAULT_MAX_TRACE_STEPS);
    expect(capped).toHaveLength(4);
    expect(() => p1Solver.trace(tree, { maxSteps: 0 })).toThrow(RangeError);
  });

  it('rejects malformed, truncated, or trailing-token inputs', () => {
    expect(() => parseLicenseTokens('')).toThrow(RangeError);
    expect(() => parseLicenseTokens('  \n\t ')).toThrow(RangeError);
    expect(() => parseLicenseTokens('0')).toThrow(RangeError);
    expect(() => parseLicenseTokens('0 1 -5')).toThrow(SyntaxError);
    expect(() => parseLicenseTokens('0 1 abc')).toThrow(SyntaxError);
    expect(() => parseLicenseTokens('0 1 1.5')).toThrow(SyntaxError);
    expect(() => parseLicenseTokens('0 1 999999999999999999999')).toThrow(RangeError);

    expect(() => parseLicenseTree('1 0 0')).toThrow(RangeError);
    expect(() => parseLicenseTree('0 3 10 11')).toThrow(RangeError);
    expect(() => parseLicenseTree('0 1 5 99')).toThrow(RangeError);
  });
});
