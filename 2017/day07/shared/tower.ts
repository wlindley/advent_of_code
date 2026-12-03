import { countFrequencies, sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseTowerSpecs } from './parser';
import { DEFAULT_MAX_TRACE_STEPS, type BalanceFix, type DiscChildSummary, type ProgramSpec, type TowerMode, type TowerTraceFrame } from './types';

interface TowerIndex {
  readonly rootName: string; readonly byName: ReadonlyMap<string, ProgramSpec>;
  readonly parentOf: ReadonlyMap<string, string>; readonly depths: ReadonlyMap<string, number>;
  readonly subtreeWeights: ReadonlyMap<string, number>;
}

function computeSubtreeMetrics(rootName: string, byName: ReadonlyMap<string, ProgramSpec>) {
  const depths = new Map<string, number>([[rootName, 0]]);
  const subtreeWeights = new Map<string, number>();
  const order = [rootName];
  for (let i = 0; i < order.length; i += 1) {
    const name = order[i]!;
    for (const child of byName.get(name)!.children) { depths.set(child, depths.get(name)! + 1); order.push(child); }
  }
  for (let i = order.length - 1; i >= 0; i -= 1) {
    const spec = byName.get(order[i]!)!;
    subtreeWeights.set(spec.name, spec.children.reduce((acc, c) => acc + subtreeWeights.get(c)!, spec.weight));
  }
  return { depths, subtreeWeights };
}

/** Validates tower topology as a single rooted tree and precomputes depths and subtree weights. */
export function buildTowerIndex(specs: readonly ProgramSpec[]): TowerIndex {
  if (specs.length === 0) throw new Error('Tower must contain at least one program');
  const byName = new Map<string, ProgramSpec>(specs.map((spec) => [spec.name, spec]));
  const parentOf = new Map<string, string>();
  for (const spec of specs) for (const child of spec.children) {
    if (!byName.has(child)) throw new Error(`Unknown child program: ${child}`);
    if (parentOf.has(child)) throw new Error(`Program has multiple parents: ${child}`);
    parentOf.set(child, spec.name);
  }
  const roots = specs.filter((spec) => !parentOf.has(spec.name)).map((spec) => spec.name);
  if (roots.length !== 1) {
    throw new Error(roots.length === 0 ? 'Tower has no root (cycle detected)' : `Tower has multiple roots: ${roots.join(', ')}`);
  }
  const rootName = roots[0]!;
  const { depths, subtreeWeights } = computeSubtreeMetrics(rootName, byName);
  if (subtreeWeights.size !== specs.length) throw new Error('Disconnected cycle detected in tower');
  return Object.freeze({ rootName, byName, parentOf, depths, subtreeWeights });
}

/** Returns the name of the unique bottom (root) program supporting the tower. */
export const findBottomProgram = (specs: readonly ProgramSpec[]): string => buildTowerIndex(specs).rootName;

const hasUnbalancedChildren = (name: string, byName: ReadonlyMap<string, ProgramSpec>, subtreeWeights: ReadonlyMap<string, number>): boolean =>
  new Set(byName.get(name)!.children.map((child) => subtreeWeights.get(child)!)).size > 1;

function pickOutlierChild(
  current: string, children: readonly string[], byName: ReadonlyMap<string, ProgramSpec>,
  subtreeWeights: ReadonlyMap<string, number>, freqs: ReadonlyMap<number, number>,
): { readonly next: string; readonly target: number } {
  if (freqs.size > 2) throw new Error(`More than one unbalanced child weight group at ${current}`);
  if (children.length === 2) {
    const [c0, c1] = [children[0]!, children[1]!];
    if (hasUnbalancedChildren(c0, byName, subtreeWeights)) return { next: c0, target: subtreeWeights.get(c1)! };
    if (hasUnbalancedChildren(c1, byName, subtreeWeights)) return { next: c1, target: subtreeWeights.get(c0)! };
    throw new Error(`Ambiguous 2-child imbalance at ${current}`);
  }
  const entries = [...freqs.entries()];
  const unique = entries.filter(([, count]) => count === 1);
  if (unique.length !== 1) throw new Error(`No unique outlier child at ${current}`);
  const outlierWeight = unique[0]![0];
  const expectedWeight = entries.find(([weight]) => weight !== outlierWeight)![0];
  return { next: children.find((c) => subtreeWeights.get(c)! === outlierWeight)!, target: expectedWeight };
}

function resolveBalanceFix(index: TowerIndex): BalanceFix {
  let current = index.rootName;
  let targetSubtreeWeight: number | null = null;
  const pathFromRoot = [current];
  while (true) {
    const spec = index.byName.get(current)!;
    const freqs = countFrequencies(spec.children.map((c) => index.subtreeWeights.get(c)!));
    if (freqs.size <= 1) {
      if (targetSubtreeWeight === null) throw new Error('Tower is already balanced');
      const delta = targetSubtreeWeight - index.subtreeWeights.get(current)!;
      return Object.freeze({
        rootName: index.rootName, culpritName: current, currentWeight: spec.weight,
        correctedWeight: spec.weight + delta, delta, pathFromRoot: Object.freeze(pathFromRoot),
      });
    }
    const step = pickOutlierChild(current, spec.children, index.byName, index.subtreeWeights, freqs);
    current = step.next;
    targetSubtreeWeight = step.target;
    pathFromRoot.push(current);
  }
}

