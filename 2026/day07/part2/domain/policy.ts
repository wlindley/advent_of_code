import { sampleTraceIndices } from '../../../../shared/core';
import {
  formatPoint,
  type LocationInstruction,
  type LocationManual,
  type LocationPlotData,
  type LocationPolicy,
  type LocationTraceStep,
  type PlottedEdge,
  type PlottedLocation,
} from '../../shared';
import { solveComponentLinearSystem, type ComponentLinearSolution } from './sparseLinear';

interface OrderedVertex {
  readonly name: string;
  readonly depth: number;
}

function collectRuleMetadata(instructions: readonly LocationInstruction[]): {
  ruleByName: ReadonlyMap<string, LocationInstruction>;
  anchors: ReadonlySet<string>;
} {
  const ruleByName = new Map<string, LocationInstruction>();
  const anchors = new Set<string>();
  for (const rule of instructions) {
    if (rule.kind === 'at') anchors.add(rule.target);
    if (!ruleByName.has(rule.target)) ruleByName.set(rule.target, rule);
  }
  for (const rule of instructions) {
    for (const dep of rule.dependencies) {
      if (!ruleByName.has(dep)) ruleByName.set(dep, rule);
    }
  }
  return { ruleByName, anchors };
}

function orderResolvedVertices(
  sol: ComponentLinearSolution,
  anchors: ReadonlySet<string>,
): readonly OrderedVertex[] {
  const anchorNodes: OrderedVertex[] = [];
  const deducedNodes: OrderedVertex[] = [];
  for (const name of sol.integerPoints.keys()) {
    if (name === sol.target) continue;
    if (anchors.has(name)) anchorNodes.push({ name, depth: 0 });
    else deducedNodes.push({ name, depth: 1 });
  }
  const targetDepth = anchors.has(sol.target) ? 0 : deducedNodes.length > 0 ? 2 : 1;
  return Object.freeze([...anchorNodes, ...deducedNodes, { name: sol.target, depth: targetDepth }]);
}

function buildLinearPlot(sol: ComponentLinearSolution, ordered: readonly OrderedVertex[]): LocationPlotData {
  const indexByName = new Map<string, number>();
  const nodes: PlottedLocation[] = ordered.map((v, i) => {
    indexByName.set(v.name, i);
    const pt = sol.integerPoints.get(v.name)!;
    return Object.freeze({ name: v.name, x: pt.x, y: pt.y, depth: v.depth, orderIndex: i });
  });
  const edges: PlottedEdge[] = [];
  for (const rule of sol.componentInstructions) {
    const targetIdx = indexByName.get(rule.target);
    if (targetIdx === undefined) continue;
    for (const dep of rule.dependencies) {
      const depIdx = indexByName.get(dep);
      if (depIdx !== undefined) edges.push(Object.freeze({ fromName: dep, toName: rule.target, toOrderIndex: Math.max(targetIdx, depIdx) }));
    }
  }
  return Object.freeze({ nodes: Object.freeze(nodes), edges: Object.freeze(edges), targetNames: Object.freeze([sol.target]), answer: formatPoint(sol.targetPoint) });
}

function buildLinearTrace(
  sol: ComponentLinearSolution,
  ordered: readonly OrderedVertex[],
  ruleByName: ReadonlyMap<string, LocationInstruction>,
  maxSteps: number,
): readonly LocationTraceStep[] {
  const total = ordered.length;
  const answer = formatPoint(sol.targetPoint);
  const indices = sampleTraceIndices(total, maxSteps);
  const steps = indices.map((idx, i) => {
    const item = ordered[idx]!;
    const rule = ruleByName.get(item.name)!;
    return Object.freeze({
      stepIndex: i, totalSteps: indices.length, resolvedCount: idx + 1, totalLocations: total,
      activeName: item.name, activeCoord: formatPoint(sol.integerPoints.get(item.name)!),
      ruleText: rule.describe(), kind: rule.kind, depth: item.depth, answerSoFar: idx + 1 === total ? answer : '...',
    });
  });
  return Object.freeze(steps);
}

/** Constructs a LocationPolicy solving a coupled linear target via exact sparse Rational RREF. */
export function createLinearTargetPolicy(targetName: string, metricLabel: string): LocationPolicy {
  return Object.freeze({
    metricLabel,
    targetLabel: targetName,
    evaluate: (manual: LocationManual): string =>
      formatPoint(solveComponentLinearSystem(manual, targetName).targetPoint),
    buildPlot: (manual: LocationManual): LocationPlotData => {
      const sol = solveComponentLinearSystem(manual, targetName);
      const { anchors } = collectRuleMetadata(sol.componentInstructions);
      return buildLinearPlot(sol, orderResolvedVertices(sol, anchors));
    },
    trace: (manual: LocationManual, maxSteps: number): readonly LocationTraceStep[] => {
      const sol = solveComponentLinearSystem(manual, targetName);
      const { ruleByName, anchors } = collectRuleMetadata(sol.componentInstructions);
      return buildLinearTrace(sol, orderResolvedVertices(sol, anchors), ruleByName, maxSteps);
    },
  });
}

/** Part 2 policy locating the coupled `X` coordinates. */
export const X_LOCATION_POLICY: LocationPolicy = createLinearTargetPolicy('X', 'X Coordinates');
