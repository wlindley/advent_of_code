import { describe, expect, it } from 'vitest';
import { parseTubeDiagram } from './parser';
import { LETTERS_POLICY, STEP_COUNT_POLICY, TubesSolver, walkTubes } from './tubes';

const OFFICIAL_EXAMPLE = [
  '     |          ',
  '     |  +--+    ',
  '     A  |  C    ',
  ' F---|----E|--+ ',
  '     |  |  |  D ',
  '     +B-+  +--+ ',
].join('\n');

describe('walkTubes and TubesSolver', () => {
  it('solves the official example for both LETTERS_POLICY and STEP_COUNT_POLICY', () => {
    const part1 = new TubesSolver(LETTERS_POLICY);
    const part2 = new TubesSolver(STEP_COUNT_POLICY);
    const diagram = part1.parse(OFFICIAL_EXAMPLE);

    expect(part1.mode).toBe('letters');
    expect(part2.mode).toBe('steps');
    expect(part1.solve(diagram)).toBe('ABCDEF');
    expect(part2.solve(diagram)).toBe(38);
  });

  it('handles down->left, left->up, and dead-end + corners', () => {
    const raw = ['+  |', '|  |', '+--+'].join('\n');
    const result = walkTubes(parseTubeDiagram(raw));
    expect(result.letters).toBe('');
    expect(result.totalSteps).toBe(8);
  });

  it('handles left->down turns and stops at grid boundaries', () => {
    const raw = ['  |', '+-+', '|  '].join('\n');
    const result = walkTubes(parseTubeDiagram(raw));
    expect(result.totalSteps).toBe(5);
    expect(result.path[result.path.length - 1]).toEqual({ row: 2, col: 0 });
  });

  it('throws on ambiguous + corners and infinite cycles', () => {
    const ambiguous = [' | ', '-+-'].join('\n');
    expect(() => walkTubes(parseTubeDiagram(ambiguous))).toThrow(/ambiguous corner/i);

    const cycle = ['  |  ', '  +-+', '  | |', '  +-+'].join('\n');
    expect(() => walkTubes(parseTubeDiagram(cycle))).toThrow(/cycle/i);
  });

  it('produces bounded trace frames for both policies including maxSteps: 1 and validation', () => {
    const part1 = new TubesSolver(LETTERS_POLICY);
    const part2 = new TubesSolver(STEP_COUNT_POLICY);
    const diagram = part1.parse(OFFICIAL_EXAMPLE);

    const defaultFrames = part1.trace(diagram);
    expect(defaultFrames).toHaveLength(38);
    expect(defaultFrames[0]!.direction).toBe('down');
    expect(defaultFrames[0]!.lettersSoFar).toBe('');
    expect(defaultFrames[0]!.summary).toContain('none');
    expect(defaultFrames[37]!.lettersSoFar).toBe('ABCDEF');
    expect(defaultFrames[37]!.summary).toContain('ABCDEF');

    const sampled = part2.trace(diagram, { maxSteps: 8 });
    expect(sampled).toHaveLength(8);
    expect(sampled[0]!.step).toBe(1);
    expect(sampled[0]!.summary).toContain('none');
    expect(sampled[7]!.step).toBe(38);
    expect(sampled[7]!.summary).toContain('ABCDEF');

    const single = part2.trace(diagram, { maxSteps: 1 });
    expect(single).toHaveLength(1);
    expect(single[0]!.step).toBe(38);

    expect(() => part1.trace(diagram, { maxSteps: 0 })).toThrow(RangeError);
  });
});
