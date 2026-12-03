import type { ProgramSpec } from './types';

const LINE_RE = /^([a-z]+)\s+\((\d+)\)(?:\s+->\s+([a-z]+(?:,\s*[a-z]+)*))?$/;

/** Parses puzzle lines into frozen ProgramSpec records, validating names and weights. */
export function parseTowerSpecs(raw: string): readonly ProgramSpec[] {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    throw new Error('Tower input must not be empty');
  }

  const seenNames = new Set<string>();
  const specs: ProgramSpec[] = [];
  for (const line of lines) {
    const match = LINE_RE.exec(line);
    if (match === null) {
      throw new Error(`Invalid program line: ${line}`);
    }
    const name = match[1]!;
    const weight = Number(match[2]!);
    if (!Number.isSafeInteger(weight) || weight <= 0) {
      throw new Error(`Program weight must be a positive safe integer: ${line}`);
    }
    if (seenNames.has(name)) {
      throw new Error(`Duplicate program name: ${name}`);
    }
    seenNames.add(name);
    const children = match[3] === undefined ? Object.freeze([]) : Object.freeze(match[3].split(/,\s*/));
    specs.push(Object.freeze({ name, weight, children }));
  }
  return Object.freeze(specs);
}
