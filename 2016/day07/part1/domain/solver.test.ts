import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const OFFICIAL_EXAMPLE = [
  'abba[mnop]qrst',
  'abcd[bddb]xyyx',
  'aaaa[qwer]tyui',
  'ioxxoj[asdfgh]zxcvbn',
].join('\n');

describe('2016 Day 7 Part 1 solver', () => {
  it('uses TLS mode and counts supported addresses in the official example', () => {
    expect(solver.mode).toBe('tls');
    const result = executeSolver(solver, OFFICIAL_EXAMPLE);
    expect(result.answer).toBe(2);
  });

  it('produces TLS trace frames with running supported counts', () => {
    const parsed = solver.parse(OFFICIAL_EXAMPLE);
    const trace = solver.trace(parsed);
    expect(trace).toHaveLength(4);
    expect(trace[0]!.evaluation.supported).toBe(true);
    expect(trace[1]!.evaluation.supported).toBe(false);
    expect(trace[3]!.supportedSoFar).toBe(2);
  });
});
