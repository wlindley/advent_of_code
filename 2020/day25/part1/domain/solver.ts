import type { PuzzleSolver, TraceOptions } from '../../../../shared/core';
import {
  HandshakeKeys,
  parseHandshakeKeys,
  solveHandshake,
  traceHandshake,
  type HandshakeTraceFrame,
} from '../../shared';

/** AoC 2020 Day 25 Part 1 solver (Combo Breaker Diffie-Hellman handshake). */
export const solver: Required<PuzzleSolver<HandshakeKeys, number, HandshakeTraceFrame>> = Object.freeze({
  parse: parseHandshakeKeys,
  solve: (keys: HandshakeKeys): number => solveHandshake(keys).encryptionKey,
  trace: (keys: HandshakeKeys, options?: TraceOptions): readonly HandshakeTraceFrame[] =>
    traceHandshake(keys, options?.maxSteps),
});
