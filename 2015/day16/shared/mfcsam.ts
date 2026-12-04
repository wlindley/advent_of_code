import {
  COMPOUND_NAMES,
  type AuntSueProfile,
  type ComparisonOp,
  type CompoundCheck,
  type CompoundFact,
  type CompoundName,
  type MfcsamPolicy,
} from './types';

const COMPOUND_SET: ReadonlySet<string> = new Set(COMPOUND_NAMES);

export const MFCSAM_READING: Readonly<Record<CompoundName, number>> = Object.freeze({
  children: 3,
  cats: 7,
  samoyeds: 2,
  pomeranians: 3,
  akitas: 0,
  vizslas: 0,
  goldfish: 5,
  trees: 3,
  cars: 2,
  perfumes: 1,
});

const OPERATOR_TESTS: Readonly<Record<ComparisonOp, (actual: number, target: number) => boolean>> =
  Object.freeze({
    '=': (actual, target) => actual === target,
    '>': (actual, target) => actual > target,
    '<': (actual, target) => actual < target,
  });

const PART2_OPERATORS: Readonly<Partial<Record<CompoundName, ComparisonOp>>> = Object.freeze({
  cats: '>',
  trees: '>',
  pomeranians: '<',
  goldfish: '<',
});

function parseFact(segment: string): CompoundFact {
  const trimmed = segment.trim();
  const match = /^([a-z]+):\s*(\d+)$/.exec(trimmed);
  if (!match) throw new Error(`Invalid compound fact: "${trimmed}"`);
  const compound = match[1]!;
  if (!COMPOUND_SET.has(compound)) throw new Error(`Unknown compound "${compound}"`);
  return Object.freeze({ compound: compound as CompoundName, value: Number(match[2]!) });
}

function parseFacts(rawFacts: string): readonly CompoundFact[] {
  const seen = new Set<CompoundName>();
  const facts: CompoundFact[] = [];
  for (const segment of rawFacts.split(',')) {
    const fact = parseFact(segment);
    if (seen.has(fact.compound)) {
      throw new Error(`Duplicate compound "${fact.compound}" on Sue line`);
    }
    seen.add(fact.compound);
    facts.push(fact);
  }
  return Object.freeze(facts);
}

/** Parses one `Sue <id>: <compound>: <count>, ...` line into an immutable profile. */
export function parseAuntSue(line: string): AuntSueProfile {
  const match = /^Sue\s+(\d+):\s+(.+)$/.exec(line.trim());
  if (!match) throw new Error(`Invalid Aunt Sue line: "${line}"`);
  return Object.freeze({ id: Number(match[1]!), facts: parseFacts(match[2]!) });
}

/** Parses newline-separated Aunt Sue lines, rejecting empty inputs or duplicate IDs. */
export function parseAuntSues(input: string): readonly AuntSueProfile[] {
  const lines = input.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.length > 0);
  if (lines.length === 0) throw new Error('At least one Aunt Sue profile is required');
  const seenIds = new Set<number>();
  const profiles: AuntSueProfile[] = [];
  for (const line of lines) {
    const profile = parseAuntSue(line);
    if (seenIds.has(profile.id)) throw new Error(`Duplicate Sue ID ${profile.id}`);
    seenIds.add(profile.id);
    profiles.push(profile);
  }
  return Object.freeze(profiles);
}

function createMfcsamPolicy(
  mode: 'part1' | 'part2',
  label: string,
  operatorFor: (compound: CompoundName) => ComparisonOp,
): MfcsamPolicy {
  return Object.freeze({
    mode,
    label,
    operatorFor,
    evaluateFact(fact: CompoundFact, target: Readonly<Record<CompoundName, number>>): CompoundCheck {
      const op = operatorFor(fact.compound);
      const expected = target[fact.compound];
      const matched = OPERATOR_TESTS[op](fact.value, expected);
      return Object.freeze({ compound: fact.compound, actual: fact.value, target: expected, op, matched });
    },
  });
}

export const EXACT_MFCSAM_POLICY: MfcsamPolicy = createMfcsamPolicy(
  'part1',
  'Exact MFCSAM Match',
  () => '=',
);

export const RETROENCABULATOR_MFCSAM_POLICY: MfcsamPolicy = createMfcsamPolicy(
  'part2',
  'Retroencabulator Range Match',
  (compound) => PART2_OPERATORS[compound] ?? '=',
);

/** Evaluates all remembered facts for an Aunt Sue against the given MFCSAM policy and target. */
export function auditSue(
  profile: AuntSueProfile,
  policy: MfcsamPolicy,
  target: Readonly<Record<CompoundName, number>>,
): { readonly checks: readonly CompoundCheck[]; readonly matched: boolean } {
  const checks = Object.freeze(profile.facts.map((fact) => policy.evaluateFact(fact, target)));
  const matched = checks.every((check) => check.matched);
  return Object.freeze({ checks, matched });
}
