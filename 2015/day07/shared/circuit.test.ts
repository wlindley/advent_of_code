import { describe, expect, it } from 'vitest';
import { LogicCircuit } from './circuit';
import { AssignGate, resolveAtom, validateUint16 } from './gates';
import { CircuitSolver, DirectCircuitPolicy, FeedbackOverridePolicy } from './policies';

const EXAMPLE_8_WIRES = [
  '123 -> x',
  '456 -> y',
  'x AND y -> d',
  'x OR y -> e',
  'x LSHIFT 2 -> f',
  'y RSHIFT 2 -> g',
  'NOT x -> h',
  'NOT y -> i',
].join('\n');

describe('LogicCircuit & policies', () => {
  it('evaluates the 8-wire example circuit in topological order', () => {
    const circuit = LogicCircuit.parse(EXAMPLE_8_WIRES);
    expect(circuit.gateCount).toBe(8);
    expect(circuit.gates).toHaveLength(8);
    const evalI = circuit.evaluate('i');
    expect(Object.fromEntries(evalI.signals)).toEqual({
      x: 123,
      y: 456,
      d: 72,
      e: 507,
      f: 492,
      g: 114,
      h: 65412,
      i: 65079,
    });
    expect(evalI.targetWire).toBe('i');
    expect(evalI.targetValue).toBe(65079);
    expect(evalI.topoOrder).toHaveLength(8);
  });

  it('yields 0 for LSHIFT and RSHIFT by 16 or more', () => {
    const circuit = LogicCircuit.parse('65535 -> x\nx LSHIFT 16 -> a\nx RSHIFT 20 -> b');
    expect(circuit.evaluate('a').targetValue).toBe(0);
    expect(circuit.evaluate('b').targetValue).toBe(0);
  });

  it('validates wires, cycles, duplicate gates, uint16 bounds, and missing signals', () => {
    expect(() => LogicCircuit.parse('missing -> a')).toThrow(/undefined wire dependency/i);
    expect(() => LogicCircuit.parse('a -> b\nb -> a')).toThrow(/cycle/i);
    expect(() => new LogicCircuit([
      new AssignGate({ kind: 'literal', value: 1 }, 'a'),
      new AssignGate({ kind: 'literal', value: 2 }, 'a'),
    ])).toThrow(/duplicate output wire/i);

    const circuit = LogicCircuit.parse('1 -> a');
    expect(() => circuit.gateFor('z')).toThrow(/unknown wire/i);
    expect(() => circuit.evaluate('z')).toThrow(/unknown wire/i);
    expect(() => resolveAtom({ kind: 'wire', name: 'z' }, new Map())).toThrow(/missing signal/i);
    expect(() => validateUint16(-1, 'test')).toThrow(/uint16/i);
    expect(() => validateUint16(1.5, 'test')).toThrow(/uint16/i);
  });

  it('withOverride returns a new immutable LogicCircuit without mutating the original', () => {
    const base = LogicCircuit.parse('10 -> b\nb LSHIFT 1 -> a');
    const overridden = base.withOverride('b', 42);

    expect(base.evaluate('a').targetValue).toBe(20);
    expect(overridden.evaluate('a').targetValue).toBe(84);
    expect(overridden.gateFor('b').expression).toBe('42 -> b');
    expect(() => base.withOverride('missing', 1)).toThrow(/unknown wire/i);
    expect(() => base.withOverride('b', 70000)).toThrow(/uint16/i);
  });

  it('runs and traces DirectCircuitPolicy and FeedbackOverridePolicy with bounded sampling', () => {
    const raw = '10 -> b\nb OR 5 -> c\nc LSHIFT 1 -> a';
    const circuit = LogicCircuit.parse(raw);

    const direct = new DirectCircuitPolicy();
    expect(direct.run(circuit, 'a').targetValue).toBe(30);
    const directTrace = direct.trace(circuit, 'a', 2);
    expect(directTrace.mode).toBe('part1');
    expect(directTrace.pass1Value).toBeNull();
    expect(directTrace.overrideWire).toBeNull();
    expect(directTrace.finalValue).toBe(30);
    expect(directTrace.steps).toHaveLength(2);
    expect(directTrace.steps[1]?.wire).toBe('a');
    expect(directTrace.steps[1]?.resolvedCount).toBe(3);
    expect(() => direct.trace(circuit, 'missing', 10)).toThrow(/unknown wire/i);
    expect(() => circuit.collectTraceSteps(0)).toThrow(/positive integer/i);

    const feedback = new FeedbackOverridePolicy('b');
    expect(feedback.run(circuit, 'a').targetValue).toBe(62);
    const feedbackTrace = feedback.trace(circuit, 'a', 10);
    expect(feedbackTrace.mode).toBe('part2');
    expect(feedbackTrace.pass1Value).toBe(30);
    expect(feedbackTrace.overrideWire).toBe('b');
    expect(feedbackTrace.finalValue).toBe(62);
    expect(feedbackTrace.steps).toHaveLength(3);

    const solver = new CircuitSolver(feedback, 'a');
    expect(solver.parse(raw)).toBe(raw);
    expect(solver.solve(raw)).toBe('62');
    expect(solver.trace(raw, { maxSteps: 2 })).toHaveLength(2);
    expect(solver.trace(raw)).toHaveLength(3);
  });
});
