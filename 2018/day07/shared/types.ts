export const PART2_WORKERS = 5;
export const PART2_BASE_DURATION = 60;
export const EXAMPLE_PART2_WORKERS = 2;
export const EXAMPLE_PART2_BASE_DURATION = 0;
export const DEFAULT_MAX_TRACE_STEPS = 80;

export const EXAMPLE_SLEIGH_STEPS = [
  'Step C must be finished before step A can begin.',
  'Step C must be finished before step F can begin.',
  'Step A must be finished before step B can begin.',
  'Step A must be finished before step D can begin.',
  'Step B must be finished before step E can begin.',
  'Step D must be finished before step E can begin.',
  'Step F must be finished before step E can begin.',
].join('\n');

export const EXAMPLE_PART1_ANSWER = 'CABDFE';
export const EXAMPLE_PART2_2W0B_ANSWER = '15';

export const STEP_LETTER_RE = /^[A-Z]$/;
const EMPTY_STEPS: readonly string[] = Object.freeze([]);

export interface StepDependency {
  readonly before: string;
  readonly after: string;
}

export interface WorkerAssignment {
  readonly workerId: number;
  readonly step: string | null;
  readonly finishTime: number | null;
}

export interface AssemblyTraceFrame {
  readonly stepIndex: number;
  readonly mode: 'order' | 'parallel';
  readonly time: number;
  readonly completedOrder: string;
  readonly readySteps: readonly string[];
  readonly workers: readonly WorkerAssignment[];
  readonly totalSteps: number;
}

export function compareLetters(a: string, b: string): number {
  return a.charCodeAt(0) - b.charCodeAt(0);
}

export function assertPositiveInt(value: number, label: string): number {
  if (!Number.isInteger(value) || value < 1) {
    throw new RangeError(`${label} must be a positive integer, got ${value}`);
  }
  return value;
}

export function assertNonNegativeInt(value: number, label: string): number {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(`${label} must be a non-negative integer, got ${value}`);
  }
  return value;
}

/** Creates a validated, frozen dependency edge between two distinct uppercase step letters. */
export function createStepDependency(before: string, after: string): StepDependency {
  if (!STEP_LETTER_RE.test(before) || !STEP_LETTER_RE.test(after)) {
    throw new RangeError(`Step identifiers must be uppercase A-Z, got "${before}" -> "${after}"`);
  }
  if (before === after) {
    throw new RangeError(`Self-loop dependency on step ${before} is not allowed`);
  }
  return Object.freeze({ before, after });
}

function buildGraphData(rawEdges: readonly StepDependency[]): {
  readonly steps: readonly string[];
  readonly edges: readonly StepDependency[];
  readonly adjacency: ReadonlyMap<string, readonly string[]>;
} {
  const seen = new Set<string>();
  const stepSet = new Set<string>();
  const edges: StepDependency[] = [];
  const adjMutable = new Map<string, string[]>();
  for (const raw of rawEdges) {
    const dep = createStepDependency(raw.before, raw.after);
    const key = `${dep.before}>${dep.after}`;
    if (seen.has(key)) continue;
    seen.add(key);
    edges.push(dep);
    stepSet.add(dep.before);
    stepSet.add(dep.after);
    const list = adjMutable.get(dep.before) ?? [];
    list.push(dep.after);
    adjMutable.set(dep.before, list);
  }
  const steps = Object.freeze(Array.from(stepSet).sort(compareLetters));
  const adjacency = new Map<string, readonly string[]>();
  for (const [step, targets] of adjMutable) {
    adjacency.set(step, Object.freeze(targets.sort(compareLetters)));
  }
  return { steps, edges: Object.freeze(edges), adjacency };
}

/** Immutable directed graph of unique sleigh assembly steps and deduplicated dependencies. */
export class AssemblyGraph {
  readonly steps: readonly string[];
  readonly edges: readonly StepDependency[];
  private readonly adjacency: ReadonlyMap<string, readonly string[]>;

  constructor(edges: readonly StepDependency[]) {
    if (edges.length === 0) {
      throw new RangeError('Assembly graph requires at least one dependency');
    }
    const built = buildGraphData(edges);
    this.steps = built.steps;
    this.edges = built.edges;
    this.adjacency = built.adjacency;
    Object.freeze(this);
  }

  get stepCount(): number {
    return this.steps.length;
  }

  get edgeCount(): number {
    return this.edges.length;
  }

  successorsOf(step: string): readonly string[] {
    return this.adjacency.get(step) ?? EMPTY_STEPS;
  }

  inDegrees(): Map<string, number> {
    const counts = new Map<string, number>();
    for (const step of this.steps) {
      counts.set(step, 0);
    }
    for (const edge of this.edges) {
      counts.set(edge.after, counts.get(edge.after)! + 1);
    }
    return counts;
  }
}
