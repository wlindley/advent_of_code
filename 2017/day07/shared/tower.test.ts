import { describe, expect, it } from 'vitest';
import { parseTowerSpecs } from './parser';
import {
  BALANCED_WEIGHT_POLICY,
  BOTTOM_PROGRAM_POLICY,
  findBalanceFix,
  findBottomProgram,
  RecursiveCircusSolver,
} from './tower';
import type { ProgramSpec } from './types';

const EXAMPLE_INPUT = [
  'pbga (66)',
  'xhth (57)',
  'ebii (61)',
  'havc (66)',
  'ktlj (57)',
  'fwft (72) -> ktlj, cntj, xhth',
  'qoyq (66)',
  'padx (45) -> pbga, havc, qoyq',
  'tknk (41) -> ugml, padx, fwft',
  'jptl (61)',
  'ugml (68) -> gyxo, ebii, jptl',
  'gyxo (61)',
  'cntj (57)',
].join('\n');

const TWO_CHILD_LEFT_UNBALANCED = [
  'root (10) -> left, right',
  'left (10) -> la, lb, lc',
  'right (40)',
  'la (10)',
  'lb (10)',
  'lc (15)',
].join('\n');

const TWO_CHILD_RIGHT_UNBALANCED = [
  'root (10) -> left, right',
  'left (40)',
  'right (10) -> ra, rb, rc',
  'ra (10)',
  'rb (10)',
  'rc (5)',
].join('\n');

describe('tower analysis', () => {
  it('solves the official example for Part 1 and Part 2', () => {
    const specs = parseTowerSpecs(EXAMPLE_INPUT);
    expect(findBottomProgram(specs)).toBe('tknk');

    const fix = findBalanceFix(specs);
    expect(fix).toEqual({
      rootName: 'tknk',
      culpritName: 'ugml',
      currentWeight: 68,
      correctedWeight: 60,
      delta: -8,
      pathFromRoot: ['tknk', 'ugml'],
    });
    expect(Object.isFrozen(fix)).toBe(true);
    expect(Object.isFrozen(fix.pathFromRoot)).toBe(true);
  });

  it('handles 2-child descent on both left and right branches with positive and negative deltas', () => {
    const leftFix = findBalanceFix(parseTowerSpecs(TWO_CHILD_LEFT_UNBALANCED));
    expect(leftFix.culpritName).toBe('lc');
    expect(leftFix.delta).toBe(-5);
    expect(leftFix.correctedWeight).toBe(10);
    expect(leftFix.pathFromRoot).toEqual(['root', 'left', 'lc']);

    const rightFix = findBalanceFix(parseTowerSpecs(TWO_CHILD_RIGHT_UNBALANCED));
    expect(rightFix.culpritName).toBe('rc');
    expect(rightFix.delta).toBe(5);
    expect(rightFix.correctedWeight).toBe(10);
    expect(rightFix.pathFromRoot).toEqual(['root', 'right', 'rc']);
  });

  it('throws on invalid tower topologies and ambiguous imbalances', () => {
    expect(() => findBottomProgram([])).toThrow(/at least one program/i);
    expect(() => findBottomProgram(parseTowerSpecs('a (10) -> missing'))).toThrow(/unknown child/i);
    expect(() => findBottomProgram(parseTowerSpecs('a (10) -> c\nb (10) -> c\nc (5)'))).toThrow(/multiple parents/i);
    expect(() => findBottomProgram(parseTowerSpecs('a (10) -> b\nb (10) -> a'))).toThrow(/no root/i);
    expect(() => findBottomProgram(parseTowerSpecs('a (10)\nb (10)'))).toThrow(/multiple roots/i);
    expect(() => findBottomProgram(parseTowerSpecs('root (10)\na (5) -> b\nb (5) -> a'))).toThrow(/disconnected cycle/i);

    const balancedTwo: readonly ProgramSpec[] = parseTowerSpecs('root (10) -> a, b\na (5)\nb (5)');
    expect(() => findBalanceFix(balancedTwo)).toThrow(/already balanced/i);
    expect(() => findBalanceFix(parseTowerSpecs('root (10)'))).toThrow(/already balanced/i);
    expect(() => findBalanceFix(parseTowerSpecs('root (10) -> a, b\na (5)\nb (8)'))).toThrow(/ambiguous 2-child/i);
    expect(() => findBalanceFix(parseTowerSpecs('root (10) -> a, b, c\na (1)\nb (2)\nc (3)'))).toThrow(/more than one unbalanced/i);
    expect(() => findBalanceFix(parseTowerSpecs('root (10) -> a, b, c, d\na (1)\nb (1)\nc (2)\nd (2)'))).toThrow(/no unique outlier/i);
  });

  it('traces bottom-up and top-down policies with sampling and solver interface', () => {
    const p1 = new RecursiveCircusSolver(BOTTOM_PROGRAM_POLICY);
    const p2 = new RecursiveCircusSolver(BALANCED_WEIGHT_POLICY);
    expect(p1.mode).toBe('bottom-program');
    expect(p1.policyLabel).toBe('Bottom Program');
    expect(p2.mode).toBe('balanced-weight');
    expect(p2.policyLabel).toBe('Balanced Weight');

    const exampleSpecs = p1.parse(EXAMPLE_INPUT);
    expect(p1.solve(exampleSpecs)).toBe('tknk');
    expect(p2.solve(exampleSpecs)).toBe('60');

    const fullBottom = p1.trace(exampleSpecs);
    expect(fullBottom).toHaveLength(3);
    expect(fullBottom[0]!.depth).toBe(2);
    expect(fullBottom[2]!.focusName).toBe('tknk');
    expect(fullBottom[2]!.answerPreview).toBe('tknk');

    const sampledBottom = p1.trace(exampleSpecs, { maxSteps: 1 });
    expect(sampledBottom).toHaveLength(1);
    expect(sampledBottom[0]!.focusName).toBe('tknk');

    const positiveSpecs = p2.parse(TWO_CHILD_RIGHT_UNBALANCED);
    const positiveTrace = p2.trace(positiveSpecs, { maxSteps: 3 });
    expect(positiveTrace).toHaveLength(3);
    expect(positiveTrace[0]!.children.find((c) => c.name === 'right')?.isOutlier).toBe(true);
    expect(positiveTrace[2]!.focusName).toBe('rc');
    expect(positiveTrace[2]!.answerPreview).toBe('10');
    expect(positiveTrace[2]!.summary).toContain('+5');

    const negativeTrace = p2.trace(exampleSpecs);
    expect(negativeTrace[1]!.summary).toContain('-8');
    expect(p1.trace(p1.parse('root (10) -> leaf\nleaf (5)'))[0]!.focusName).toBe('leaf');
    expect(() => p1.trace(exampleSpecs, { maxSteps: 0 })).toThrow(RangeError);
  });
});
