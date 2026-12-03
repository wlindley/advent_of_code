import {
  CANONICAL_GLYPH_LOOKUP,
  GLYPH_HEIGHT,
  tryDecodeBitmapGrid,
  type GlyphTemplate,
} from '../../../shared/core';
import { panelKey, type GridPoint } from './robotModels';

export { CANONICAL_GLYPHS, GLYPH_HEIGHT, GLYPH_WIDTH } from '../../../shared/core';

/** Immutable 5x6 bitmap template for an uppercase AoC Space Image glyph. */
export type GlyphDefinition = GlyphTemplate;

/** Decodes a 6-row hull registration identifier from white panel coordinates. */
export function decodeHullRegistration(whitePanels: readonly GridPoint[]): string {
  if (whitePanels.length === 0) {
    throw new Error('Cannot decode hull registration from empty white panels');
  }
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  const whiteSet = new Set<string>();
  for (const pt of whitePanels) {
    minX = Math.min(minX, pt.x);
    maxX = Math.max(maxX, pt.x);
    minY = Math.min(minY, pt.y);
    maxY = Math.max(maxY, pt.y);
    whiteSet.add(panelKey(pt.x, pt.y));
  }
  const height = maxY - minY + 1;
  if (height !== GLYPH_HEIGHT) {
    throw new RangeError(`White panel height must be ${GLYPH_HEIGHT}, got ${height}`);
  }
  const decoded = tryDecodeBitmapGrid(
    minX,
    maxX,
    minY,
    (x, y) => whiteSet.has(panelKey(x, y)),
    CANONICAL_GLYPH_LOOKUP,
  );
  if (decoded === null) {
    throw new Error('Unrecognized 5x6 AoC glyphs in white panels');
  }
  return decoded;
}

/** Attempts to decode a hull registration identifier, returning null if unrecognized. */
export function tryDecodeHullRegistration(whitePanels: readonly GridPoint[]): string | null {
  try {
    return decodeHullRegistration(whitePanels);
  } catch {
    return null;
  }
}
