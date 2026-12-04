import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type CalibrationStep,
  type MedicineStrategy,
  type PlantSpec,
  type ReplacementRule,
} from './types';

interface RuleApplication {
  readonly rule: ReplacementRule;
  readonly offset: number;
}

function applyRuleAt(molecule: string, rule: ReplacementRule, offset: number): string {
  return molecule.slice(0, offset) + rule.to + molecule.slice(offset + rule.from.length);
}

function collectApplications(spec: PlantSpec): RuleApplication[] {
  const apps: RuleApplication[] = [];
  for (const rule of spec.rules) {
    let pos = 0;
    while (pos <= spec.molecule.length) {
      const found = spec.molecule.indexOf(rule.from, pos);
      if (found === -1) break;
      apps.push({ rule, offset: found });
      pos = found + 1;
    }
  }
  return apps;
}

function emptyCalibrationTrace(spec: PlantSpec): readonly CalibrationStep[] {
  return Object.freeze([
    Object.freeze({
      stepIndex: 0,
      applicationIndex: 0,
      totalApplications: 0,
      rule: spec.rules[0]!,
      offset: 0,
      result: spec.molecule,
      isNew: false,
      distinctCount: 0,
    }),
  ]);
}

function sampleCalibrationFrames(
  molecule: string,
  apps: readonly RuleApplication[],
  sampled: readonly number[],
): readonly CalibrationStep[] {
  const seen = new Set<string>();
  const frames: CalibrationStep[] = [];
  let samplePtr = 0;
  for (let i = 0; i < apps.length; i += 1) {
    const app = apps[i]!;
    const result = applyRuleAt(molecule, app.rule, app.offset);
    const isNew = !seen.has(result);
    if (isNew) seen.add(result);
    if (i !== sampled[samplePtr]) continue;
    frames.push(
      Object.freeze({
        stepIndex: frames.length,
        applicationIndex: i,
        totalApplications: apps.length,
        rule: app.rule,
        offset: app.offset,
        result,
        isNew,
        distinctCount: seen.size,
      }),
    );
    samplePtr += 1;
  }
  return Object.freeze(frames);
}

/** Counts distinct molecules reachable via exactly one replacement rule application. */
export function countDistinctCalibrationMolecules(spec: PlantSpec): number {
  const seen = new Set<string>();
  for (const rule of spec.rules) {
    let pos = 0;
    while (pos <= spec.molecule.length) {
      const found = spec.molecule.indexOf(rule.from, pos);
      if (found === -1) break;
      seen.add(applyRuleAt(spec.molecule, rule, found));
      pos = found + 1;
    }
  }
  return seen.size;
}

/** Builds a bounded trace of single-step replacement applications with exact distinct counts. */
export function traceCalibration(spec: PlantSpec, maxSteps: number): readonly CalibrationStep[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const apps = collectApplications(spec);
  if (apps.length === 0) return emptyCalibrationTrace(spec);
  return sampleCalibrationFrames(spec.molecule, apps, sampleTraceIndices(apps.length, limit));
}

/** Part 1 strategy: count distinct molecules after one replacement step. */
export const CALIBRATION_STRATEGY: MedicineStrategy<CalibrationStep> = Object.freeze({
  mode: 'part1',
  label: 'Calibration (1-Step Replacements)',
  solve(spec: PlantSpec): string {
    return String(countDistinctCalibrationMolecules(spec));
  },
  trace(spec: PlantSpec, maxSteps: number): readonly CalibrationStep[] {
    return traceCalibration(spec, maxSteps);
  },
});
