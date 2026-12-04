import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import { PASSWORD_LENGTH, type PasswordAudit, type PasswordRotationResult, type PasswordTraceStep, type TraceEventKind } from './types';

const ASCII_A = 97;
const CODE_I = 8;
const CODE_L = 11;
const CODE_O = 14;
const PASSWORD_PATTERN = /^[a-z]{8}$/;

interface TraceBuffer {
  events: PasswordTraceStep[];
  stride: number;
  candidatesChecked: number;
  totalSkippedByJump: number;
  jumpCount: number;
  readonly limit: number;
  readonly cap: number;
  readonly targetRotations: number;
}

/** Parses and validates an 8-letter lowercase password into mutable base-26 byte codes (`0..25`). */
export function parsePasswordCodes(input: string): Uint8Array {
  const trimmed = input.trim();
  if (!PASSWORD_PATTERN.test(trimmed)) {
    throw new Error(`Expected an 8-letter lowercase password, got "${trimmed}"`);
  }
  const codes = new Uint8Array(PASSWORD_LENGTH);
  for (let i = 0; i < PASSWORD_LENGTH; i += 1) codes[i] = trimmed.charCodeAt(i) - ASCII_A;
  return codes;
}

/** Formats base-26 byte codes (`0..25`) back into a lowercase password string. */
export function codesToPassword(codes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < codes.length; i += 1) out += String.fromCharCode(ASCII_A + codes[i]!);
  return out;
}

function findStraightStart(codes: Uint8Array): number | null {
  for (let i = 0; i <= codes.length - 3; i += 1) {
    const base = codes[i]!;
    if (codes[i + 1] === base + 1 && codes[i + 2] === base + 2) return i;
  }
  return null;
}

function findForbiddenIndices(codes: Uint8Array): number[] {
  const indices: number[] = [];
  for (let i = 0; i < codes.length; i += 1) {
    const code = codes[i]!;
    if (code === CODE_I || code === CODE_L || code === CODE_O) indices.push(i);
  }
  return indices;
}

function findPairStarts(codes: Uint8Array): number[] {
  const starts: number[] = [];
  let seenMask = 0;
  for (let i = 0; i < codes.length - 1; ) {
    if (codes[i] !== codes[i + 1]) { i += 1; continue; }
    const bit = 1 << codes[i]!;
    if ((seenMask & bit) === 0) { seenMask |= bit; starts.push(i); }
    i += 2;
  }
  return starts;
}

/** Audits a password against all three Security-Elf policy rules. */
export function auditPassword(codes: Uint8Array): PasswordAudit {
  const straightStart = findStraightStart(codes);
  const forbiddenIndices = Object.freeze(findForbiddenIndices(codes));
  const pairStarts = Object.freeze(findPairStarts(codes));
  const hasStraight = straightStart !== null;
  const hasNoForbidden = forbiddenIndices.length === 0;
  const hasTwoDistinctPairs = pairStarts.length >= 2;
  return Object.freeze({
    password: codesToPassword(codes), straightStart, forbiddenIndices, pairStarts,
    hasStraight, hasNoForbidden, hasTwoDistinctPairs,
    isValid: hasStraight && hasNoForbidden && hasTwoDistinctPairs,
  });
}

/** Increments base-26 password codes in place from right to left with `z -> a` wraparound. */
export function incrementCodes(codes: Uint8Array): void {
  for (let i = codes.length - 1; i >= 0; i -= 1) {
    if (codes[i]! < 25) { codes[i] = codes[i]! + 1; return; }
    codes[i] = 0;
  }
}

