import {
  countFrequencies,
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseSignalLines, validateSignalLines } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type ColumnSelectionPolicy,
  type FrequencyEntry,
  type SignalMode,
  type SignalTraceFrame,
} from './types';

interface DecodedColumn {
  readonly selectedChar: string;
  readonly selectedCount: number;
  readonly rankedEntries: readonly FrequencyEntry[];
}

function compareFrequencyEntries(a: FrequencyEntry, b: FrequencyEntry, direction: 1 | -1): number {
  if (a.count !== b.count) {
    return (a.count - b.count) * direction;
  }
  return a.char < b.char ? -1 : 1;
}

/** Selects the highest-frequency character per column, breaking ties alphabetically ascending. */
export const MOST_COMMON_POLICY: ColumnSelectionPolicy = Object.freeze({
  mode: 'most-common',
  compareEntries(a: FrequencyEntry, b: FrequencyEntry): number {
    return compareFrequencyEntries(a, b, -1);
  },
});

/** Selects the lowest-frequency character present per column, breaking ties alphabetically ascending. */
export const LEAST_COMMON_POLICY: ColumnSelectionPolicy = Object.freeze({
  mode: 'least-common',
  compareEntries(a: FrequencyEntry, b: FrequencyEntry): number {
    return compareFrequencyEntries(a, b, 1);
  },
});

function collectColumnChars(lines: readonly string[], columnIndex: number): readonly string[] {
  const chars: string[] = [];
  for (let row = 0; row < lines.length; row += 1) {
    chars.push(lines[row]![columnIndex]!);
  }
  return chars;
}

function rankColumnFrequencies(
  lines: readonly string[],
  columnIndex: number,
  policy: ColumnSelectionPolicy,
): readonly FrequencyEntry[] {
  const counts = countFrequencies(collectColumnChars(lines, columnIndex));
  const entries: FrequencyEntry[] = [];
  for (const [char, count] of counts.entries()) {
    entries.push(Object.freeze({ char, count }));
  }
  entries.sort(policy.compareEntries);
  return Object.freeze(entries);
}

function decodeColumns(
  lines: readonly string[],
  width: number,
  policy: ColumnSelectionPolicy,
): readonly DecodedColumn[] {
  const columns: DecodedColumn[] = [];
  for (let col = 0; col < width; col += 1) {
    const rankedEntries = rankColumnFrequencies(lines, col, policy);
    const winner = rankedEntries[0]!;
    columns.push({
      selectedChar: winner.char,
      selectedCount: winner.count,
      rankedEntries,
    });
  }
  return columns;
}

function joinDecodedChars(columns: readonly DecodedColumn[]): string {
  let decoded = '';
  for (let i = 0; i < columns.length; i += 1) {
    decoded += columns[i]!.selectedChar;
  }
  return decoded;
}

function buildTraceFrames(
  columns: readonly DecodedColumn[],
  totalSamples: number,
  maxSteps: number,
): readonly SignalTraceFrame[] {
  const totalColumns = columns.length;
  const sampled = sampleTraceIndices(totalColumns, maxSteps);
  const fullDecoded = joinDecodedChars(columns);
  const frames: SignalTraceFrame[] = [];
  for (const colIdx of sampled) {
    const col = columns[colIdx]!;
    frames.push(Object.freeze({
      step: colIdx + 1,
      totalColumns,
      columnIndex: colIdx,
      selectedChar: col.selectedChar,
      selectedCount: col.selectedCount,
      totalSamples,
      rankedEntries: col.rankedEntries,
      decodedSoFar: fullDecoded.slice(0, colIdx + 1),
    }));
  }
  return Object.freeze(frames);
}

/** Policy-parameterized repetition-code signal decoder for AoC 2016 Day 6. */
export class RepetitionCodeSolver implements PuzzleSolver<readonly string[], string, SignalTraceFrame> {
  private readonly policy: ColumnSelectionPolicy;

  constructor(policy: ColumnSelectionPolicy) {
    this.policy = policy;
  }

  get mode(): SignalMode {
    return this.policy.mode;
  }

  parse(rawInput: string): readonly string[] {
    return parseSignalLines(rawInput);
  }

  solve(lines: readonly string[]): string {
    const width = validateSignalLines(lines);
    return joinDecodedChars(decodeColumns(lines, width, this.policy));
  }

  trace(lines: readonly string[], options?: TraceOptions): readonly SignalTraceFrame[] {
    const width = validateSignalLines(lines);
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const columns = decodeColumns(lines, width, this.policy);
    return buildTraceFrames(columns, lines.length, maxSteps);
  }
}
