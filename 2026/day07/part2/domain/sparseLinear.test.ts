import { describe, expect, it } from 'vitest';
import { Rational, RationalLinearSystem } from '../../../../shared/core';
import { formatPoint, parseLocationManual, type LocationManual, type Point2D } from '../../shared';
import { solveComponentLinearSystem } from './sparseLinear';

function collectComponentNodes(manual: LocationManual, target: string): string[] {
  const adj = new Map<string, Set<string>>();
  for (const rule of manual.instructions) {
    const names = [rule.target, ...rule.dependencies];
    for (const a of names) {
      if (!adj.has(a)) adj.set(a, new Set());
      for (const b of names) adj.get(a)!.add(b);
    }
  }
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
  return queue;
}

function solveDenseComponentOracle(manual: LocationManual, target: string): Point2D {
  const nodes = collectComponentNodes(manual, target);
  const indexOf = new Map<string, number>(nodes.map((n, i) => [n, i]));
  const sysX = new RationalLinearSystem(nodes.length);
  const sysY = new RationalLinearSystem(nodes.length);
  const nodeSet = new Set(nodes);

  for (const rule of manual.instructions) {
    if (!nodeSet.has(rule.target)) continue;
    const cx = Array.from({ length: nodes.length }, () => Rational.ZERO);
    const idxT = indexOf.get(rule.target)!;
    if (rule.kind === 'at') {
      const pt = rule.evaluateForward(new Map());
      cx[idxT] = Rational.ONE;
      sysX.addEquation(cx, new Rational(pt.x, 1n));
      sysY.addEquation(cx, new Rational(pt.y, 1n));
    } else if (rule.kind === 'offset') {
      const origin = rule.dependencies[0]!;
      const delta = rule.evaluateForward(new Map([[origin, { x: 0n, y: 0n }]]));
      cx[idxT] = cx[idxT]!.add(Rational.ONE);
      cx[indexOf.get(origin)!] = cx[indexOf.get(origin)!]!.sub(Rational.ONE);
      sysX.addEquation(cx, new Rational(delta.x, 1n));
      sysY.addEquation(cx, new Rational(delta.y, 1n));
    } else {
      const two = new Rational(2n, 1n);
      cx[idxT] = cx[idxT]!.add(two);
      cx[indexOf.get(rule.dependencies[0]!)!] = cx[indexOf.get(rule.dependencies[0]!)!]!.sub(Rational.ONE);
      cx[indexOf.get(rule.dependencies[1]!)!] = cx[indexOf.get(rule.dependencies[1]!)!]!.sub(Rational.ONE);
      sysX.addEquation(cx, Rational.ZERO);
      sysY.addEquation(cx, Rational.ZERO);
    }
  }
  const idx = indexOf.get(target)!;
  return { x: sysX.solve()[idx]!.num, y: sysY.solve()[idx]!.num };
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

function buildCoupledRandomManual(seed: number): { raw: string; expectedX: Point2D } {
  const rand = makePrng(seed);
  const count = 6 + Math.floor(rand() * 10);
  const bigBase = seed % 4 === 0 ? 1n << 64n : 0n;
  const names = Array.from({ length: count }, (_, i) => (i === 0 ? 'X' : `V${alphaName(i)}`));
  const pts = names.map(() => ({
    x: bigBase + BigInt(Math.floor(rand() * 2000) - 1000) * 2n,
    y: -bigBase + BigInt(Math.floor(rand() * 2000) - 1000) * 2n,
  }));

  const lines: string[] = [];
  for (let i = 0; i < count; i += 1) {
    if (i === count - 1) {
      lines.push(`${names[i]} is at ${pts[i]!.x},${pts[i]!.y}`);
    } else if (rand() < 0.45) {
      const targetIdx = i + 1 + Math.floor(rand() * (count - i - 1));
      const dx = pts[targetIdx]!.x - pts[i]!.x;
      const dy = pts[targetIdx]!.y - pts[i]!.y;
      lines.push(`${names[targetIdx]} is ${dx >= 0n ? `+${dx}` : dx},${dy >= 0n ? `+${dy}` : dy} from ${names[i]}`);
    } else {
      const other = i + 1 + Math.floor(rand() * (count - 1 - i));
      const mx = pts[i]!.x + pts[other]!.x;
      const my = pts[i]!.y + pts[other]!.y;
      const midName = `M${alphaName(i)}`;
      const extraDx = (mx / 2n) - pts[count - 1]!.x;
      const extraDy = (my / 2n) - pts[count - 1]!.y;
      if (mx % 2n === 0n && my % 2n === 0n) {
        lines.push(`${midName} is between ${names[i]} and ${names[other]}`);
        lines.push(`${midName} is ${extraDx >= 0n ? `+${extraDx}` : extraDx},${extraDy >= 0n ? `+${extraDy}` : extraDy} from ${names[count - 1]}`);
      } else {
        const dx = pts[i]!.x - pts[count - 1]!.x;
        const dy = pts[i]!.y - pts[count - 1]!.y;
        lines.push(`${names[i]} is ${dx >= 0n ? `+${dx}` : dx},${dy >= 0n ? `+${dy}` : dy} from ${names[count - 1]}`);
      }
    }
  }
  lines.push('NOISE is at 1,1', 'NOISE is at 2,2', 'CYC is +1,+1 from CYC');
  return { raw: lines.join('\n'), expectedX: pts[0]! };
}

describe('2026 day07 part2 sparse Rational linear solver', () => {
  it('solves reverse offsets, reverse midpoints, duplicate LHS, self-references, and coupled systems', () => {
    const revOffset = parseLocationManual('A is at 10,20\nA is +3,-4 from X');
    expect(formatPoint(solveComponentLinearSystem(revOffset, 'X').targetPoint)).toBe('7,24');

    const revMid = parseLocationManual('M is at 5,5\nA is at 2,8\nM is between A and X');
    expect(formatPoint(solveComponentLinearSystem(revMid, 'X').targetPoint)).toBe('8,2');

    const cancelGadget = parseLocationManual([
      'M is at 0,0',
      'P is at 2,2',
      'Q is at 6,10',
      'X is between XB and XC',
      'M is between XB and XC',
      'XB is between P and Q',
    ].join('\n'));
    expect(formatPoint(solveComponentLinearSystem(cancelGadget, 'X').targetPoint)).toBe('0,0');

    const coupled = parseLocationManual([
      'P is at 10,10',
      'Q is at 24,22',
      'R is at 20,14',
      'P is between A and X',
      'Q is between B and X',
      'R is between A and B',
      'D is between B and X',
      'F is between F and D',
      'P is at 10,10',
      'P is +0,+0 from P',
      'FRAC is between P and ONE',
      'ONE is at 11,10',
      'FREEB is between X and FREEA',
      'NOISE is at 1,1',
      'NOISE is at 2,2',
    ].join('\n'));
    const sol = solveComponentLinearSystem(coupled, 'X');
    expect(Object.isFrozen(sol)).toBe(true);
    expect(formatPoint(sol.targetPoint)).toBe('14,18');
    expect(sol.integerPoints.has('FRAC')).toBe(false);
    expect(sol.integerPoints.has('FREEA')).toBe(false);
    expect(sol.integerPoints.get('D')).toEqual({ x: 24n, y: 22n });
  });

  it('matches dense RationalLinearSystem across 30 seeded coupled systems', () => {
    for (let seed = 1; seed <= 30; seed += 1) {
      const { raw, expectedX } = buildCoupledRandomManual(seed);
      const manual = parseLocationManual(raw);
      const sparse = solveComponentLinearSystem(manual, 'X').targetPoint;
      const dense = solveDenseComponentOracle(manual, 'X');
      expect(sparse).toEqual(dense);
      expect(sparse).toEqual(expectedX);
    }
  });

  it('rejects unknown, underdetermined, inconsistent, and non-integer targets', () => {
    expect(() => solveComponentLinearSystem(parseLocationManual('A is at 1,1'), 'X')).toThrow(/Unknown location: X/);
    expect(() => solveComponentLinearSystem(parseLocationManual('G is +0,-0 from X'), 'X')).toThrow(/Underdetermined/);
    expect(() => solveComponentLinearSystem(parseLocationManual('X is at 1,1\nX is at 2,1'), 'X')).toThrow(/Inconsistent/);
    expect(() => solveComponentLinearSystem(parseLocationManual('X is at 1,1\nX is at 1,2'), 'X')).toThrow(/Inconsistent/);
    expect(() => solveComponentLinearSystem(parseLocationManual('X is +1,+0 from A\nX is +2,+0 from A'), 'X')).toThrow(/Inconsistent/);
    expect(() => solveComponentLinearSystem(parseLocationManual('A is at 0,0\nB is at 1,0\nX is between A and B'), 'X')).toThrow(/Non-integer/);
    expect(() => solveComponentLinearSystem(parseLocationManual('A is at 0,0\nB is at 0,1\nX is between A and B'), 'X')).toThrow(/Non-integer/);
  });
});
