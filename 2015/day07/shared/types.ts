export const DEFAULT_MAX_TRACE_STEPS = 240;

export type GateKind = 'ASSIGN' | 'NOT' | 'AND' | 'OR' | 'LSHIFT' | 'RSHIFT';

export type BinaryGateKind = 'AND' | 'OR' | 'LSHIFT' | 'RSHIFT';

export type SignalAtom =
  | Readonly<{ kind: 'literal'; value: number }>
  | Readonly<{ kind: 'wire'; name: string }>;

export interface CircuitGate {
  readonly output: string;
  readonly kind: GateKind;
  readonly dependencies: readonly string[];
  readonly expression: string;
  evaluate(signals: ReadonlyMap<string, number>): number;
}

export interface CircuitEvaluation {
  readonly targetWire: string;
  readonly targetValue: number;
  readonly signals: ReadonlyMap<string, number>;
  readonly topoOrder: readonly string[];
}

export interface CircuitTraceStep {
  readonly stepIndex: number;
  readonly gateIndex: number;
  readonly wire: string;
  readonly kind: GateKind;
  readonly expression: string;
  readonly value: number;
  readonly resolvedCount: number;
  readonly totalWires: number;
}

export interface CircuitTrace {
  readonly mode: 'part1' | 'part2';
  readonly targetWire: string;
  readonly finalValue: number;
  readonly pass1Value: number | null;
  readonly overrideWire: string | null;
  readonly totalWires: number;
  readonly steps: readonly CircuitTraceStep[];
}

export interface CircuitEvaluator {
  evaluate(targetWire: string): CircuitEvaluation;
  withOverride(wire: string, value: number): CircuitEvaluator;
  collectTraceSteps(maxSteps: number): {
    readonly finalSignals: ReadonlyMap<string, number>;
    readonly steps: readonly CircuitTraceStep[];
  };
}

export interface CircuitRunPolicy {
  readonly mode: 'part1' | 'part2';
  readonly label: string;
  run(circuit: CircuitEvaluator, targetWire: string): CircuitEvaluation;
  trace(circuit: CircuitEvaluator, targetWire: string, maxSteps: number): CircuitTrace;
}
