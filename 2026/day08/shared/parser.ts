import type { WordPassSpec } from './types';

function parsePositiveBigInt(value: string, label: string): bigint {
  if (!/^\d+$/.test(value)) {
    throw new Error(`${label} must be a positive integer, got: ${value}`);
  }
  const parsed = BigInt(value);
  if (parsed < 1n) {
    throw new Error(`${label} must be a positive integer, got: ${value}`);
  }
  return parsed;
}

function parseSeed(value: string): string {
  if (!/^[A-Za-z]+$/.test(value) || value.length < 2) {
    throw new Error(`Seed must contain at least 2 letters, got: ${value}`);
  }
  return value;
}

function requireField<T>(value: T | null, label: string): T {
  if (value === null) {
    throw new Error(`Missing required field: ${label}`);
  }
  return value;
}

interface ParsedFields {
  seed: string | null;
  passwordStart: bigint | null;
  passwordLength: bigint | null;
}

function applyFieldLine(line: string, seen: Set<string>, acc: ParsedFields): void {
  const colonIdx = line.indexOf(':');
  if (colonIdx === -1) {
    throw new Error(`Expected colon-separated field on line: ${line}`);
  }
  const key = line.slice(0, colonIdx).trim();
  const value = line.slice(colonIdx + 1).trim();
  if (seen.has(key)) throw new Error(`Duplicate field: ${key}`);
  seen.add(key);

  if (key === 'Seed') acc.seed = parseSeed(value);
  else if (key === 'Password start') acc.passwordStart = parsePositiveBigInt(value, key);
  else if (key === 'Password length') acc.passwordLength = parsePositiveBigInt(value, key);
  else throw new Error(`Unknown field: ${key}`);
}

/** Parses labeled Seed / Password start / Password length input into a frozen WordPassSpec. */
export function parseWordPassSpec(rawInput: string): WordPassSpec {
  const lines = rawInput
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    throw new Error('Word pass input cannot be empty');
  }

  const seen = new Set<string>();
  const acc: ParsedFields = { seed: null, passwordStart: null, passwordLength: null };
  for (const line of lines) applyFieldLine(line, seen, acc);

  return Object.freeze({
    seed: requireField(acc.seed, 'Seed'),
    passwordStart: requireField(acc.passwordStart, 'Password start'),
    passwordLength: requireField(acc.passwordLength, 'Password length'),
  });
}
