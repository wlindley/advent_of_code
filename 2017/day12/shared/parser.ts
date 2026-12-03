import type { PipeRecord } from './types';

const PIPE_LINE_RE = /^(\d+)\s+<->\s+(\d+(?:,\s*\d+)*)$/;

function parseSafeProgramId(token: string, lineNumber: number): number {
  const value = Number(token.trim());
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`Unsafe integer program ID on line ${lineNumber}: "${token}"`);
  }
  return value;
}

function parsePipeLine(line: string, lineNumber: number): PipeRecord {
  const match = PIPE_LINE_RE.exec(line);
  if (match === null) {
    throw new Error(`Invalid pipe record on line ${lineNumber}: "${line}"`);
  }
  const id = parseSafeProgramId(match[1]!, lineNumber);
  const neighbors = match[2]!.split(',').map((token) => parseSafeProgramId(token, lineNumber));
  return Object.freeze({ id, neighbors: Object.freeze(neighbors) });
}

/** Parses Advent of Code 2017 Day 12 pipe adjacency lines into frozen `PipeRecord` entries. */
export function parsePipeRecords(raw: string): readonly PipeRecord[] {
  const lines = raw.split(/\r?\n/);
  const records: PipeRecord[] = [];
  const seenIds = new Set<number>();
  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i]!.trim();
    if (trimmed.length === 0) continue;
    const record = parsePipeLine(trimmed, i + 1);
    if (seenIds.has(record.id)) {
      throw new Error(`Duplicate program ID ${record.id} on line ${i + 1}`);
    }
    seenIds.add(record.id);
    records.push(record);
  }
  if (records.length === 0) throw new Error('Pipe network input cannot be empty');
  return Object.freeze(records);
}
