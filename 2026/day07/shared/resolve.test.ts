import { describe, expect, it } from 'vitest';
import { Rational, RationalLinearSystem } from '../../../shared/core';
import { parseLocationManual, type LocationManual } from './parser';
import { resolveTargetForward } from './resolve';
import { formatPoint, type Point2D } from './types';

const EXAMPLE_INPUT = [
  'A is at 10606,13707',
  'B is +17,-161 from A',
  'C is -91,+60 from D',
  'E is at 10379,13888',
  'G is +0,-0 from H',
  'SHOVEL is between F and C',
  'F is at 9960,13817',
  'D is between E and B',
].join('\n');

function collectSubgraph(manual: LocationManual, target: string): string[] {
  const seen = new Set<string>();
  const stack = [target];
  while (stack.length > 0) {
    const name = stack.pop()!;
    if (seen.has(name)) continue;
    seen.add(name);
    const rules = manual.rulesFor(name);
    if (rules.length !== 1) throw new Error(`Oracle requires unique rule for ${name}`);
    for (const dep of rules[0]!.dependencies) stack.push(dep);
  }
  return Array.from(seen);
}

function solveSubgraphWithLinearOracle(manual: LocationManual, target: string): Point2D {
  const nodes = collectSubgraph(manual, target);
  const indexOf = new Map<string, number>(nodes.map((n, i) => [n, i]));
  const sysX = new RationalLinearSystem(nodes.length);
  const sysY = new RationalLinearSystem(nodes.length);

  for (const name of nodes) {
    const rule = manual.rulesFor(name)[0]!;
    const coeffs = Array.from({ length: nodes.length }, () => Rational.ZERO);
    coeffs[indexOf.get(name)!] = Rational.ONE;
    if (rule.kind === 'at') {
      const pt = rule.evaluateForward(new Map());
      sysX.addEquation(coeffs, new Rational(pt.x, 1n));
      sysY.addEquation(coeffs, new Rational(pt.y, 1n));
    } else if (rule.kind === 'offset') {
      const origin = rule.dependencies[0]!;
      const delta = rule.evaluateForward(new Map([[origin, { x: 0n, y: 0n }]]));
      coeffs[indexOf.get(origin)!] = new Rational(-1n, 1n);
      sysX.addEquation(coeffs, new Rational(delta.x, 1n));
      sysY.addEquation(coeffs, new Rational(delta.y, 1n));
    } else {
      const half = new Rational(-1n, 2n);
      coeffs[indexOf.get(rule.dependencies[0]!)!] = half;
      coeffs[indexOf.get(rule.dependencies[1]!)!] = half;
      sysX.addEquation(coeffs, Rational.ZERO);
      sysY.addEquation(coeffs, Rational.ZERO);
    }
  }
  const solX = sysX.solve();
  const solY = sysY.solve();
  const idx = indexOf.get(target)!;
  return { x: solX[idx]!.num, y: solY[idx]!.num };
}

