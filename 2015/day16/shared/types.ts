export const COMPOUND_NAMES = Object.freeze([
  'children',
  'cats',
  'samoyeds',
  'pomeranians',
  'akitas',
  'vizslas',
  'goldfish',
  'trees',
  'cars',
  'perfumes',
] as const);

export type CompoundName = (typeof COMPOUND_NAMES)[number];

export type ComparisonOp = '=' | '>' | '<';

export interface CompoundFact {
  readonly compound: CompoundName;
  readonly value: number;
}

export interface CompoundCheck {
  readonly compound: CompoundName;
  readonly actual: number;
  readonly target: number;
  readonly op: ComparisonOp;
  readonly matched: boolean;
}

export interface AuntSueProfile {
  readonly id: number;
  readonly facts: readonly CompoundFact[];
}

export interface MfcsamPolicy {
  readonly mode: 'part1' | 'part2';
  readonly label: string;
  operatorFor(compound: CompoundName): ComparisonOp;
  evaluateFact(fact: CompoundFact, target: Readonly<Record<CompoundName, number>>): CompoundCheck;
}

export interface SueAuditStep {
  readonly stepIndex: number;
  readonly sueIndex: number;
  readonly totalSues: number;
  readonly profile: AuntSueProfile;
  readonly checks: readonly CompoundCheck[];
  readonly matched: boolean;
  readonly eliminatedCount: number;
  readonly matchedSueId: number | null;
}

export const DEFAULT_MAX_TRACE_STEPS = 120;
