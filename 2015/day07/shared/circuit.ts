import { DirectedGraph, sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import { AssignGate, validateUint16 } from './gates';
import { parseCircuitGates } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type CircuitEvaluation,
  type CircuitEvaluator,
  type CircuitGate,
  type CircuitTraceStep,
} from './types';

function indexGatesByOutput(gates: readonly CircuitGate[]): Map<string, CircuitGate> {
  const gateByOutput = new Map<string, CircuitGate>();
  for (const gate of gates) {
    if (gateByOutput.has(gate.output)) {
      throw new Error(`Duplicate output wire: ${gate.output}`);
    }
    gateByOutput.set(gate.output, gate);
  }
  return gateByOutput;
}

function buildDependencyOrder(gates: readonly CircuitGate[]): readonly string[] {
  const consumers = new Map<string, string[]>();
  for (const gate of gates) consumers.set(gate.output, []);
  for (const gate of gates) {
    for (const dep of gate.dependencies) {
      const list = consumers.get(dep);
      if (list === undefined) {
        throw new Error(`Undefined wire dependency: ${dep} (used by ${gate.output})`);
      }
      list.push(gate.output);
    }
  }
  return new DirectedGraph<string>(consumers.entries()).topologicalOrder();
}

/** Immutable DAG-validated 16-bit logic gate circuit evaluated in topological order. */
export class LogicCircuit implements CircuitEvaluator {
  private readonly gateByOutput: ReadonlyMap<string, CircuitGate>;
  readonly gates: readonly CircuitGate[];
  readonly topoOrder: readonly string[];

  constructor(gates: readonly CircuitGate[]) {
    this.gateByOutput = indexGatesByOutput(gates);
    this.gates = Object.freeze([...gates]);
    this.topoOrder = buildDependencyOrder(this.gates);
    Object.freeze(this);
  }

  static parse(input: string): LogicCircuit {
    return new LogicCircuit(parseCircuitGates(input));
  }

  get gateCount(): number {
    return this.gates.length;
  }

  gateFor(wire: string): CircuitGate {
    const gate = this.gateByOutput.get(wire);
    if (gate === undefined) {
      throw new Error(`Unknown wire: ${wire}`);
    }
    return gate;
  }

  withOverride(wire: string, value: number): LogicCircuit {
    this.gateFor(wire);
    validateUint16(value, `override for ${wire}`);
    const replacement = new AssignGate({ kind: 'literal', value }, wire);
    const nextGates = this.gates.map((gate) => (gate.output === wire ? replacement : gate));
    return new LogicCircuit(nextGates);
  }

  evaluate(targetWire: string): CircuitEvaluation {
    this.gateFor(targetWire);
    const signals = new Map<string, number>();
    for (const wire of this.topoOrder) {
      signals.set(wire, this.gateFor(wire).evaluate(signals));
    }
    return Object.freeze({
      targetWire,
      targetValue: signals.get(targetWire)!,
      signals,
      topoOrder: this.topoOrder,
    });
  }

  collectTraceSteps(maxSteps: number): {
    readonly finalSignals: ReadonlyMap<string, number>;
    readonly steps: readonly CircuitTraceStep[];
  } {
    const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const totalWires = this.topoOrder.length;
    const sampled = new Set(sampleTraceIndices(totalWires, limit));
    const signals = new Map<string, number>();
    const steps: CircuitTraceStep[] = [];
    for (let gateIndex = 0; gateIndex < totalWires; gateIndex += 1) {
      const wire = this.topoOrder[gateIndex]!;
      const gate = this.gateFor(wire);
      const value = gate.evaluate(signals);
      signals.set(wire, value);
      if (sampled.has(gateIndex)) {
        steps.push(Object.freeze({
          stepIndex: steps.length,
          gateIndex,
          wire,
          kind: gate.kind,
          expression: gate.expression,
          value,
          resolvedCount: gateIndex + 1,
          totalWires,
        }));
      }
    }
    return Object.freeze({ finalSignals: signals, steps: Object.freeze(steps) });
  }
}
