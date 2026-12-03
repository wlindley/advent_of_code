import { describe, expect, it } from 'vitest';
import {
  createAppendedDiscPolicy,
  EXTRA_11_SLOT_DISC_POLICY,
  KineticSculptureSolver,
  STANDARD_SCULPTURE_POLICY,
} from './sculpture';

const EXAMPLE_INPUT = [
  'Disc #1 has 5 positions; at time=0, it is at position 4.',
  'Disc #2 has 2 positions; at time=0, it is at position 1.',
].join('\n');

describe('SculpturePolicy', () => {
  it('STANDARD_SCULPTURE_POLICY preserves discs unchanged as frozen array', () => {
    const solver = new KineticSculptureSolver(STANDARD_SCULPTURE_POLICY);
    expect(solver.mode).toBe('standard');
    const discs = solver.parse(EXAMPLE_INPUT);
    const applied = STANDARD_SCULPTURE_POLICY.apply(discs);
    expect(Object.isFrozen(applied)).toBe(true);
    expect(applied).toEqual(discs);
  });

  it('EXTRA_11_SLOT_DISC_POLICY appends Disc #(N+1) with 11 positions at 0', () => {
    const solver = new KineticSculptureSolver(EXTRA_11_SLOT_DISC_POLICY);
    expect(solver.mode).toBe('extra-disc');
    const discs = solver.parse(EXAMPLE_INPUT);
    const applied = EXTRA_11_SLOT_DISC_POLICY.apply(discs);
    expect(Object.isFrozen(applied)).toBe(true);
    expect(applied).toHaveLength(3);
    expect(applied[2]).toEqual({ id: 3, positions: 11, startPosition: 0 });
    expect(Object.isFrozen(applied[2])).toBe(true);
  });

  it('validates custom appended disc position parameters', () => {
    expect(() => createAppendedDiscPolicy(0, 0)).toThrow(/positions/i);
    expect(() => createAppendedDiscPolicy(1.5, 0)).toThrow(/positions/i);
    expect(() => createAppendedDiscPolicy(5, -1)).toThrow(/startPosition/i);
    expect(() => createAppendedDiscPolicy(5, 5)).toThrow(/startPosition/i);
    expect(() => createAppendedDiscPolicy(5, 2.5)).toThrow(/startPosition/i);
  });
});

describe('KineticSculptureSolver', () => {
  it('solves the official 2-disc example as 5n', () => {
    const solver = new KineticSculptureSolver(STANDARD_SCULPTURE_POLICY);
    const discs = solver.parse(EXAMPLE_INPUT);
    expect(solver.solve(discs)).toBe(5n);
  });

  it('solves non-coprime compatible congruences using generalized CRT', () => {
    const solver = new KineticSculptureSolver(STANDARD_SCULPTURE_POLICY);
    const discs = solver.parse([
      'Disc #1 has 4 positions; at time=0, it is at position 3.',
      'Disc #2 has 6 positions; at time=0, it is at position 4.',
    ].join('\n'));
    // Disc 1: t ≡ 0 (mod 4); Disc 2: t ≡ 0 (mod 6) -> t = 0n
    expect(solver.solve(discs)).toBe(0n);
  });

  it('throws when no button-press time aligns all discs', () => {
    const solver = new KineticSculptureSolver(STANDARD_SCULPTURE_POLICY);
    const incompatible = solver.parse([
      'Disc #1 has 2 positions; at time=0, it is at position 0.',
      'Disc #2 has 2 positions; at time=0, it is at position 0.',
    ].join('\n'));
    expect(() => solver.solve(incompatible)).toThrow('No button-press time aligns all discs');
  });

  it('rejects empty disc arrays passed directly to solve', () => {
    const solver = new KineticSculptureSolver(STANDARD_SCULPTURE_POLICY);
    expect(() => solver.solve([])).toThrow(/at least one disc/i);
  });

  it('produces complete drop-simulation trace frames and supports maxSteps sampling', () => {
    const solver = new KineticSculptureSolver(STANDARD_SCULPTURE_POLICY);
    const discs = solver.parse(EXAMPLE_INPUT);

    const full = solver.trace(discs);
    expect(Object.isFrozen(full)).toBe(true);
    expect(full).toHaveLength(3);
    expect(full[0]).toMatchObject({
      step: 0,
      totalFrames: 3,
      capsuleDepth: 0,
      totalDiscs: 2,
      pressTime: 5n,
      period: 10n,
      currentTime: 5n,
    });
    expect(full[0]!.discs[0]).toEqual({
      discId: 1,
      positions: 5,
      startPosition: 4,
      currentPosition: 4,
      remainder: 0n,
      capsuleAtDisc: false,
      aligned: false,
    });
    expect(full[1]!.discs[0]).toMatchObject({
      discId: 1,
      currentPosition: 0,
      capsuleAtDisc: true,
      aligned: true,
    });
    expect(full[2]!.discs[1]).toMatchObject({
      discId: 2,
      currentPosition: 0,
      capsuleAtDisc: true,
      aligned: true,
    });

    const defaultOpt = solver.trace(discs, {});
    expect(defaultOpt).toHaveLength(3);

    const sampled = solver.trace(discs, { maxSteps: 2 });
    expect(sampled).toHaveLength(2);
    expect(sampled[0]!.capsuleDepth).toBe(0);
    expect(sampled[1]!.capsuleDepth).toBe(2);
  });
});
