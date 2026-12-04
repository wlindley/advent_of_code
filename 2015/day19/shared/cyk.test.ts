import { describe, expect, it } from 'vitest';
import { compileGrammar } from './grammar';
import { parsePlantSpec, tokenizeMolecule } from './parser';
import {
  SYNTHESIS_STRATEGY,
  solveMinimumSynthesis,
  synthesizeMolecule,
  traceSynthesis,
} from './cyk';
import type { SynthesisStep } from './types';

function assertForwardReplayMatches(
  steps: readonly SynthesisStep[],
  startSymbol: string,
  targetMolecule: string,
): void {
  expect(steps.length).toBeGreaterThanOrEqual(1);
  expect(steps[0]!.rule).toBeNull();
  expect(steps[0]!.tokens).toEqual([startSymbol]);

  let current = [startSymbol];
  for (let i = 1; i < steps.length; i += 1) {
    const step = steps[i]!;
    expect(step.stepIndex).toBe(i);
    expect(step.derivationStep).toBe(i);
    expect(step.totalSteps).toBe(steps.length - 1);
    expect(step.rule).not.toBeNull();
    const rule = step.rule!;
    expect(current[step.tokenOffset]).toBe(rule.from);
    const replacement = tokenizeMolecule(rule.to);
    expect(step.insertedLength).toBe(replacement.length);
    current = [
      ...current.slice(0, step.tokenOffset),
      ...replacement,
      ...current.slice(step.tokenOffset + 1),
    ];
    expect(step.tokens).toEqual(current);
  }
  expect(current.join('')).toBe(targetMolecule);
}

describe('2015 Day 19 grammar & Sparse Weighted CYK synthesis', () => {
  const baseRules = 'e => H\ne => O\nH => HO\nH => OH\nO => HH';

  it('solves AoC Part 2 examples HOH -> 3 and HOHOHO -> 6 with exact forward replay', () => {
    const hoh = parsePlantSpec(`${baseRules}\n\nHOH`);
    const hohRes = synthesizeMolecule(hoh, 'e');
    expect(hohRes.minSteps).toBe(3);
    assertForwardReplayMatches(hohRes.steps, 'e', 'HOH');

    const hohoho = parsePlantSpec(`${baseRules}\n\nHOHOHO`);
    const hohohoRes = synthesizeMolecule(hohoho, 'e');
    expect(hohohoRes.minSteps).toBe(6);
    assertForwardReplayMatches(hohohoRes.steps, 'e', 'HOHOHO');
  });

  it('returns 0 steps when target molecule equals the start symbol', () => {
    const spec = parsePlantSpec('e => H\n\ne');
    const res = synthesizeMolecule(spec, 'e');
    expect(res.minSteps).toBe(0);
    expect(res.steps).toHaveLength(1);
    assertForwardReplayMatches(res.steps, 'e', 'e');
  });

  it('handles unit-rule cycles and unit-rule cost improvements', () => {
    const spec = parsePlantSpec(
      ['e => A', 'e => B', 'A => B', 'B => A', 'B => H'].join('\n') + '\n\nH',
    );
    const res = synthesizeMolecule(spec, 'e');
    expect(res.minSteps).toBe(2);
    assertForwardReplayMatches(res.steps, 'e', 'H');
  });

  it('picks optimal cost across competing binary splits and rejects worse candidates', () => {
    const spec = parsePlantSpec(
      [
        'e => LR',
        'e => PQ',
        'e => WQ',
        'L => X',
        'X => Y',
        'Y => x',
        'R => yz',
        'P => xy',
        'W => U',
        'U => V',
        'V => xy',
        'Q => z',
      ].join('\n') + '\n\nxyz',
    );
    const res = synthesizeMolecule(spec, 'e');
    expect(res.minSteps).toBe(3);
    assertForwardReplayMatches(res.steps, 'e', 'xyz');
  });

  it('handles 2-, 4-, 6-, and 8-token Rn/Ar/Y rules with shared suffixes and matches closed-form count', () => {
    const spec = parsePlantSpec(
      [
        'e => AB',
        'A => BC',
        'B => ARnCAr',
        'C => ARnBYCAr',
        'A => BRnAYBYCAr',
        'D => CRnAYBYCAr',
      ].join('\n') + '\n\nARnARnBYCArArRnBCYBYCArB',
    );
    const res = synthesizeMolecule(spec, 'e');
    const toks = tokenizeMolecule(spec.molecule);
    const rn = toks.filter((t) => t === 'Rn').length;
    const ar = toks.filter((t) => t === 'Ar').length;
    const y = toks.filter((t) => t === 'Y').length;
    expect(res.minSteps).toBe(5);
    expect(res.minSteps).toBe(toks.length - rn - ar - 2 * y - 1);
    assertForwardReplayMatches(res.steps, 'e', spec.molecule);
  });

  it('throws on multi-token LHS rules and unreachable molecules', () => {
    const multiLhs = parsePlantSpec('HO => HH\n\nHHH');
    expect(() => compileGrammar(multiLhs, 'e')).toThrow(/single token/i);

    const unknownTok = parsePlantSpec('e => H\n\nZ');
    expect(() => solveMinimumSynthesis(unknownTok, 'e')).toThrow(/cannot be synthesized/i);

    const noParse = parsePlantSpec('e => H\nH => HO\n\nOH');
    expect(() => solveMinimumSynthesis(noParse, 'e')).toThrow(/cannot be synthesized/i);
  });

  it('traces synthesis with bounded maxSteps and exposes SYNTHESIS_STRATEGY', () => {
    const hohoho = parsePlantSpec(`${baseRules}\n\nHOHOHO`);
    const sampled = traceSynthesis(hohoho, 'e', 3);
    expect(sampled).toHaveLength(3);
    expect(sampled.map((s) => s.stepIndex)).toEqual([0, 1, 2]);
    expect(sampled[0]!.derivationStep).toBe(0);
    expect(sampled[2]!.derivationStep).toBe(6);

    const full = traceSynthesis(hohoho, 'e', 20);
    expect(full).toHaveLength(7);

    expect(() => traceSynthesis(hohoho, 'e', 0)).toThrow(RangeError);
    expect(SYNTHESIS_STRATEGY.mode).toBe('part2');
    expect(SYNTHESIS_STRATEGY.solve(hohoho)).toBe('6');
    expect(SYNTHESIS_STRATEGY.trace(hohoho, 2)).toHaveLength(2);
  });
});
