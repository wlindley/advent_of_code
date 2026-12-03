import {
  buildGlyphLookup,
  CANONICAL_GLYPHS as SHARED_CANONICAL_GLYPHS,
  decodeGlyphMask as decodeSharedGlyphMask,
  type GlyphTemplate,
} from '../../../../shared/core';

export {
  buildGlyphLookup,
  formatGlyphMask,
  GLYPH_BIT_COUNT,
  GLYPH_WIDTH,
  MAX_GLYPH_MASK,
  packGlyphMask,
  type GlyphTemplate,
} from '../../../../shared/core';

/** Number of letter slots across the 40-column CRT screen. */
export const GLYPH_COUNT = 8;

/** Deep-frozen canonical Advent of Code 2022 5x6 uppercase CRT font templates (19 glyphs). */
export const CANONICAL_GLYPHS: readonly GlyphTemplate[] = Object.freeze(
  SHARED_CANONICAL_GLYPHS.filter((g) => !(g.letter === 'S' && g.rows[2] === '.##..')),
);

const GLYPH_LOOKUP = buildGlyphLookup(CANONICAL_GLYPHS);

/** Decodes a validated 30-bit glyph mask into an uppercase letter, or `null` if unknown. */
export function decodeGlyphMask(mask: number): string | null {
  return decodeSharedGlyphMask(mask, GLYPH_LOOKUP);
}
