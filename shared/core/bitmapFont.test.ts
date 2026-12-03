import { describe, expect, it } from 'vitest';
import {
  buildGlyphLookup,
  CANONICAL_GLYPH_LOOKUP,
  CANONICAL_GLYPHS,
  decodeCanonicalGlyph,
  decodeGlyphMask,
  extractGlyphMask,
  formatGlyphMask,
  GLYPH_BIT_COUNT,
  GLYPH_HEIGHT,
  GLYPH_WIDTH,
  MAX_GLYPH_MASK,
  packGlyphMask,
  tryDecodeBitmapGrid,
  type GlyphTemplate,
} from './index';

function buildPixelSet(glyphs: readonly GlyphTemplate[], offsetX: number, offsetY: number): Set<string> {
  const pixels = new Set<string>();
  for (let slot = 0; slot < glyphs.length; slot += 1) {
    const rows = glyphs[slot]!.rows;
    for (let r = 0; r < rows.length; r += 1) {
      for (let c = 0; c < rows[r]!.length; c += 1) {
        if (rows[r]![c] === '#') {
          pixels.add(`${offsetX + slot * GLYPH_WIDTH + c},${offsetY + r}`);
        }
      }
    }
  }
  return pixels;
}

describe('shared bitmapFont constants & masks', () => {
  it('exposes deep-frozen canonical 5x6 templates and round-trips every glyph', () => {
    expect(GLYPH_WIDTH).toBe(5);
    expect(GLYPH_HEIGHT).toBe(6);
    expect(GLYPH_BIT_COUNT).toBe(30);
    expect(MAX_GLYPH_MASK).toBe((1 << 30) - 1);
    expect(CANONICAL_GLYPHS).toHaveLength(20);
    expect(Object.isFrozen(CANONICAL_GLYPHS)).toBe(true);
    expect(Object.isFrozen(CANONICAL_GLYPHS[0])).toBe(true);
    expect(Object.isFrozen(CANONICAL_GLYPHS[0]!.rows)).toBe(true);

    const lookup = buildGlyphLookup(CANONICAL_GLYPHS);
    expect(lookup.size).toBe(CANONICAL_GLYPHS.length);
    for (const template of CANONICAL_GLYPHS) {
      const mask = packGlyphMask(template.rows);
      expect(formatGlyphMask(mask)).toBe(template.rows.join('\n'));
      expect(decodeGlyphMask(mask, lookup)).toBe(template.letter);
      expect(decodeCanonicalGlyph(mask)).toBe(template.letter);
    }
    expect(decodeCanonicalGlyph(0)).toBeNull();
    expect(decodeGlyphMask(MAX_GLYPH_MASK, CANONICAL_GLYPH_LOOKUP)).toBeNull();
  });

  it('rejects malformed rows, invalid masks, bad letters, and duplicate masks', () => {
    expect(() => packGlyphMask(['.....'])).toThrow(/6 rows/i);
    expect(() =>
      packGlyphMask(['....', '....', '....', '....', '....', '....']),
    ).toThrow(/5 columns/i);
    expect(() =>
      packGlyphMask(['....?', '.....', '.....', '.....', '.....', '.....']),
    ).toThrow(/invalid pixel/i);

    for (const badMask of [-1, MAX_GLYPH_MASK + 1, 1.5, Number.NaN]) {
      expect(() => formatGlyphMask(badMask)).toThrow(RangeError);
      expect(() => decodeCanonicalGlyph(badMask)).toThrow(RangeError);
    }

    const rows = CANONICAL_GLYPHS[0]!.rows;
    expect(() => buildGlyphLookup([{ letter: 'a', rows }])).toThrow(/letter/i);
    expect(() => buildGlyphLookup([{ letter: 'AB', rows }])).toThrow(/letter/i);
    expect(() =>
      buildGlyphLookup([
        { letter: 'A', rows },
        { letter: 'Z', rows },
      ]),
    ).toThrow(/duplicate/i);
  });

  it('extracts glyph masks and decodes sparse grids with minX and minX - 1 origins', () => {
    const centeredI = CANONICAL_GLYPHS.find((g) => g.letter === 'I' && g.rows[0] === '.###.')!;
    const glyphA = CANONICAL_GLYPHS.find((g) => g.letter === 'A')!;
    const pixels = buildPixelSet([centeredI, glyphA], 10, -4);
    const hasPixel = (x: number, y: number): boolean => pixels.has(`${x},${y}`);

    expect(extractGlyphMask(10, -4, hasPixel)).toBe(packGlyphMask(centeredI.rows));
    expect(tryDecodeBitmapGrid(10, 18, -4, hasPixel, CANONICAL_GLYPH_LOOKUP)).toBe('IA');
    // Tight minX for centered I is 11 (col 0 is blank), triggering the minX - 1 fallback.
    expect(tryDecodeBitmapGrid(11, 18, -4, hasPixel, CANONICAL_GLYPH_LOOKUP)).toBe('IA');

    expect(tryDecodeBitmapGrid(5, 4, 0, hasPixel, CANONICAL_GLYPH_LOOKUP)).toBeNull();
    expect(tryDecodeBitmapGrid(0, 4, 0, () => false, CANONICAL_GLYPH_LOOKUP)).toBeNull();
  });
});
