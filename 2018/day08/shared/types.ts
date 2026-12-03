export const DEFAULT_MAX_TRACE_STEPS = 100;
export const EXAMPLE_LICENSE_INPUT = '2 3 0 3 10 11 12 1 1 0 1 99 2 1 1 2';
export const EXAMPLE_PART1_ANSWER = '138';
export const EXAMPLE_PART2_ANSWER = '66';

export type LicenseMode = 'metadata-sum' | 'root-value';

export interface LicenseNodeInit {
  readonly id: number;
  readonly depth: number;
  readonly startToken: number;
  readonly endToken: number;
  readonly children: readonly LicenseNode[];
  readonly metadata: readonly number[];
}

export interface LicenseTraceFrame {
  readonly stepIndex: number;
  readonly mode: LicenseMode;
  readonly visitedNodes: number;
  readonly totalNodes: number;
  readonly activeNodeId: number;
  readonly activeDepth: number;
  readonly activeMetadata: readonly number[];
  readonly activeNodeValue: number;
  readonly runningTotal: number;
  readonly activeSpan: readonly [number, number];
}

/** Immutable node in an AoC 2018 Day 8 license tree. */
export class LicenseNode {
  readonly id: number;
  readonly depth: number;
  readonly startToken: number;
  readonly endToken: number;
  readonly children: readonly LicenseNode[];
  readonly metadata: readonly number[];

  constructor(init: LicenseNodeInit) {
    this.id = init.id;
    this.depth = init.depth;
    this.startToken = init.startToken;
    this.endToken = init.endToken;
    this.children = Object.freeze([...init.children]);
    this.metadata = Object.freeze([...init.metadata]);
    Object.freeze(this);
  }

  get ownMetadataSum(): number {
    let sum = 0;
    for (const entry of this.metadata) {
      sum += entry;
    }
    return sum;
  }
}

/** Immutable parsed license tree storing root, pre-order nodes, and token count. */
export class LicenseTree {
  readonly root: LicenseNode;
  readonly nodes: readonly LicenseNode[];
  readonly tokenCount: number;

  constructor(root: LicenseNode, nodes: readonly LicenseNode[], tokenCount: number) {
    this.root = root;
    this.nodes = Object.freeze([...nodes]);
    this.tokenCount = tokenCount;
    Object.freeze(this);
  }

  get nodeCount(): number {
    return this.nodes.length;
  }

  get maxDepth(): number {
    let deepest = 0;
    for (const node of this.nodes) {
      if (node.depth > deepest) deepest = node.depth;
    }
    return deepest;
  }
}
