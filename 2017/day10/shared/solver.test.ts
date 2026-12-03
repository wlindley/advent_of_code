import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import {
  DENSE_HASH_POLICY,
  KnotHashSolver,
  SINGLE_ROUND_POLICY,
} from './index';

describe('2017 Day 10 shared KnotHashSolver', () => {
  it('solves single-round product on the 256-mark ring and exposes policy metadata', () => {
    const solver = new KnotHashSolver(SINGLE_ROUND_POLICY);
    expect(solver.mode).toBe('single-round-product');
    expect(solver.policyLabel).toBe('Single Round Product');
    expect(executeSolver(solver, '3,4,1,5').answer).toBe('2');

    const fullTrace = solver.trace(solver.parse('3,4,1,5'));
    expect(fullTrace).toHaveLength(5);
    expect(fullTrace[0]!.activeLength).toBe(3);
    expect(fullTrace[4]!.activeLength).toBeNull();
    expect(fullTrace[4]!.answerPreview).toBe('2');

    const sampledTrace = solver.trace(solver.parse('3,4,1,5'), { maxSteps: 3 });
    expect(sampledTrace).toHaveLength(3);
    expect(sampledTrace[2]!.answerPreview).toBe('2');
  });

  it('solves dense Knot Hash and traces sampled 64-round snapshots', () => {
    const solver = new KnotHashSolver(DENSE_HASH_POLICY);
    expect(solver.mode).toBe('dense-knot-hash');
    expect(solver.policyLabel).toBe('Dense Knot Hash');
    expect(executeSolver(solver, 'AoC 2017\n').answer).toBe('33efeb34ea91902bb2f59c9920caa6cd');

    const frames = solver.trace(solver.parse('1,2,3'), { maxSteps: 5 });
    expect(frames).toHaveLength(5);
    expect(frames[0]!.round).toBe(0);
    expect(frames[4]!.round).toBe(64);
    expect(frames[4]!.denseHex).toBe('3efbe78a8d82f29979031a4aa0b16a9d');
    expect(frames[4]!.answerPreview).toBe('3efbe78a8d82f29979031a4aa0b16a9d');

    const defaultFrames = solver.trace(solver.parse(''));
    expect(defaultFrames).toHaveLength(48);
    expect(defaultFrames[47]!.denseHex).toBe('a2582a3a0e66e6e86e3812dcb672a272');
  });
});
