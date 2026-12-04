import type { DeliveryInput } from './types';

const VALID_MOVES = /^[<>^v]+$/;

/** Parses direction arrows (`^`, `v`, `<`, `>`) after trimming outer whitespace. */
export function parseDeliveryMoves(raw: string): DeliveryInput {
  const moves = raw.trim();
  if (moves.length === 0) {
    throw new Error('Delivery input must not be empty');
  }
  if (!VALID_MOVES.test(moves)) {
    throw new Error('Invalid delivery move: only "^", "v", "<", and ">" are allowed');
  }
  return Object.freeze({ moves });
}
