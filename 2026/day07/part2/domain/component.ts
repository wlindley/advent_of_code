import { Rational } from '../../../../shared/core';
import {
  createPoint,
  type InstructionKind,
  type LocationInstruction,
  type LocationManual,
  type Point2D,
} from '../../shared';

/** Mutable sparse linear equation row over Rational coordinates (`x` and `y` share LHS). */
export interface SparseRow {
  readonly cols: Map<number, Rational>;
  rx: Rational;
  ry: Rational;
}

export const NEG_ONE = new Rational(-1n, 1n);
const TWO = new Rational(2n, 1n);
const EMPTY_MAP: ReadonlyMap<string, Point2D> = new Map();
const ZERO_POINT: Point2D = createPoint(0n, 0n);

function linkRuleNames(adj: Map<string, Set<string>>, rule: LocationInstruction): void {
  const names = [rule.target, ...rule.dependencies];
  for (const a of names) {
    let set = adj.get(a);
    if (set === undefined) {
      set = new Set<string>();
      adj.set(a, set);
    }
    for (const b of names) set.add(b);
  }
}

/** Extracts every instruction in the undirected connected component containing `target`. */
export function extractConnectedComponent(
  manual: LocationManual,
  target: string,
): readonly LocationInstruction[] {
  const adj = new Map<string, Set<string>>();
  for (const rule of manual.instructions) linkRuleNames(adj, rule);
  if (!adj.has(target)) throw new Error(`Unknown location: ${target}`);
  const seen = new Set<string>([target]);
  const queue = [target];
  for (let i = 0; i < queue.length; i += 1) {
    for (const next of adj.get(queue[i]!)!) {
      if (!seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return manual.instructions.filter((rule) => seen.has(rule.target));
}

function ensureVarId(varIdx: Map<string, number>, varNames: string[], name: string): number {
  const existing = varIdx.get(name);
  if (existing !== undefined) return existing;
  const id = varNames.length;
  varIdx.set(name, id);
  varNames.push(name);
  return id;
}

/** Accumulates a Rational coefficient into a sparse map, pruning exact zeros. */
export function addCoeff(cols: Map<number, Rational>, col: number, delta: Rational): void {
  const prev = cols.get(col);
  const next = prev === undefined ? delta : prev.add(delta);
  if (next.isZero) cols.delete(col);
  else cols.set(col, next);
}

const ROW_ENCODERS: Record<
  InstructionKind,
  (rule: LocationInstruction, varIdx: Map<string, number>, varNames: string[]) => SparseRow
> = {
  at: (rule, varIdx, varNames) => {
    const cols = new Map<number, Rational>();
    const pt = rule.evaluateForward(EMPTY_MAP);
    addCoeff(cols, ensureVarId(varIdx, varNames, rule.target), Rational.ONE);
    return { cols, rx: new Rational(pt.x, 1n), ry: new Rational(pt.y, 1n) };
  },
  offset: (rule, varIdx, varNames) => {
    const cols = new Map<number, Rational>();
    const origin = rule.dependencies[0]!;
    const d = rule.evaluateForward(new Map([[origin, ZERO_POINT]]));
    addCoeff(cols, ensureVarId(varIdx, varNames, rule.target), Rational.ONE);
    addCoeff(cols, ensureVarId(varIdx, varNames, origin), NEG_ONE);
    return { cols, rx: new Rational(d.x, 1n), ry: new Rational(d.y, 1n) };
  },
  between: (rule, varIdx, varNames) => {
    const cols = new Map<number, Rational>();
    addCoeff(cols, ensureVarId(varIdx, varNames, rule.target), TWO);
    addCoeff(cols, ensureVarId(varIdx, varNames, rule.dependencies[0]!), NEG_ONE);
    addCoeff(cols, ensureVarId(varIdx, varNames, rule.dependencies[1]!), NEG_ONE);
    return { cols, rx: Rational.ZERO, ry: Rational.ZERO };
  },
};

/** Encodes component instructions into sparse rows ordered from fewest nonzeros upward. */
export function encodeComponentRows(
  instructions: readonly LocationInstruction[],
  varIdx: Map<string, number>,
  varNames: string[],
): SparseRow[] {
  const rows = instructions.map((r) => ROW_ENCODERS[r.kind](r, varIdx, varNames));
  rows.sort((a, b) => a.cols.size - b.cols.size);
  return rows;
}
