import { describe, expect, it } from 'vitest';
import {
  IGNORE_RED_OBJECTS_POLICY,
  INCLUDE_ALL_OBJECTS_POLICY,
  evaluateJsonLedger,
  parseJsonDocument,
  traceJsonLedger,
} from './ledger';

describe('parseJsonDocument', () => {
  it('trims whitespace and parses valid JSON documents', () => {
    expect(parseJsonDocument('  [1, {"a": -2}] \n')).toEqual([1, { a: -2 }]);
  });

  it('rejects empty or malformed JSON with SyntaxError', () => {
    expect(() => parseJsonDocument('   \n\t  ')).toThrow(SyntaxError);
    expect(() => parseJsonDocument('{bad json')).toThrow(SyntaxError);
  });
});

describe('evaluateJsonLedger', () => {
  it('sums all numbers for AoC Part 1 examples under INCLUDE_ALL_OBJECTS_POLICY', () => {
    const cases: readonly [string, number][] = [
      ['[1,2,3]', 6],
      ['{"a":2,"b":4}', 6],
      ['[[[3]]]', 3],
      ['{"a":{"b":4},"c":-1}', 3],
      ['{"a":[-1,1]}', 0],
      ['[-1,{"a":1}]', 0],
      ['[]', 0],
      ['{}', 0],
    ];
    for (const [raw, expected] of cases) {
      const summary = evaluateJsonLedger(parseJsonDocument(raw), INCLUDE_ALL_OBJECTS_POLICY);
      expect(summary.totalSum).toBe(expected);
      expect(Object.isFrozen(summary)).toBe(true);
    }
  });

  it('prunes objects with property value "red" under IGNORE_RED_OBJECTS_POLICY', () => {
    const cases: readonly [string, number, number][] = [
      ['[1,2,3]', 6, 0],
      ['[1,{"c":"red","b":2},3]', 4, 1],
      ['{"d":"red","e":[1,2,3,4],"f":5}', 0, 1],
      ['[1,"red",5]', 6, 0],
      ['{"red":7}', 7, 0],
    ];
    for (const [raw, expectedSum, expectedPruned] of cases) {
      const summary = evaluateJsonLedger(parseJsonDocument(raw), IGNORE_RED_OBJECTS_POLICY);
      expect(summary.totalSum).toBe(expectedSum);
      expect(summary.objectsPruned).toBe(expectedPruned);
    }
  });

  it('ignores booleans and nulls and tracks maxDepth', () => {
    const summary = evaluateJsonLedger(
      parseJsonDocument('[true, false, null, {"x": [5]}]'),
      INCLUDE_ALL_OBJECTS_POLICY,
    );
    expect(summary).toEqual({
      totalSum: 5,
      numbersCounted: 1,
      objectsPruned: 0,
      maxDepth: 3,
    });
  });
});

describe('traceJsonLedger', () => {
  it('emits one synthetic summary step for empty documents', () => {
    const steps = traceJsonLedger(parseJsonDocument('[]'), INCLUDE_ALL_OBJECTS_POLICY, 20);
    expect(steps).toEqual([
      {
        stepIndex: 0,
        eventIndex: 0,
        totalEvents: 1,
        kind: 'number',
        path: '$',
        depth: 0,
        value: 0,
        runningSum: 0,
        numbersCounted: 0,
        objectsPruned: 0,
      },
    ]);
  });

  it('records number and pruned-object events in left-to-right document order', () => {
    const doc = parseJsonDocument('[1, {"c": "red", "b": 2}, {"x": 2, "a-b": 4, "s": "ok", "n": null}, 3]');
    const steps = traceJsonLedger(doc, IGNORE_RED_OBJECTS_POLICY, 20);
    expect(steps.map((s) => [s.kind, s.path, s.value, s.runningSum, s.objectsPruned])).toEqual([
      ['number', '$[0]', 1, 1, 0],
      ['pruned-object', '$[1]', 0, 1, 1],
      ['number', '$[2].x', 2, 3, 1],
      ['number', '$[2]["a-b"]', 4, 7, 1],
      ['number', '$[3]', 3, 10, 1],
    ]);
  });

  it('handles deeply nested documents iteratively without stack overflow', () => {
    let raw = '42';
    for (let i = 0; i < 4000; i += 1) raw = `[${raw}]`;
    const summary = evaluateJsonLedger(parseJsonDocument(raw), INCLUDE_ALL_OBJECTS_POLICY);
    expect(summary).toEqual({ totalSum: 42, numbersCounted: 1, objectsPruned: 0, maxDepth: 4000 });
  });

  it('downsamples long traces to maxSteps and rejects invalid maxSteps', () => {
    const doc = Array.from({ length: 50 }, (_, i) => i + 1);
    const steps = traceJsonLedger(doc, INCLUDE_ALL_OBJECTS_POLICY, 10);
    expect(steps).toHaveLength(10);
    expect(steps[0]?.eventIndex).toBe(0);
    expect(steps.at(-1)?.eventIndex).toBe(49);
    expect(steps.at(-1)?.runningSum).toBe(1275);

    expect(() => traceJsonLedger(doc, INCLUDE_ALL_OBJECTS_POLICY, 0)).toThrow(RangeError);
    expect(() => traceJsonLedger(doc, INCLUDE_ALL_OBJECTS_POLICY, 1.5)).toThrow(RangeError);
  });
});
