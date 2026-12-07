import type { LocationManual } from './parser';
import type { LocationInstruction, Point2D, ResolvedNode } from './types';

/** Ordered resolution result for a target location and its reachable dependency DAG. */
export interface ForwardResolution {
  readonly target: string;
  readonly targetPoint: Point2D;
  readonly order: readonly ResolvedNode[];
  readonly coordinates: ReadonlyMap<string, Point2D>;
  readonly maxDepth: number;
}

type StackFrame =
  | { readonly kind: 'enter'; readonly name: string }
  | { readonly kind: 'finish'; readonly name: string; readonly rule: LocationInstruction };

function uniqueRuleFor(manual: LocationManual, name: string): LocationInstruction {
  const rules = manual.rulesFor(name);
  if (rules.length === 0) throw new Error(`Unknown location: ${name}`);
  if (rules.length > 1) throw new Error(`Ambiguous rules for location: ${name}`);
  return rules[0]!;
}

function pushDependencies(
  rule: LocationInstruction,
  state: ReadonlyMap<string, 1 | 2>,
  stack: StackFrame[],
): void {
  for (let i = rule.dependencies.length - 1; i >= 0; i -= 1) {
    const dep = rule.dependencies[i]!;
    const depState = state.get(dep);
    if (depState === 1) throw new Error(`Dependency cycle involving location: ${dep}`);
    if (depState === undefined) stack.push({ kind: 'enter', name: dep });
  }
}

function computeNodeDepth(rule: LocationInstruction, depths: ReadonlyMap<string, number>): number {
  let maxDep = -1;
  for (const dep of rule.dependencies) {
    const depDepth = depths.get(dep)!;
    if (depDepth > maxDep) maxDep = depDepth;
  }
  return maxDep + 1;
}

function finishNode(
  name: string,
  rule: LocationInstruction,
  state: Map<string, 1 | 2>,
  resolved: Map<string, Point2D>,
  depths: Map<string, number>,
  order: ResolvedNode[],
): number {
  const point = rule.evaluateForward(resolved);
  const depth = computeNodeDepth(rule, depths);
  resolved.set(name, point);
  depths.set(name, depth);
  state.set(name, 2);
  order.push(Object.freeze({ name, point, rule, depth }));
  return depth;
}

/** Iteratively resolves `target` and its reachable dependency DAG in post-order. */
export function resolveTargetForward(manual: LocationManual, target: string): ForwardResolution {
  const state = new Map<string, 1 | 2>();
  const resolved = new Map<string, Point2D>();
  const depths = new Map<string, number>();
  const order: ResolvedNode[] = [];
  const stack: StackFrame[] = [{ kind: 'enter', name: target }];
  let maxDepth = 0;

  while (stack.length > 0) {
    const frame = stack.pop()!;
    if (frame.kind === 'enter') {
      if (state.get(frame.name) === 2) continue;
      const rule = uniqueRuleFor(manual, frame.name);
      state.set(frame.name, 1);
      stack.push({ kind: 'finish', name: frame.name, rule });
      pushDependencies(rule, state, stack);
    } else {
      const depth = finishNode(frame.name, frame.rule, state, resolved, depths, order);
      if (depth > maxDepth) maxDepth = depth;
    }
  }

  return Object.freeze({
    target, targetPoint: resolved.get(target)!, order: Object.freeze(order), coordinates: resolved, maxDepth,
  });
}
