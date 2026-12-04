import { tokenizeMolecule } from './parser';
import type { PlantSpec, ReplacementRule } from './types';

export interface UnitRule {
  readonly lhs: number;
  readonly rhs: number;
  readonly origRuleIndex: number;
}

export interface BinaryRule {
  readonly lhs: number;
  readonly left: number;
  readonly right: number;
  readonly cost: number;
  readonly origRuleIndex: number;
}

export interface CompiledGrammar {
  readonly startSym: number;
  readonly origSymCount: number;
  readonly symCount: number;
  readonly symNames: readonly string[];
  readonly symToId: ReadonlyMap<string, number>;
  readonly origRules: readonly ReplacementRule[];
  readonly origRhsTokens: readonly (readonly string[])[];
  readonly unitRules: readonly UnitRule[];
  readonly binaryRules: readonly BinaryRule[];
  readonly binaryByLeft: readonly (readonly number[])[];
  readonly hasLeftBinary: Uint8Array;
}

interface ParsedRule {
  readonly lhs: number;
  readonly rhsIds: readonly number[];
  readonly origRuleIndex: number;
}

interface GrammarBuilder {
  readonly symNames: string[];
  readonly symToId: Map<string, number>;
  readonly suffixMap: Map<string, number>;
  readonly unitRules: UnitRule[];
  readonly binaryRules: BinaryRule[];
}

function internSymbol(builder: GrammarBuilder, name: string): number {
  const existing = builder.symToId.get(name);
  if (existing !== undefined) return existing;
  const id = builder.symNames.length;
  builder.symNames.push(name);
  builder.symToId.set(name, id);
  return id;
}

function internSuffix(builder: GrammarBuilder, rhsIds: readonly number[], startIdx: number): number {
  if (startIdx === rhsIds.length - 1) return rhsIds[startIdx]!;
  const key = rhsIds.slice(startIdx).join(',');
  const cached = builder.suffixMap.get(key);
  if (cached !== undefined) return cached;

  const symId = builder.symNames.length;
  const name = `$${symId}`;
  builder.symNames.push(name);
  builder.symToId.set(name, symId);
  builder.suffixMap.set(key, symId);

  const right = internSuffix(builder, rhsIds, startIdx + 1);
  builder.binaryRules.push(
    Object.freeze({ lhs: symId, left: rhsIds[startIdx]!, right, cost: 0, origRuleIndex: -1 }),
  );
  return symId;
}

function addParsedRule(builder: GrammarBuilder, parsed: ParsedRule): void {
  const { lhs, rhsIds, origRuleIndex } = parsed;
  if (rhsIds.length === 1) {
    builder.unitRules.push(Object.freeze({ lhs, rhs: rhsIds[0]!, origRuleIndex }));
    return;
  }
  const right = internSuffix(builder, rhsIds, 1);
  builder.binaryRules.push(
    Object.freeze({ lhs, left: rhsIds[0]!, right, cost: 1, origRuleIndex }),
  );
}

function parseOriginalRules(
  builder: GrammarBuilder,
  rules: readonly ReplacementRule[],
): { readonly origRhsTokens: readonly (readonly string[])[]; readonly parsedRules: readonly ParsedRule[] } {
  const origRhsTokens: (readonly string[])[] = [];
  const parsedRules: ParsedRule[] = [];
  for (let i = 0; i < rules.length; i += 1) {
    const rule = rules[i]!;
    const lhsTokens = tokenizeMolecule(rule.from);
    if (lhsTokens.length !== 1) {
      throw new Error(`Grammar rule LHS must be a single token, got "${rule.from}"`);
    }
    const lhs = internSymbol(builder, lhsTokens[0]!);
    const rhsTokens = tokenizeMolecule(rule.to);
    origRhsTokens.push(rhsTokens);
    const rhsIds = rhsTokens.map((tok) => internSymbol(builder, tok));
    parsedRules.push({ lhs, rhsIds, origRuleIndex: i });
  }
  return { origRhsTokens: Object.freeze(origRhsTokens), parsedRules };
}

function buildBinaryIndex(
  symCount: number,
  binaryRules: readonly BinaryRule[],
): { readonly binaryByLeft: readonly (readonly number[])[]; readonly hasLeftBinary: Uint8Array } {
  const lists: number[][] = Array.from({ length: symCount }, () => []);
  const hasLeftBinary = new Uint8Array(symCount);
  for (let i = 0; i < binaryRules.length; i += 1) {
    const left = binaryRules[i]!.left;
    lists[left]!.push(i);
    hasLeftBinary[left] = 1;
  }
  return { binaryByLeft: Object.freeze(lists.map((list) => Object.freeze(list))), hasLeftBinary };
}

/** Compiles replacement rules into a right-binarized weighted grammar for sparse CYK. */
export function compileGrammar(spec: PlantSpec, startSymbol: string): CompiledGrammar {
  const builder: GrammarBuilder = {
    symNames: [],
    symToId: new Map(),
    suffixMap: new Map(),
    unitRules: [],
    binaryRules: [],
  };
  const startSym = internSymbol(builder, startSymbol);
  const { origRhsTokens, parsedRules } = parseOriginalRules(builder, spec.rules);
  const origSymCount = builder.symNames.length;

  for (const parsed of parsedRules) {
    addParsedRule(builder, parsed);
  }

  const symCount = builder.symNames.length;
  const { binaryByLeft, hasLeftBinary } = buildBinaryIndex(symCount, builder.binaryRules);

  return Object.freeze({
    startSym,
    origSymCount,
    symCount,
    symNames: Object.freeze(builder.symNames),
    symToId: builder.symToId,
    origRules: spec.rules,
    origRhsTokens,
    unitRules: Object.freeze(builder.unitRules),
    binaryRules: Object.freeze(builder.binaryRules),
    binaryByLeft,
    hasLeftBinary,
  });
}
