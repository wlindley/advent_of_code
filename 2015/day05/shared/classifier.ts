import { sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseCandidateStrings } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type NiceStringFrame,
  type NiceStringInput,
  type NiceStringPolicy,
  type RuleCheck,
  type StringEvaluation,
} from './types';

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);
const FORBIDDEN_PAIRS = new Set(['ab', 'cd', 'pq', 'xy']);

function freezeCheck(
  name: string,
  passed: boolean,
  detail: string,
  highlightIndices: readonly number[],
  kind: 'ok' | 'err',
): RuleCheck {
  return Object.freeze({ name, passed, detail, highlightIndices: Object.freeze(highlightIndices), kind });
}

function buildEvaluation(value: string, checks: readonly RuleCheck[]): StringEvaluation {
  let nice = true;
  for (const check of checks) {
    if (!check.passed) {
      nice = false;
      break;
    }
  }
  return Object.freeze({ value, nice, checks: Object.freeze(checks) });
}

function checkVowels(text: string): RuleCheck {
  const indices: number[] = [];
  for (let i = 0; i < text.length; i += 1) {
    if (VOWELS.has(text[i]!)) indices.push(i);
  }
  return freezeCheck('3+ Vowels', indices.length >= 3, `${indices.length} vowel(s) (need 3+)`, indices, 'ok');
}

function checkDoubleLetter(text: string): RuleCheck {
  for (let i = 0; i < text.length - 1; i += 1) {
    if (text[i] === text[i + 1]) {
      return freezeCheck('Double Letter', true, `Pair "${text.slice(i, i + 2)}" at ${i}..${i + 1}`, [i, i + 1], 'ok');
    }
  }
  return freezeCheck('Double Letter', false, 'No adjacent double letter', [], 'ok');
}

function checkForbiddenPairs(text: string): RuleCheck {
  const indices: number[] = [];
  const pairs: string[] = [];
  for (let i = 0; i < text.length - 1; i += 1) {
    const pair = text.slice(i, i + 2);
    if (FORBIDDEN_PAIRS.has(pair)) {
      indices.push(i, i + 1);
      pairs.push(pair);
    }
  }
  const passed = pairs.length === 0;
  return freezeCheck('No Forbidden Pairs', passed, passed ? 'No forbidden pairs' : `Found forbidden: ${pairs.join(', ')}`, indices, 'err');
}

function checkRepeatedPair(text: string): RuleCheck {
  const seen = new Map<string, number>();
  for (let i = 0; i < text.length - 1; i += 1) {
    const pair = text.slice(i, i + 2);
    const firstIdx = seen.get(pair);
    if (firstIdx === undefined) {
      seen.set(pair, i);
    } else if (i - firstIdx >= 2) {
      const detail = `Pair "${pair}" at ${firstIdx}..${firstIdx + 1} & ${i}..${i + 1}`;
      return freezeCheck('Repeated Pair', true, detail, [firstIdx, firstIdx + 1, i, i + 1], 'ok');
    }
  }
  return freezeCheck('Repeated Pair', false, 'No non-overlapping repeated pair', [], 'ok');
}

function checkGappedRepeat(text: string): RuleCheck {
  for (let i = 0; i < text.length - 2; i += 1) {
    if (text[i] === text[i + 2]) {
      return freezeCheck('Gapped Repeat', true, `Pattern "${text.slice(i, i + 3)}" at ${i}..${i + 2}`, [i, i + 2], 'ok');
    }
  }
  return freezeCheck('Gapped Repeat', false, 'No xyx repeat found', [], 'ok');
}

/** Part 1 policy: 3+ vowels, an adjacent double letter, and no ab/cd/pq/xy pair. */
export const V1_NICE_POLICY: NiceStringPolicy = Object.freeze({
  id: 'v1',
  label: 'V1 Rules (Vowels + Double + Safe Pairs)',
  evaluate(text: string): StringEvaluation {
    return buildEvaluation(text, [checkVowels(text), checkDoubleLetter(text), checkForbiddenPairs(text)]);
  },
});

/** Part 2 policy: non-overlapping repeated 2-letter pair and an xyx gapped repeat. */
export const V2_NICE_POLICY: NiceStringPolicy = Object.freeze({
  id: 'v2',
  label: 'V2 Rules (Repeated Pair + Gapped Repeat)',
  evaluate(text: string): StringEvaluation {
    return buildEvaluation(text, [checkRepeatedPair(text), checkGappedRepeat(text)]);
  },
});

/** Reusable AoC 2015 Day 5 solver and bounded trace builder parameterized by a rule policy. */
export class NiceStringsSolver implements PuzzleSolver<NiceStringInput, string, NiceStringFrame> {
  readonly policy: NiceStringPolicy;

  constructor(policy: NiceStringPolicy) {
    this.policy = policy;
  }

  parse(raw: string): NiceStringInput {
    return parseCandidateStrings(raw);
  }

  solve(input: NiceStringInput): string {
    let niceCount = 0;
    for (const line of input.lines) {
      if (this.policy.evaluate(line).nice) niceCount += 1;
    }
    return String(niceCount);
  }

  trace(input: NiceStringInput, options?: TraceOptions): readonly NiceStringFrame[] {
    const maxSteps = validateMaxSteps(options === undefined ? undefined : options.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const totalLines = input.lines.length;
    const sampled = sampleTraceIndices(totalLines, maxSteps);
    const frames: NiceStringFrame[] = [];
    let niceCount = 0;
    let naughtyCount = 0;
    let samplePtr = 0;

    for (let i = 0; i < totalLines; i += 1) {
      const evaluation = this.policy.evaluate(input.lines[i]!);
      if (evaluation.nice) niceCount += 1;
      else naughtyCount += 1;
      if (i === sampled[samplePtr]) {
        frames.push(Object.freeze({ stepIndex: frames.length, lineIndex: i, totalLines, evaluation, niceCount, naughtyCount }));
        samplePtr += 1;
      }
    }
    return Object.freeze(frames);
  }
}