/** Jumps past the leftmost forbidden letter (`i`, `l`, `o`), returning combinations skipped. */
export function skipForbiddenLetters(codes: Uint8Array): number {
  for (let i = 0; i < codes.length; i += 1) {
    const code = codes[i]!;
    if (code !== CODE_I && code !== CODE_L && code !== CODE_O) continue;
    let suffixValue = 0;
    let span = 1;
    for (let j = i + 1; j < codes.length; j += 1) {
      suffixValue = suffixValue * 26 + codes[j]!;
      span *= 26;
      codes[j] = 0;
    }
    // Incrementing i/l/o yields j/m/p, which are all valid and <= 25, so no carry or rescan is needed.
    codes[i] = code + 1;
    return span - suffixValue;
  }
  return 0;
}

function compactTraceEvents(events: readonly PasswordTraceStep[]): PasswordTraceStep[] {
  const compacted: PasswordTraceStep[] = [];
  let keepToggle = true;
  for (const step of events) {
    if (step.event === 'start' || step.event === 'accepted') { compacted.push(step); continue; }
    if (keepToggle) compacted.push(step);
    keepToggle = !keepToggle;
  }
  return compacted;
}

function pushTraceEvent(buf: TraceBuffer, event: TraceEventKind, rotation: number, audit: PasswordAudit): void {
  buf.events.push(Object.freeze({
    stepIndex: buf.events.length, event, rotation, targetRotations: buf.targetRotations,
    candidatesChecked: buf.candidatesChecked, skippedByJump: buf.totalSkippedByJump, audit,
  }));
  if (buf.limit > 1 && buf.events.length >= buf.cap) {
    buf.events = compactTraceEvents(buf.events);
    buf.stride *= 2;
  }
}

function shouldRecordIntermediate(skip: number, buf: TraceBuffer): boolean {
  return skip > 0 ? (buf.jumpCount - 1) % buf.stride === 0 : buf.candidatesChecked % buf.stride === 0;
}

function stepUntilAccepted(codes: Uint8Array, rotation: number, buf: TraceBuffer): PasswordAudit {
  while (true) {
    incrementCodes(codes);
    const skip = skipForbiddenLetters(codes);
    buf.candidatesChecked += 1;
    if (skip > 0) { buf.totalSkippedByJump += skip; buf.jumpCount += 1; }
    const audit = auditPassword(codes);
    if (audit.isValid) { pushTraceEvent(buf, 'accepted', rotation, audit); return audit; }
    if (buf.limit > 1 && shouldRecordIntermediate(skip, buf)) {
      pushTraceEvent(buf, skip > 0 ? 'forbidden-skip' : 'candidate', rotation, audit);
    }
  }
}

/** Finds the next `rotations` valid passwords after `seed`, with bounded trace capture. */
export function findNextPasswords(seed: string, rotations: number, maxTraceSteps: number): PasswordRotationResult {
  if (!Number.isInteger(rotations) || rotations < 1) {
    throw new RangeError(`rotations must be a positive integer, got ${rotations}`);
  }
  const limit = validateMaxSteps(maxTraceSteps, maxTraceSteps);
  const codes = parsePasswordCodes(seed);
  const buf: TraceBuffer = {
    events: [], stride: 1, candidatesChecked: 0, totalSkippedByJump: 0, jumpCount: 0,
    limit, cap: limit * 4, targetRotations: rotations,
  };
  if (limit > 1) pushTraceEvent(buf, 'start', 0, auditPassword(codes));
  const acceptedPasswords: string[] = [];
  for (let r = 1; r <= rotations; r += 1) acceptedPasswords.push(stepUntilAccepted(codes, r, buf).password);
  const indices = sampleTraceIndices(buf.events.length, limit);
  const steps = Object.freeze(indices.map((rawIdx, stepIndex) => Object.freeze({ ...buf.events[rawIdx]!, stepIndex })));
  return Object.freeze({
    finalPassword: acceptedPasswords[acceptedPasswords.length - 1]!,
    acceptedPasswords: Object.freeze(acceptedPasswords),
    totalCandidatesChecked: buf.candidatesChecked,
    totalSkippedByJump: buf.totalSkippedByJump,
    steps,
  });
}
