import {
  countFrequencies,
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseRoomLines } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type LetterFrequency,
  type RoomAnalysis,
  type RoomPolicy,
  type RoomPolicyMode,
  type RoomRecord,
  type RoomTraceFrame,
} from './types';

function compareLetterFrequencies(a: LetterFrequency, b: LetterFrequency): number {
  if (b.count !== a.count) return b.count - a.count;
  return a.letter < b.letter ? -1 : 1;
}

function compareNumericAscending(a: number, b: number): number {
  return a - b;
}

/** Computes top-5 letter frequencies, expected checksum, and real-room validity. */
export function analyzeRoom(room: RoomRecord): RoomAnalysis {
  const counts = countFrequencies(room.encryptedName.replace(/-/g, ''));
  const ranked = Array.from(counts.entries(), ([letter, count]) =>
    Object.freeze({ letter, count }),
  ).sort(compareLetterFrequencies);
  const topLetters = Object.freeze(ranked.slice(0, 5));
  const expectedChecksum = topLetters.map((entry) => entry.letter).join('');
  return Object.freeze({
    topLetters,
    expectedChecksum,
    isReal: expectedChecksum === room.checksum,
  });
}

/** Decrypts a hyphenated room name via forward Caesar shift by `sectorId % 26`. */
export function decryptRoomName(encryptedName: string, sectorId: number): string {
  if (!Number.isSafeInteger(sectorId) || sectorId < 0) {
    throw new RangeError(`sectorId must be a non-negative safe integer, got ${sectorId}`);
  }
  const shift = sectorId % 26;
  const chars: string[] = [];
  for (let i = 0; i < encryptedName.length; i += 1) {
    const ch = encryptedName[i]!;
    if (ch === '-') {
      chars.push(' ');
    } else {
      const shifted = (ch.charCodeAt(0) - 97 + shift) % 26;
      chars.push(String.fromCharCode(97 + shifted));
    }
  }
  return chars.join('');
}

export const SUM_REAL_SECTORS_POLICY: RoomPolicy = Object.freeze({
  mode: 'checksums',
  evaluate(rooms: readonly RoomRecord[]): number {
    let total = 0;
    for (const room of rooms) {
      if (analyzeRoom(room).isReal) total += room.sectorId;
    }
    return total;
  },
  isMatch(): boolean {
    return false;
  },
});

/** Builds a Part 2 policy locating the unique real room whose decrypted name contains `targetPhrase`. */
export function createDecryptedSearchPolicy(targetPhrase: string): RoomPolicy {
  if (targetPhrase.length === 0) {
    throw new Error('Target phrase must not be empty');
  }
  return Object.freeze({
    mode: 'decrypt',
    evaluate(rooms: readonly RoomRecord[]): number {
      const matches: number[] = [];
      for (const room of rooms) {
        if (!analyzeRoom(room).isReal) continue;
        if (decryptRoomName(room.encryptedName, room.sectorId).includes(targetPhrase)) {
          matches.push(room.sectorId);
        }
      }
      if (matches.length === 0) {
        throw new Error(`No real room matched decrypted phrase "${targetPhrase}"`);
      }
      if (matches.length > 1) {
        throw new Error(`Expected a unique matching room for "${targetPhrase}", found ${matches.length}`);
      }
      return matches[0]!;
    },
    isMatch(decryptedName: string, isReal: boolean): boolean {
      return isReal && decryptedName.includes(targetPhrase);
    },
  });
}

function selectTraceIndices(total: number, limit: number, matchIndex: number): readonly number[] {
  const base = [...sampleTraceIndices(total, limit)];
  if (matchIndex < 0 || base.includes(matchIndex)) {
    return Object.freeze(base);
  }
  let replacePos = 0;
  let bestDist = Math.abs(base[0]! - matchIndex);
  for (let i = 1; i < base.length; i += 1) {
    const dist = Math.abs(base[i]! - matchIndex);
    if (dist < bestDist) {
      bestDist = dist;
      replacePos = i;
    }
  }
  base[replacePos] = matchIndex;
  base.sort(compareNumericAscending);
  return Object.freeze(base);
}

function buildTraceFrames(
  rooms: readonly RoomRecord[],
  policy: RoomPolicy,
  limit: number,
): readonly RoomTraceFrame[] {
  const evaluated: RoomTraceFrame[] = [];
  let realCountSoFar = 0;
  let sectorSumSoFar = 0;
  let firstMatchIndex = -1;
  for (let i = 0; i < rooms.length; i += 1) {
    const room = rooms[i]!;
    const analysis = analyzeRoom(room);
    const decryptedName = decryptRoomName(room.encryptedName, room.sectorId);
    const isMatch = policy.isMatch(decryptedName, analysis.isReal);
    if (analysis.isReal) {
      realCountSoFar += 1;
      sectorSumSoFar += room.sectorId;
    }
    if (isMatch && firstMatchIndex < 0) firstMatchIndex = i;
    evaluated.push(Object.freeze({
      step: i + 1,
      totalRooms: rooms.length,
      mode: policy.mode,
      room,
      expectedChecksum: analysis.expectedChecksum,
      topLetters: analysis.topLetters,
      isReal: analysis.isReal,
      decryptedName,
      isMatch,
      realCountSoFar,
      sectorSumSoFar,
    }));
  }
  const indices = selectTraceIndices(rooms.length, limit, firstMatchIndex);
  return Object.freeze(indices.map((idx) => evaluated[idx]!));
}

/** Reusable Advent of Code 2016 Day 4 solver parameterized by evaluation policy. */
export class RoomSecuritySolver
  implements Required<PuzzleSolver<readonly RoomRecord[], number, RoomTraceFrame>>
{
  private readonly policy: RoomPolicy;

  constructor(policy: RoomPolicy) {
    this.policy = policy;
  }

  get mode(): RoomPolicyMode { return this.policy.mode; }
  parse(raw: string): readonly RoomRecord[] { return parseRoomLines(raw); }
  solve(rooms: readonly RoomRecord[]): number { return this.policy.evaluate(rooms); }

  trace(rooms: readonly RoomRecord[], options?: TraceOptions): readonly RoomTraceFrame[] {
    const requested = options === undefined ? undefined : options.maxSteps;
    const limit = validateMaxSteps(requested, DEFAULT_MAX_TRACE_STEPS);
    return buildTraceFrames(rooms, this.policy, limit);
  }
}
