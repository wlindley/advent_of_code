import { ClosedInterval } from '../../../shared/core';
import { MAX_IPV4, type FirewallInput } from './types';

const RULE_LINE_PATTERN = /^(\d+)-(\d+)$/;

function parseRuleLine(trimmed: string, lineNumber: number): ClosedInterval {
  const match = RULE_LINE_PATTERN.exec(trimmed);
  if (match === null) {
    throw new Error(`Invalid firewall rule at line ${lineNumber}: "${trimmed}"`);
  }
  const start = BigInt(match[1]!);
  const end = BigInt(match[2]!);
  if (start > MAX_IPV4 || end > MAX_IPV4) {
    throw new RangeError(`IPv4 range on line ${lineNumber} exceeds ${MAX_IPV4}: "${trimmed}"`);
  }
  return new ClosedInterval(start, end);
}

/** Parses non-empty `start-end` IPv4 blacklist ranges into a frozen `FirewallInput`. */
export function parseFirewallRules(raw: string): FirewallInput {
  const rules: ClosedInterval[] = [];
  const lines = raw.split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i]!.trim();
    if (trimmed.length === 0) continue;
    rules.push(parseRuleLine(trimmed, i + 1));
  }

  if (rules.length === 0) {
    throw new Error('Firewall input must contain at least one IP range');
  }
  return Object.freeze({ rules: Object.freeze(rules) });
}
