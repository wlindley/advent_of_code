export const HANDSHAKE_MODULUS = 20_201_227;
export const INITIAL_SUBJECT = 7;
export const DEFAULT_MAX_TRACE_STEPS = 48;

export const EXAMPLE_HANDSHAKE_INPUT = '5764801\n17807724';
export const EXAMPLE_PART1_ANSWER = '14897079';

export type HandshakeTracePhase = 'baby' | 'giant-card' | 'giant-door' | 'derive';

export interface HandshakeResult {
  readonly cardLoopSize: number;
  readonly doorLoopSize: number;
  readonly encryptionKey: number;
}

export interface HandshakeTraceFrame {
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly phase: HandshakeTracePhase;
  readonly exponent: number;
  readonly value: number;
  readonly cardLoopSize: number | null;
  readonly doorLoopSize: number | null;
  readonly encryptionKey: number | null;
  readonly bsgsStride: number;
}

function assertValidPublicKey(value: number, label: string): void {
  if (!Number.isSafeInteger(value) || value < 1 || value >= HANDSHAKE_MODULUS) {
    throw new RangeError(`${label} must be an integer in [1, ${HANDSHAKE_MODULUS - 1}], got ${value}`);
  }
}

/** Immutable pair of RFID card and hotel door public keys modulo 20201227. */
export class HandshakeKeys {
  readonly cardPublicKey: number;
  readonly doorPublicKey: number;

  constructor(cardPublicKey: number, doorPublicKey: number) {
    assertValidPublicKey(cardPublicKey, 'cardPublicKey');
    assertValidPublicKey(doorPublicKey, 'doorPublicKey');
    this.cardPublicKey = cardPublicKey;
    this.doorPublicKey = doorPublicKey;
    Object.freeze(this);
  }
}
