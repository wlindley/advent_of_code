import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import {
  CYK_INF,
  createSparseTable,
  recordCellSymbol,
  type SparseWorkTable,
} from './cykTable';
import { compileGrammar, type CompiledGrammar } from './grammar';
import { tokenizeMolecule } from './parser';
import { reconstructDerivation } from './reconstruct';
import {
  DEFAULT_MAX_TRACE_STEPS,
  DEFAULT_START_SYMBOL,
  type MedicineStrategy,
  type PlantSpec,
  type SynthesisResult,
  type SynthesisStep,
} from './types';

function applyUnitClosure(
  table: SparseWorkTable,
  grammar: CompiledGrammar,
  cell: number,
  start: number,
  end: number,
): void {
  const cellBase = cell * grammar.symCount;
  let changed = true;
  while (changed) {
    changed = false;
    for (let u = 0; u < grammar.unitRules.length; u += 1) {
      const rule = grammar.unitRules[u]!;
      const rhsCost = table.bestCost[cellBase + rule.rhs]!;
      if (rhsCost >= CYK_INF) continue;
      const outIdx = cellBase + rule.lhs;
      if (rhsCost + 1 < table.bestCost[outIdx]!) {
        const wasInf = table.bestCost[outIdx]! >= CYK_INF;
        table.bestCost[outIdx] = rhsCost + 1;
        table.bpRule[outIdx] = u;
        table.bpSplit[outIdx] = -1;
        if (wasInf) recordCellSymbol(table, grammar, cell, start, end, rule.lhs);
        changed = true;
      }
    }
  }
}

function initLeafCells(
  table: SparseWorkTable,
  grammar: CompiledGrammar,
  tokens: readonly string[],
  startSymbol: string,
): void {
  const S = grammar.symCount;
  for (let i = 0; i < tokens.length; i += 1) {
    const symId = grammar.symToId.get(tokens[i]!);
    if (symId === undefined) {
      throw new Error(`Target molecule cannot be synthesized from "${startSymbol}"`);
    }
    const cell = table.rowBase[1]! + i;
    table.bestCost[cell * S + symId] = 0;
    recordCellSymbol(table, grammar, cell, i, i + 1, symId);
    applyUnitClosure(table, grammar, cell, i, i + 1);
  }
}

function relaxSplit(
  table: SparseWorkTable,
  grammar: CompiledGrammar,
  i: number,
  k: number,
  j: number,
  outCell: number,
): void {
  const S = grammar.symCount;
  const leftCell = table.rowBase[k - i]! + i;
  const rightCell = table.rowBase[j - k]! + k;
  const leftBase = leftCell * S;
  const rightBase = rightCell * S;
  const outBase = outCell * S;

  for (const leftSym of table.cellLeftSyms[leftCell]!) {
    const leftCost = table.bestCost[leftBase + leftSym]!;
    for (const rIdx of grammar.binaryByLeft[leftSym]!) {
      const rule = grammar.binaryRules[rIdx]!;
      const rightCost = table.bestCost[rightBase + rule.right]!;
      if (rightCost >= CYK_INF) continue;
      const cand = leftCost + rightCost + rule.cost;
      const outIdx = outBase + rule.lhs;
      if (cand < table.bestCost[outIdx]!) {
        const wasInf = table.bestCost[outIdx]! >= CYK_INF;
        table.bestCost[outIdx] = cand;
        table.bpRule[outIdx] = rIdx;
        table.bpSplit[outIdx] = k;
        if (wasInf) recordCellSymbol(table, grammar, outCell, i, j, rule.lhs);
      }
    }
  }
}

function fillSpanCell(table: SparseWorkTable, grammar: CompiledGrammar, i: number, len: number): void {
  const j = i + len;
  const outCell = table.rowBase[len]! + i;
  for (const k of table.leftEndsFrom[i]!) {
    const rightCell = table.rowBase[j - k]! + k;
    if (table.cellHasAny[rightCell] === 0) continue;
    relaxSplit(table, grammar, i, k, j, outCell);
  }
  applyUnitClosure(table, grammar, outCell, i, j);
}

function runCykDp(
  spec: PlantSpec,
  startSymbol: string,
): { readonly grammar: CompiledGrammar; readonly table: SparseWorkTable; readonly minSteps: number } {
  const grammar = compileGrammar(spec, startSymbol);
  const tokens = tokenizeMolecule(spec.molecule);
  const n = tokens.length;
  const table = createSparseTable(n, grammar.symCount);
  initLeafCells(table, grammar, tokens, startSymbol);

  for (let len = 2; len <= n; len += 1) {
    for (let i = 0; i <= n - len; i += 1) {
      fillSpanCell(table, grammar, i, len);
    }
  }

  const rootCell = table.rowBase[n]!;
  const minSteps = table.bestCost[rootCell * grammar.symCount + grammar.startSym]!;
  if (minSteps >= CYK_INF) {
    throw new Error(`Target molecule cannot be synthesized from "${startSymbol}"`);
  }
  return { grammar, table, minSteps };
}

/** Computes minimum replacement steps to synthesize the target molecule from `startSymbol`. */
export function solveMinimumSynthesis(spec: PlantSpec, startSymbol: string): number {
  return runCykDp(spec, startSymbol).minSteps;
}

/** Synthesizes the target molecule in minimum steps and reconstructs the forward derivation. */
export function synthesizeMolecule(spec: PlantSpec, startSymbol: string): SynthesisResult {
  const { grammar, table, minSteps } = runCykDp(spec, startSymbol);
  const steps = reconstructDerivation(grammar, table, minSteps);
  return Object.freeze({ minSteps, steps });
}

/** Builds a bounded trace of minimum-step synthesis frames from `startSymbol` to target. */
export function traceSynthesis(
  spec: PlantSpec,
  startSymbol: string,
  maxSteps: number,
): readonly SynthesisStep[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const { steps } = synthesizeMolecule(spec, startSymbol);
  if (steps.length <= limit) return steps;
  const indices = sampleTraceIndices(steps.length, limit);
  return Object.freeze(indices.map((idx, stepIndex) => Object.freeze({ ...steps[idx]!, stepIndex })));
}

/** Part 2 strategy: minimum-step grammar synthesis via sparse weighted CYK. */
export const SYNTHESIS_STRATEGY: MedicineStrategy<SynthesisStep> = Object.freeze({
  mode: 'part2',
  label: 'Synthesis (Minimum CYK Derivation)',
  solve(spec: PlantSpec): string {
    return String(solveMinimumSynthesis(spec, DEFAULT_START_SYMBOL));
  },
  trace(spec: PlantSpec, maxSteps: number): readonly SynthesisStep[] {
    return traceSynthesis(spec, DEFAULT_START_SYMBOL, maxSteps);
  },
});
