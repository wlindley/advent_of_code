export const DEFAULT_MAX_TRACE_STEPS = 120;
export const DEFAULT_START_SYMBOL = 'e';

export interface ReplacementRule {
  readonly from: string;
  readonly to: string;
}

export interface PlantSpec {
  readonly rules: readonly ReplacementRule[];
  readonly molecule: string;
}

export interface CalibrationStep {
  readonly stepIndex: number;
  readonly applicationIndex: number;
  readonly totalApplications: number;
  readonly rule: ReplacementRule;
  readonly offset: number;
  readonly result: string;
  readonly isNew: boolean;
  readonly distinctCount: number;
}

export interface SynthesisStep {
  readonly stepIndex: number;
  readonly derivationStep: number;
  readonly totalSteps: number;
  readonly rule: ReplacementRule | null;
  readonly tokenOffset: number;
  readonly insertedLength: number;
  readonly tokens: readonly string[];
}

export interface SynthesisResult {
  readonly minSteps: number;
  readonly steps: readonly SynthesisStep[];
}

export interface MedicineStrategy<TStep> {
  readonly mode: 'part1' | 'part2';
  readonly label: string;
  solve(spec: PlantSpec): string;
  trace(spec: PlantSpec, maxSteps: number): readonly TStep[];
}
