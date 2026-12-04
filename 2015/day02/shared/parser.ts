import { GiftBox, type GiftOrderInput } from './types';

const BOX_DIMENSIONS_RE = /^(\d+)x(\d+)x(\d+)$/;

/** Parses newline-delimited `LxWxH` present dimensions into a frozen GiftOrderInput. */
export function parseGiftBoxes(raw: string): GiftOrderInput {
  const lines = raw.split(/\r?\n/);
  const boxes: GiftBox[] = [];

  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i]!.trim();
    if (trimmed.length === 0) continue;

    const match = BOX_DIMENSIONS_RE.exec(trimmed);
    if (!match) {
      throw new Error(`Invalid box dimensions on line ${i + 1}: "${trimmed}"`);
    }

    boxes.push(new GiftBox(Number(match[1]!), Number(match[2]!), Number(match[3]!)));
  }

  if (boxes.length === 0) {
    throw new Error('Gift order input must contain at least one box');
  }

  return Object.freeze({ boxes: Object.freeze(boxes) });
}
