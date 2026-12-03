import { describe, expect, it } from 'vitest';
import {
  analyzeStream,
  GARBAGE_CHARS_POLICY,
  GROUP_SCORE_POLICY,
  StreamProcessingSolver,
  traceStream,
} from './stream';
import { DEFAULT_MAX_TRACE_STEPS, STREAM_WINDOW_CHARS } from './types';

describe('analyzeStream', () => {
  it.each([
    ['{}', 1, 1],
    ['{{{}}}', 6, 3],
    ['{{},{}}', 5, 3],
    ['{{{},{},{{}}}}', 16, 6],
    ['{<a>,<a>,<a>,<a>}', 1, 1],
    ['{{<ab>},{<ab>},{<ab>},{<ab>}}', 9, 5],
    ['{{<!!>},{<!!>},{<!!>},{<!!>}}', 9, 5],
    ['{{<a!>},{<a!>},{<a!>},{<ab>}}', 3, 2],
  ])('scores Part 1 example %s as %i (%i groups)', (stream, expectedScore, expectedGroups) => {
    const analysis = analyzeStream(stream);
    expect(analysis.totalScore).toBe(expectedScore);
    expect(analysis.groupCount).toBe(expectedGroups);
  });

  it.each([
    ['<>', 0],
    ['<random characters>', 17],
    ['<<<<>', 3],
    ['<{!>}>', 2],
    ['<!!>', 0],
    ['<!!!>>', 0],
    ['<{o"i!a,<{i<a>', 10],
  ])('counts Part 2 garbage in %s as %i', (stream, expectedGarbage) => {
    expect(analyzeStream(stream).garbageCount).toBe(expectedGarbage);
  });

  it('tracks maxDepth and canceledCount accurately', () => {
    const analysis = analyzeStream('{{{<a!b!!>}}}');
    expect(analysis.maxDepth).toBe(3);
    expect(analysis.canceledCount).toBe(2);
    expect(analysis.garbageCount).toBe(1);
  });

  it('rejects empty, unexpected outside characters, unmatched braces, unterminated garbage, and unclosed groups', () => {
    expect(() => analyzeStream('')).toThrow(/empty/i);
    expect(() => analyzeStream('{a}')).toThrow(/Unexpected character/i);
    expect(() => analyzeStream('{}}')).toThrow(/closing brace/i);
    expect(() => analyzeStream('{<abc')).toThrow(/Unterminated garbage/i);
    expect(() => analyzeStream('{{}')).toThrow(/Unclosed group/i);
  });
});

describe('traceStream & StreamProcessingSolver', () => {
  it('traces initial and final frames within window bounds for short streams', () => {
    const stream = '{{<a!>},{<ab>}}';
    const frames = traceStream(stream, GROUP_SCORE_POLICY, 6);
    expect(frames).toHaveLength(6);
    expect(frames[0]!.cursor).toBe(0);
    expect(frames[0]!.windowTokens).toHaveLength(stream.length);
    const last = frames[frames.length - 1]!;
    expect(last.cursor).toBe(stream.length);
    expect(last.totalScore).toBe(3);
    expect(last.garbageCount).toBe(7);
    expect(last.canceledCount).toBe(1);
    expect(last.windowTokens.some((t) => t.kind === 'escape')).toBe(true);
    expect(last.windowTokens.some((t) => t.kind === 'canceled')).toBe(true);
  });

  it('supports maxSteps = 1 and clamps sliding windows on streams longer than STREAM_WINDOW_CHARS', () => {
    const longStream = `{<${'x'.repeat(STREAM_WINDOW_CHARS + 20)}>}`;
    const single = traceStream(longStream, GARBAGE_CHARS_POLICY, 1);
    expect(single).toHaveLength(1);
    expect(single[0]!.cursor).toBe(longStream.length);
    expect(single[0]!.garbageCount).toBe(STREAM_WINDOW_CHARS + 20);
    expect(single[0]!.windowTokens).toHaveLength(STREAM_WINDOW_CHARS);

    const many = traceStream(longStream, GARBAGE_CHARS_POLICY, DEFAULT_MAX_TRACE_STEPS);
    expect(many.length).toBe(DEFAULT_MAX_TRACE_STEPS);
    expect(many[0]!.windowTokens[0]!.index).toBe(0);
    const mid = many[Math.floor(many.length / 2)]!;
    expect(mid.windowTokens).toHaveLength(STREAM_WINDOW_CHARS);
  });

  it('rejects invalid maxSteps', () => {
    expect(() => traceStream('{}', GROUP_SCORE_POLICY, 0)).toThrow(RangeError);
  });

  it('exposes solver metadata, parse, solve, and default trace options for both policies', () => {
    const scoreSolver = new StreamProcessingSolver(GROUP_SCORE_POLICY);
    const garbageSolver = new StreamProcessingSolver(GARBAGE_CHARS_POLICY);
    expect(scoreSolver.mode).toBe('group-score');
    expect(scoreSolver.policyLabel).toBe('Group Score');
    expect(garbageSolver.mode).toBe('garbage-chars');
    expect(garbageSolver.policyLabel).toBe('Garbage Chars');

    const parsed = scoreSolver.parse('  {{<ab!c>}}  ');
    expect(scoreSolver.solve(parsed)).toBe(3);
    expect(garbageSolver.solve(parsed)).toBe(2);
    expect(scoreSolver.trace(parsed)).toHaveLength(parsed.length + 1);
    expect(garbageSolver.trace(parsed, { maxSteps: 4 })).toHaveLength(4);
  });
});
