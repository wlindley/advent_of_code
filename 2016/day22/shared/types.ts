export const DEFAULT_MAX_TRACE_STEPS = 240;

export type ClusterPolicyMode = 'viable-pairs' | 'goal-transfer';

export interface StorageNode {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly used: number;
  readonly avail: number;
  readonly usePct: number;
}

/** Immutable rectangular storage cluster indexed in row-major order (y * width + x). */
export class StorageCluster {
  private readonly cols: number;
  private readonly rows: number;
  readonly nodes: readonly StorageNode[];

  constructor(width: number, height: number, nodes: readonly StorageNode[]) {
    if (!Number.isInteger(width) || width < 1 || !Number.isInteger(height) || height < 1) {
      throw new RangeError(`Cluster dimensions must be positive integers, got ${width}x${height}`);
    }
    if (nodes.length !== width * height) {
      throw new RangeError(`Expected ${width * height} nodes for ${width}x${height} cluster, got ${nodes.length}`);
    }
    this.cols = width;
    this.rows = height;
    this.nodes = Object.freeze(nodes.slice());
    Object.freeze(this);
  }

  get width(): number {
    return this.cols;
  }

  get height(): number {
    return this.rows;
  }

  get nodeCount(): number {
    return this.nodes.length;
  }

  get goalStartIndex(): number {
    return this.cols - 1;
  }

  get targetIndex(): number {
    return 0;
  }

  indexOf(x: number, y: number): number {
    if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || x >= this.cols || y < 0 || y >= this.rows) {
      throw new RangeError(`Cluster coordinates (${x}, ${y}) out of bounds for ${this.cols}x${this.rows}`);
    }
    return y * this.cols + x;
  }

  at(x: number, y: number): StorageNode {
    return this.nodes[this.indexOf(x, y)]!;
  }

  nodeAtIndex(index: number): StorageNode {
    if (!Number.isInteger(index) || index < 0 || index >= this.nodes.length) {
      throw new RangeError(`Node index ${index} out of bounds for size ${this.nodes.length}`);
    }
    return this.nodes[index]!;
  }
}

export interface ClusterMove {
  readonly fromIndex: number;
  readonly toIndex: number;
}

export interface GoalTransferSolution {
  readonly steps: number;
  readonly moves: readonly ClusterMove[];
  readonly emptyStartIndex: number;
  readonly wallIndices: readonly number[];
}

export interface GridClusterFrame {
  readonly mode: ClusterPolicyMode;
  readonly cluster: StorageCluster;
  readonly wallIndices: readonly number[];
  readonly emptyIndex: number | null;
  readonly goalIndex: number;
  readonly targetIndex: number;
  readonly activeSourceIndex: number | null;
  readonly viableTargetsForSource: readonly number[];
  readonly cumulativeViablePairs: number;
  readonly emptyTrail: readonly number[];
  readonly goalTrail: readonly number[];
  readonly movesExecuted: number;
  readonly totalMoves: number;
  readonly stepIndex: number;
  readonly totalSteps: number;
}

export interface GridClusterPolicy {
  readonly mode: ClusterPolicyMode;
  solve(cluster: StorageCluster): string;
  trace(cluster: StorageCluster, maxSteps: number): readonly GridClusterFrame[];
}