/** Finds the single program whose weight must change to balance the entire tower. */
export const findBalanceFix = (specs: readonly ProgramSpec[]): BalanceFix => resolveBalanceFix(buildTowerIndex(specs));

function makeFrame(
  step: number, totalSteps: number, mode: TowerMode, index: TowerIndex,
  focusName: string, outlierName: string | null, pathSoFar: readonly string[], answerPreview: string, summary: string,
): TowerTraceFrame {
  const spec = index.byName.get(focusName)!;
  const children: readonly DiscChildSummary[] = Object.freeze(spec.children.map((name) => Object.freeze({
    name, ownWeight: index.byName.get(name)!.weight, subtreeWeight: index.subtreeWeights.get(name)!, isOutlier: name === outlierName,
  })));
  return Object.freeze({
    step, totalSteps, mode, focusName, focusWeight: spec.weight,
    focusSubtreeWeight: index.subtreeWeights.get(focusName)!, depth: index.depths.get(focusName)!,
    children, pathSoFar: Object.freeze(pathSoFar), answerPreview, summary,
  });
}

function sampleWalk(
  mode: TowerMode, index: TowerIndex, walk: readonly string[], maxSteps: number,
  describe: (focusName: string, idx: number) => { readonly outlier: string | null; readonly answer: string; readonly summary: string },
): readonly TowerTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  return Object.freeze(sampleTraceIndices(walk.length, limit).map((idx, step) => {
    const focusName = walk[idx]!;
    const { outlier, answer, summary } = describe(focusName, idx);
    return makeFrame(step, walk.length, mode, index, focusName, outlier, walk.slice(0, idx + 1), answer, summary);
  }));
}

function buildBottomTrace(specs: readonly ProgramSpec[], maxSteps: number): readonly TowerTraceFrame[] {
  const index = buildTowerIndex(specs);
  const deepest = specs.reduce((best, spec) => (index.depths.get(spec.name)! > index.depths.get(best)! ? spec.name : best), specs[0]!.name);
  const walk: string[] = [];
  for (let cur: string | undefined = deepest; cur !== undefined; cur = index.parentOf.get(cur)) walk.push(cur);
  return sampleWalk('bottom-program', index, walk, maxSteps, (focusName) => {
    const parent = index.parentOf.get(focusName);
    const summary = parent === undefined ? `Root "${focusName}" has no parent (total weight ${index.subtreeWeights.get(focusName)!}).` : `Program "${focusName}" is supported by "${parent}" — ascending.`;
    return { outlier: null, answer: parent === undefined ? index.rootName : 'ascending...', summary };
  });
}

function buildBalanceTrace(specs: readonly ProgramSpec[], maxSteps: number): readonly TowerTraceFrame[] {
  const index = buildTowerIndex(specs);
  const fix = resolveBalanceFix(index);
  const signedDelta = fix.delta >= 0 ? `+${fix.delta}` : String(fix.delta);
  return sampleWalk('balanced-weight', index, fix.pathFromRoot, maxSteps, (focusName, idx) => {
    const nextName = idx + 1 < fix.pathFromRoot.length ? fix.pathFromRoot[idx + 1]! : null;
    const summary = nextName === null ? `Culprit "${fix.culpritName}" weighs ${fix.currentWeight}; adjust by ${signedDelta} to ${fix.correctedWeight}.` : `Disc "${focusName}" (total ${index.subtreeWeights.get(focusName)!}): descending into outlier "${nextName}".`;
    return { outlier: nextName, answer: nextName === null ? String(fix.correctedWeight) : 'tracing...', summary };
  });
}

export interface TowerPolicy {
  readonly mode: TowerMode; readonly label: string;
  solve(specs: readonly ProgramSpec[]): string;
  trace(specs: readonly ProgramSpec[], maxSteps: number): readonly TowerTraceFrame[];
}

export const BOTTOM_PROGRAM_POLICY: TowerPolicy = Object.freeze({ mode: 'bottom-program', label: 'Bottom Program', solve: findBottomProgram, trace: buildBottomTrace });
export const BALANCED_WEIGHT_POLICY: TowerPolicy = Object.freeze({
  mode: 'balanced-weight', label: 'Balanced Weight', solve: (specs: readonly ProgramSpec[]) => String(findBalanceFix(specs).correctedWeight), trace: buildBalanceTrace,
});

/** Policy-parameterized solver for AoC 2017 Day 7 ("Recursive Circus"). */
export class RecursiveCircusSolver implements PuzzleSolver<readonly ProgramSpec[], string, TowerTraceFrame> {
  private readonly policy: TowerPolicy;
  constructor(policy: TowerPolicy) { this.policy = policy; Object.freeze(this); }
  get mode(): TowerMode { return this.policy.mode; }
  get policyLabel(): string { return this.policy.label; }
  parse(raw: string): readonly ProgramSpec[] { return parseTowerSpecs(raw); }
  solve(specs: readonly ProgramSpec[]): string { return this.policy.solve(specs); }
  trace(specs: readonly ProgramSpec[], options?: TraceOptions): readonly TowerTraceFrame[] {
    return this.policy.trace(specs, options?.maxSteps === undefined ? DEFAULT_MAX_TRACE_STEPS : options.maxSteps);
  }
}