function makePrng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function alphaName(index: number): string {
  let n = index;
  let out = '';
  do {
    out = String.fromCharCode(65 + (n % 26)) + out;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return out;
}

function buildRandomManual(seed: number): string {
  const rand = makePrng(seed);
  const count = 8 + Math.floor(rand() * 14);
  const coords: Array<{ x: bigint; y: bigint }> = [];
  const names: string[] = [];
  const lines: string[] = [];
  const bigBase = seed % 5 === 0 ? 1n << 65n : 0n;

  for (let i = 0; i < count; i += 1) {
    const name = i === count - 1 ? 'SHOVEL' : `NODE${alphaName(i)}`;
    names.push(name);
    if (i < 2 || rand() < 0.25) {
      const x = bigBase + BigInt(Math.floor(rand() * 2000) - 1000) * 2n;
      const y = -bigBase + BigInt(Math.floor(rand() * 2000) - 1000) * 2n;
      coords.push({ x, y });
      lines.push(`${name} is at ${x},${y}`);
    } else if (rand() < 0.55) {
      const refIdx = Math.floor(rand() * i);
      const dx = BigInt(Math.floor(rand() * 500) - 250) * 2n;
      const dy = BigInt(Math.floor(rand() * 500) - 250) * 2n;
      coords.push({ x: coords[refIdx]!.x + dx, y: coords[refIdx]!.y + dy });
      lines.push(`${name} is ${dx >= 0n ? `+${dx}` : dx},${dy >= 0n ? `+${dy}` : dy} from ${names[refIdx]}`);
    } else {
      const a = Math.floor(rand() * i);
      const b = Math.floor(rand() * i);
      const refA = names[a]!;
      const refB = names[b]!;
      const ax = coords[a]!.x;
      const ay = coords[a]!.y;
      const bx = coords[b]!.x;
      const by = coords[b]!.y;
      const evenX = (ax + bx) % 2n === 0n ? bx : bx + 1n;
      const evenY = (ay + by) % 2n === 0n ? by : by + 1n;
      const fixedB = `${refB}FIX${alphaName(i)}`;
      const adjX = evenX - bx;
      const adjY = evenY - by;
      lines.push(`${fixedB} is ${adjX >= 0n ? `+${adjX}` : adjX},${adjY >= 0n ? `+${adjY}` : adjY} from ${refB}`);
      coords.push({ x: (ax + evenX) / 2n, y: (ay + evenY) / 2n });
      lines.push(`${name} is between ${refA} and ${fixedB}`);
    }
  }
  lines.push('NOISE is +1,+1 from MISSING', 'DUP is at 1,1', 'DUP is at 2,2', 'CYCA is +1,+1 from CYCB', 'CYCB is +1,+1 from CYCA');
  return lines.join('\n');
}

describe('2026 day07 shared forward resolver', () => {
  it('resolves SHOVEL in the official example to 10185,13797 across 7 nodes', () => {
    const manual = parseLocationManual(EXAMPLE_INPUT);
    const res = resolveTargetForward(manual, 'SHOVEL');
    expect(Object.isFrozen(res)).toBe(true);
    expect(formatPoint(res.targetPoint)).toBe('10185,13797');
    expect(res.order.map((n) => n.name)).toHaveLength(7);
    expect(res.maxDepth).toBe(4);
    expect(formatPoint(solveSubgraphWithLinearOracle(manual, 'SHOVEL'))).toBe('10185,13797');
  });

  it('handles diamond DAGs, descending-depth midpoints, and single-node manuals', () => {
    const diamond = parseLocationManual([
      'BASE is at 10,20',
      'STEP is +4,-8 from BASE',
      'JOIN is between BASE and STEP',
      'EARLY is between STEP and BASE',
      'TOP is between STEP and JOIN',
    ].join('\n'));
    const res = resolveTargetForward(diamond, 'TOP');
    expect(formatPoint(res.targetPoint)).toBe('13,14');
    expect(res.maxDepth).toBe(3);

    const earlyRes = resolveTargetForward(diamond, 'EARLY');
    expect(formatPoint(earlyRes.targetPoint)).toBe('12,16');
    expect(earlyRes.maxDepth).toBe(2);

    const single = parseLocationManual('SHOVEL is at -7,42');
    const singleRes = resolveTargetForward(single, 'SHOVEL');
    expect(formatPoint(singleRes.targetPoint)).toBe('-7,42');
    expect(singleRes.maxDepth).toBe(0);
  });

  it('matches the exact RationalLinearSystem oracle across 40 seeded PRNG DAGs', () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const manual = parseLocationManual(buildRandomManual(seed));
      const actual = resolveTargetForward(manual, 'SHOVEL').targetPoint;
      const oracle = solveSubgraphWithLinearOracle(manual, 'SHOVEL');
      expect(actual).toEqual(oracle);
    }
  });

  it('handles deep chains iteratively without stack overflow and rejects cycles/ambiguity/missing', () => {
    const deepLines = [`${alphaName(0)} is at 0,0`];
    for (let i = 1; i <= 400; i += 1) deepLines.push(`${alphaName(i)} is +1,+2 from ${alphaName(i - 1)}`);
    const deepRes = resolveTargetForward(parseLocationManual(deepLines.join('\n')), alphaName(400));
    expect(deepRes.targetPoint).toEqual({ x: 400n, y: 800n });

    expect(() => resolveTargetForward(parseLocationManual('A is at 1,1'), 'MISSING')).toThrow(/Unknown location: MISSING/);
    expect(() => resolveTargetForward(parseLocationManual('A is at 1,1\nA is at 2,2'), 'A')).toThrow(/Ambiguous rules/);
    expect(() => resolveTargetForward(parseLocationManual('A is +1,+1 from A'), 'A')).toThrow(/cycle/i);
    expect(() => resolveTargetForward(parseLocationManual('A is +1,+1 from B\nB is +1,+1 from A'), 'A')).toThrow(/cycle/i);
  });
});
