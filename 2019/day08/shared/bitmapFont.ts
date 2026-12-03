import {
  CANONICAL_GLYPH_LOOKUP,
  decodeGlyphMask,
  formatGlyphMask,
  GLYPH_HEIGHT,
  GLYPH_WIDTH,
} from '../../../shared/core';
import { type CompositeImage, type ImageDimensions, PIXEL_TRANSPARENT, PIXEL_WHITE } from './imageModels';

export {
  buildGlyphLookup,
  CANONICAL_GLYPHS,
  decodeGlyphMask,
  formatGlyphMask,
  GLYPH_BIT_COUNT,
  GLYPH_HEIGHT,
  GLYPH_WIDTH,
  MAX_GLYPH_MASK,
  packGlyphMask,
  type GlyphTemplate,
} from '../../../shared/core';

export function isFontCompatible(dimensions: ImageDimensions): boolean {
  return dimensions.height === GLYPH_HEIGHT && dimensions.width % GLYPH_WIDTH === 0;
}

function extractSlotMask(composite: CompositeImage, slot: number): number | null {
  let mask = 0;
  const baseCol = slot * GLYPH_WIDTH;
  for (let row = 0; row < GLYPH_HEIGHT; row += 1) {
    for (let col = 0; col < GLYPH_WIDTH; col += 1) {
      const pixel = composite.pixelAt(row, baseCol + col);
      if (pixel === PIXEL_TRANSPARENT) return null;
      if (pixel === PIXEL_WHITE) mask |= 1 << (row * GLYPH_WIDTH + col);
    }
  }
  return mask;
}

export function decodeCompositeMessage(composite: CompositeImage): string {
  if (!isFontCompatible(composite.dimensions)) {
    throw new RangeError(`Dimensions ${composite.dimensions.width}x${composite.dimensions.height} are not 5x6 font compatible`);
  }
  const slots = composite.dimensions.width / GLYPH_WIDTH;
  let message = '';
  for (let slot = 0; slot < slots; slot += 1) {
    const mask = extractSlotMask(composite, slot);
    if (mask === null) throw new Error(`Slot ${slot} still contains transparent pixels`);
    const letter = decodeGlyphMask(mask, CANONICAL_GLYPH_LOOKUP);
    if (letter === null) throw new Error(`Unrecognized glyph at slot ${slot}:\n${formatGlyphMask(mask)}`);
    message += letter;
  }
  return message;
}

export function tryDecodeComposite(composite: CompositeImage): readonly (string | null)[] | null {
  if (!isFontCompatible(composite.dimensions)) return null;
  const slots = composite.dimensions.width / GLYPH_WIDTH;
  const decoded: (string | null)[] = [];
  for (let slot = 0; slot < slots; slot += 1) {
    const mask = extractSlotMask(composite, slot);
    decoded.push(mask === null ? null : decodeGlyphMask(mask, CANONICAL_GLYPH_LOOKUP));
  }
  return Object.freeze(decoded);
}
