import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseIpv7Addresses } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type Ipv7Address,
  type Ipv7Mode,
  type Ipv7ProtocolPolicy,
  type Ipv7TraceFrame,
  type ProtocolEvaluation,
} from './types';

/** Finds all 4-character ABBA sequences (including overlaps) in a lowercase segment. */
export function findAbbas(text: string): readonly string[] {
  const matches: string[] = [];
  for (let i = 0; i <= text.length - 4; i += 1) {
    const a = text[i]!;
    const b = text[i + 1]!;
    if (a !== b && a === text[i + 3]! && b === text[i + 2]!) matches.push(text.slice(i, i + 4));
  }
  return Object.freeze(matches);
}

/** Finds all 3-character ABA sequences (including overlaps) in a lowercase segment. */
export function findAbas(text: string): readonly string[] {
  const matches: string[] = [];
  for (let i = 0; i <= text.length - 3; i += 1) {
    const a = text[i]!;
    const b = text[i + 1]!;
    if (a !== b && a === text[i + 2]!) matches.push(text.slice(i, i + 3));
  }
  return Object.freeze(matches);
}

function evaluateTls(address: Ipv7Address): ProtocolEvaluation {
  const supernetAbbas: string[] = [];
  const hypernetAbbas: string[] = [];
  for (const segment of address.segments) {
    const target = segment.kind === 'supernet' ? supernetAbbas : hypernetAbbas;
    for (const abba of findAbbas(segment.text)) target.push(abba);
  }
  const hasHypernet = hypernetAbbas.length > 0;
  const supported = !hasHypernet && supernetAbbas.length > 0;
  const reason = hasHypernet
    ? `Rejected: hypernet ABBA (${hypernetAbbas.join(', ')})`
    : supported
      ? `Supported: supernet ABBA (${supernetAbbas.join(', ')})`
      : 'Rejected: no supernet ABBA found';
  return Object.freeze({
    supported,
    supernetMatches: Object.freeze(supernetAbbas),
    hypernetMatches: Object.freeze(hypernetAbbas),
    reason,
  });
}

function collectSupernetAbas(address: Ipv7Address): Set<string> {
  const supernetAbas = new Set<string>();
  for (const segment of address.segments) {
    if (segment.kind !== 'supernet') continue;
    for (const aba of findAbas(segment.text)) supernetAbas.add(aba);
  }
  return supernetAbas;
}

function formatAbaBabPairs(abas: readonly string[], babs: readonly string[]): string {
  const pairs: string[] = [];
  for (let i = 0; i < abas.length; i += 1) pairs.push(`${abas[i]!}/${babs[i]!}`);
  return pairs.join(', ');
}

function evaluateSsl(address: Ipv7Address): ProtocolEvaluation {
  const supernetAbaSet = collectSupernetAbas(address);
  const seenMatched = new Set<string>();
  const matchedAbas: string[] = [];
  const matchedBabs: string[] = [];
  for (const segment of address.segments) {
    if (segment.kind !== 'hypernet') continue;
    for (const bab of findAbas(segment.text)) {
      const aba = `${bab[1]!}${bab[0]!}${bab[1]!}`;
      if (supernetAbaSet.has(aba) && !seenMatched.has(aba)) {
        seenMatched.add(aba);
        matchedAbas.push(aba);
        matchedBabs.push(bab);
      }
    }
  }
  const supported = matchedAbas.length > 0;
  const reason = supported
    ? `Supported: ABA/BAB (${formatAbaBabPairs(matchedAbas, matchedBabs)})`
    : supernetAbaSet.size === 0
      ? 'Rejected: no supernet ABA found'
      : 'Rejected: no matching hypernet BAB found';
  return Object.freeze({
    supported,
    supernetMatches: Object.freeze(matchedAbas),
    hypernetMatches: Object.freeze(matchedBabs),
    reason,
  });
}

/** Evaluates IPv7 Transport-Layer Snooping (TLS) support (Part 1). */
export const TLS_PROTOCOL_POLICY: Ipv7ProtocolPolicy = Object.freeze({
  mode: 'tls',
  evaluate: evaluateTls,
});

/** Evaluates IPv7 Super-Secret Listening (SSL) support (Part 2). */
export const SSL_PROTOCOL_POLICY: Ipv7ProtocolPolicy = Object.freeze({
  mode: 'ssl',
  evaluate: evaluateSsl,
});

/** Policy-parameterized IPv7 address inspector solver for AoC 2016 Day 7. */
export class Ipv7Solver implements PuzzleSolver<readonly Ipv7Address[], number, Ipv7TraceFrame> {
  private readonly policy: Ipv7ProtocolPolicy;

  constructor(policy: Ipv7ProtocolPolicy) {
    this.policy = policy;
  }

  get mode(): Ipv7Mode {
    return this.policy.mode;
  }

  parse(rawInput: string): readonly Ipv7Address[] {
    return parseIpv7Addresses(rawInput);
  }

  solve(addresses: readonly Ipv7Address[]): number {
    let supportedCount = 0;
    for (const address of addresses) {
      if (this.policy.evaluate(address).supported) supportedCount += 1;
    }
    return supportedCount;
  }

  trace(addresses: readonly Ipv7Address[], options?: TraceOptions): readonly Ipv7TraceFrame[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const totalAddresses = addresses.length;
    const evaluations: ProtocolEvaluation[] = [];
    const runningCounts: number[] = [];
    let supportedSoFar = 0;
    for (let i = 0; i < totalAddresses; i += 1) {
      const evaluation = this.policy.evaluate(addresses[i]!);
      if (evaluation.supported) supportedSoFar += 1;
      evaluations.push(evaluation);
      runningCounts.push(supportedSoFar);
    }
    const frames: Ipv7TraceFrame[] = [];
    for (const idx of sampleTraceIndices(totalAddresses, maxSteps)) {
      frames.push(Object.freeze({
        step: idx + 1,
        totalAddresses,
        address: addresses[idx]!,
        evaluation: evaluations[idx]!,
        supportedSoFar: runningCounts[idx]!,
      }));
    }
    return Object.freeze(frames);
  }
}
