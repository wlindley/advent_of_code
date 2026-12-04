import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { LogicCircuit } from './circuit';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type CircuitEvaluation,
  type CircuitEvaluator,
  type CircuitRunPolicy,
  type CircuitTrace,
  type CircuitTraceStep,
} from './types';

/** Part 1 policy: single topological evaluation of the parsed circuit. */
export class DirectCircuitPolicy implements CircuitRunPolicy {
  readonly mode = 'part1' as const;
  readonly label = 'Direct Circuit Evaluation';

  run(circuit: CircuitEvaluator, targetWire: string): CircuitEvaluation {
    return circuit.evaluate(targetWire);
  }

  trace(circuit: CircuitEvaluator, targetWire: string, maxSteps: number): CircuitTrace {
    const { finalSignals, steps } = circuit.collectTraceSteps(maxSteps);
    const finalValue = finalSignals.get(targetWire);
    if (finalValue === undefined) {
      throw new Error(`Unknown wire: ${targetWire}`);
    }
    return Object.freeze({
      mode: this.mode,
      targetWire,
      finalValue,
      pass1Value: null,
      overrideWire: null,
      totalWires: finalSignals.size,
      steps,
    });
  }
}

/** Part 2 policy: feeds Part 1's target signal back into `overrideWire` and re-evaluates. */
export class FeedbackOverridePolicy implements CircuitRunPolicy {
  readonly mode = 'part2' as const;
  readonly label = 'Signal Feedback Override';

  constructor(readonly overrideWire: string) {
    Object.freeze(this);
  }

  run(circuit: CircuitEvaluator, targetWire: string): CircuitEvaluation {
    const pass1 = circuit.evaluate(targetWire);
    const overridden = circuit.withOverride(this.overrideWire, pass1.targetValue);
    return overridden.evaluate(targetWire);
  }

  trace(circuit: CircuitEvaluator, targetWire: string, maxSteps: number): CircuitTrace {
    const pass1 = circuit.evaluate(targetWire);
    const overridden = circuit.withOverride(this.overrideWire, pass1.targetValue);
    const { finalSignals, steps } = overridden.collectTraceSteps(maxSteps);
    return Object.freeze({
      mode: this.mode,
      targetWire,
      finalValue: finalSignals.get(targetWire)!,
      pass1Value: pass1.targetValue,
      overrideWire: this.overrideWire,
      totalWires: finalSignals.size,
      steps,
    });
  }
}

/** Shared AoC 2015 Day 7 solver parameterized by a `CircuitRunPolicy` and target wire. */
export class CircuitSolver implements PuzzleSolver<string, string, CircuitTraceStep> {
  constructor(
    readonly policy: CircuitRunPolicy,
    readonly targetWire: string,
  ) {
    Object.freeze(this);
  }

  parse(raw: string): string {
    return raw;
  }

  solve(input: string): string {
    const evaluation = this.policy.run(LogicCircuit.parse(input), this.targetWire);
    return String(evaluation.targetValue);
  }

  trace(input: string, options?: TraceOptions): readonly CircuitTraceStep[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return this.policy.trace(LogicCircuit.parse(input), this.targetWire, limit).steps;
  }
}
