import type { CykTable } from './cykTable';
import type { BinaryRule, CompiledGrammar } from './grammar';
import type { ReplacementRule, SynthesisStep } from './types';

interface SpanNode {
  readonly start: number;
  readonly end: number;
  readonly sym: number;
}

function makeSynthesisStep(
  stepIndex: number,
  totalSteps: number,
  rule: ReplacementRule | null,
  tokenOffset: number,
  insertedLength: number,
  tokens: readonly string[],
): SynthesisStep {
  return Object.freeze({
    stepIndex,
    derivationStep: stepIndex,
    totalSteps,
    rule,
    tokenOffset,
    insertedLength,
    tokens: Object.freeze(tokens.slice()),
  });
}

function unwindBinaryChildren(
  grammar: CompiledGrammar,
  table: CykTable,
  node: SpanNode,
  split: number,
  bRule: BinaryRule,
): SpanNode[] {
  const S = grammar.symCount;
  const children: SpanNode[] = [{ start: node.start, end: split, sym: bRule.left }];
  let curStart = split;
  let curSym = bRule.right;

  while (curSym >= grammar.origSymCount) {
    const cell = table.rowBase[node.end - curStart]! + curStart;
    const idx = cell * S + curSym;
    const synRule = grammar.binaryRules[table.bpRule[idx]!]!;
    const synSplit = table.bpSplit[idx]!;
    children.push({ start: curStart, end: synSplit, sym: synRule.left });
    curStart = synSplit;
    curSym = synRule.right;
  }
  children.push({ start: curStart, end: node.end, sym: curSym });
  return children;
}

function expandBinaryNode(
  grammar: CompiledGrammar,
  table: CykTable,
  node: SpanNode,
  ruleIdx: number,
  split: number,
  cursor: number,
  tokens: string[],
  steps: SynthesisStep[],
  minSteps: number,
  stack: SpanNode[],
): void {
  const bRule = grammar.binaryRules[ruleIdx]!;
  const rhsToks = grammar.origRhsTokens[bRule.origRuleIndex]!;
  tokens.splice(cursor, 1, ...rhsToks);
  steps.push(
    makeSynthesisStep(
      steps.length,
      minSteps,
      grammar.origRules[bRule.origRuleIndex]!,
      cursor,
      rhsToks.length,
      tokens,
    ),
  );
  const children = unwindBinaryChildren(grammar, table, node, split, bRule);
  for (let c = children.length - 1; c >= 0; c -= 1) {
    stack.push(children[c]!);
  }
}

/** Reconstructs a stack-safe left-to-right forward derivation from CYK backpointers. */
export function reconstructDerivation(
  grammar: CompiledGrammar,
  table: CykTable,
  minSteps: number,
): readonly SynthesisStep[] {
  const S = grammar.symCount;
  const tokens: string[] = [grammar.symNames[grammar.startSym]!];
  const steps: SynthesisStep[] = [makeSynthesisStep(0, minSteps, null, 0, 1, tokens)];
  const stack: SpanNode[] = [{ start: 0, end: table.n, sym: grammar.startSym }];
  let cursor = 0;

  while (stack.length > 0) {
    const node = stack.pop()!;
    const idx = (table.rowBase[node.end - node.start]! + node.start) * S + node.sym;
    const ruleIdx = table.bpRule[idx]!;
    if (ruleIdx === -1) {
      cursor += 1;
      continue;
    }
    const split = table.bpSplit[idx]!;
    if (split === -1) {
      const uRule = grammar.unitRules[ruleIdx]!;
      const origRule = grammar.origRules[uRule.origRuleIndex]!;
      tokens[cursor] = grammar.origRhsTokens[uRule.origRuleIndex]![0]!;
      steps.push(makeSynthesisStep(steps.length, minSteps, origRule, cursor, 1, tokens));
      stack.push({ start: node.start, end: node.end, sym: uRule.rhs });
      continue;
    }
    expandBinaryNode(grammar, table, node, ruleIdx, split, cursor, tokens, steps, minSteps, stack);
  }

  return Object.freeze(steps);
}
