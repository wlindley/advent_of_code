export const DEFAULT_MAX_TRACE_STEPS = 240;

export interface NiceStringInput {
  readonly lines: readonly string[];
}

export interface RuleCheck {
  readonly name: string;
  readonly passed: boolean;
  readonly detail: string;
  readonly highlightIndices: readonly number[];
  readonly kind: 'ok' | 'err';
}

export interface StringEvaluation {
  readonly value: string;
  readonly nice: boolean;
  readonly checks: readonly RuleCheck[];
}

export interface NiceStringPolicy {
  readonly id: 'v1' | 'v2';
  readonly label: string;
  evaluate(text: string): StringEvaluation;
}

export interface NiceStringFrame {
  readonly stepIndex: number;
  readonly lineIndex: number;
  readonly totalLines: number;
  readonly evaluation: StringEvaluation;
  readonly niceCount: number;
  readonly naughtyCount: number;
}
