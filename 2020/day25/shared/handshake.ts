import { modInverseBigInt, sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import {
  DEFAULT_MAX_TRACE_STEPS,
  HANDSHAKE_MODULUS,
  INITIAL_SUBJECT,
  HandshakeKeys,
  type HandshakeResult,
  type HandshakeTraceFrame,
  type HandshakeTracePhase,
} from './types';

type RawFrame = Omit<HandshakeTraceFrame, 'stepIndex' | 'totalSteps'>;

/** Exact modular exponentiation `(base^exponent) mod modulus` via binary squaring in BigInt. */
export function modPow(base: number, exponent: number, modulus: number): number {
  if (!Number.isSafeInteger(exponent) || exponent < 0) {
    throw new RangeError(`exponent must be a non-negative safe integer, got ${exponent}`);
  }
  if (!Number.isSafeInteger(modulus) || modulus <= 1) {
    throw new RangeError(`modulus must be a safe integer > 1, got ${modulus}`);
  }
  const mod = BigInt(modulus);
  let acc = 1n;
  let factor = ((BigInt(base) % mod) + mod) % mod;
  let exp = BigInt(exponent);
  while (exp > 0n) {
    if ((exp & 1n) === 1n) acc = (acc * factor) % mod;
    factor = (factor * factor) % mod;
    exp >>= 1n;
  }
  return Number(acc);
}

function buildBabyStepTable(base: number, stride: number, modulus: number): ReadonlyMap<number, number> {
  const table = new Map<number, number>();
  let value = 1;
  for (let j = 0; j < stride; j += 1) {
    if (!table.has(value)) table.set(value, j);
    value = (value * base) % modulus;
  }
  return table;
}

function searchGiantSteps(
  target: number,
  stride: number,
  giantFactor: number,
  modulus: number,
  babySteps: ReadonlyMap<number, number>,
): number {
  let gamma = target % modulus;
  for (let i = 0; i <= stride; i += 1) {
    const baby = babySteps.get(gamma);
    if (baby !== undefined) return i * stride + baby;
    gamma = (gamma * giantFactor) % modulus;
  }
  throw new RangeError(`No discrete logarithm found for target ${target} mod ${modulus}`);
}

/** Finds the smallest non-negative `e` such that `base^e ≡ target (mod modulus)` via BSGS. */
export function findDiscreteLog(base: number, target: number, modulus: number): number {
  const stride = Math.ceil(Math.sqrt(modulus));
  const babySteps = buildBabyStepTable(base, stride, modulus);
  const invBase = Number(modInverseBigInt(BigInt(base), BigInt(modulus)));
  const giantFactor = modPow(invBase, stride, modulus);
  return searchGiantSteps(target, stride, giantFactor, modulus, babySteps);
}

/** Recovers both secret loop sizes via shared-table BSGS and derives the shared encryption key. */
export function solveHandshake(keys: HandshakeKeys): HandshakeResult {
  const stride = Math.ceil(Math.sqrt(HANDSHAKE_MODULUS));
  const babySteps = buildBabyStepTable(INITIAL_SUBJECT, stride, HANDSHAKE_MODULUS);
  const invBase = Number(modInverseBigInt(BigInt(INITIAL_SUBJECT), BigInt(HANDSHAKE_MODULUS)));
  const giantFactor = modPow(invBase, stride, HANDSHAKE_MODULUS);
  const cardLoopSize = searchGiantSteps(keys.cardPublicKey, stride, giantFactor, HANDSHAKE_MODULUS, babySteps);
  const doorLoopSize = searchGiantSteps(keys.doorPublicKey, stride, giantFactor, HANDSHAKE_MODULUS, babySteps);
  const encryptionKey = modPow(keys.doorPublicKey, cardLoopSize, HANDSHAKE_MODULUS);
  return Object.freeze({ cardLoopSize, doorLoopSize, encryptionKey });
}

function appendBabyFrames(out: RawFrame[], stride: number): void {
  for (const j of sampleTraceIndices(stride, 12)) {
    out.push({
      phase: 'baby',
      exponent: j,
      value: modPow(INITIAL_SUBJECT, j, HANDSHAKE_MODULUS),
      cardLoopSize: null,
      doorLoopSize: null,
      encryptionKey: null,
      bsgsStride: stride,
    });
  }
}

function appendGiantFrames(
  out: RawFrame[],
  phase: Extract<HandshakeTracePhase, 'giant-card' | 'giant-door'>,
  loopSize: number,
  knownCardLoop: number | null,
  stride: number,
): void {
  const giants = Math.floor(loopSize / stride);
  for (const i of sampleTraceIndices(giants + 1, 12)) {
    const done = i === giants;
    const exp = done ? loopSize : i * stride;
    out.push({
      phase,
      exponent: exp,
      value: modPow(INITIAL_SUBJECT, exp, HANDSHAKE_MODULUS),
      cardLoopSize: phase === 'giant-card' ? (done ? loopSize : null) : knownCardLoop,
      doorLoopSize: phase === 'giant-door' && done ? loopSize : null,
      encryptionKey: null,
      bsgsStride: stride,
    });
  }
}

function appendDeriveFrames(out: RawFrame[], keys: HandshakeKeys, result: HandshakeResult, stride: number): void {
  const samples = sampleTraceIndices(result.cardLoopSize + 1, 12);
  for (let idx = 0; idx < samples.length; idx += 1) {
    const exp = samples[idx]!;
    const done = idx === samples.length - 1;
    out.push({
      phase: 'derive',
      exponent: exp,
      value: modPow(keys.doorPublicKey, exp, HANDSHAKE_MODULUS),
      cardLoopSize: result.cardLoopSize,
      doorLoopSize: result.doorLoopSize,
      encryptionKey: done ? result.encryptionKey : null,
      bsgsStride: stride,
    });
  }
}

/** Emits a bounded multi-phase trace of BSGS baby steps, giant steps, and key derivation. */
export function traceHandshake(keys: HandshakeKeys, maxSteps: number | undefined): readonly HandshakeTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const result = solveHandshake(keys);
  const stride = Math.ceil(Math.sqrt(HANDSHAKE_MODULUS));
  const raw: RawFrame[] = [];
  appendBabyFrames(raw, stride);
  appendGiantFrames(raw, 'giant-card', result.cardLoopSize, null, stride);
  appendGiantFrames(raw, 'giant-door', result.doorLoopSize, result.cardLoopSize, stride);
  appendDeriveFrames(raw, keys, result, stride);
  const allFrames = raw.map((f, idx) => Object.freeze({ ...f, stepIndex: idx, totalSteps: raw.length }));
  const indices = sampleTraceIndices(allFrames.length, limit);
  return Object.freeze(indices.map((i) => allFrames[i]!));
}
