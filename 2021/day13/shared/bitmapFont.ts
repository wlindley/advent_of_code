import {
  CANONICAL_GLYPH_LOOKUP,
  GLYPH_HEIGHT,
  tryDecodeBitmapGrid,
} from '../../../shared/core';
import type { DotSheet } from './models';

export {
  CANONICAL_GLYPHS,
  GLYPH_HEIGHT,
  GLYPH_WIDTH,
  packGlyphMask,
  type GlyphTemplate,
} from '../../../shared/core';

/** Attempts to decode a 6-row `DotSheet` into uppercase letters, returning `null` on mismatch. */
export function tryDecodeDotSheet(sheet: DotSheet): string | null {
  const { minX, maxX, minY, height } = sheet.bounds;
  if (height !== GLYPH_HEIGHT) return null;
  return tryDecodeBitmapGrid(minX, maxX, minY, (x, y) => sheet.hasDot(x, y), CANONICAL_GLYPH_LOOKUP);
}

/** Decodes a 6-row `DotSheet` into uppercase letters or throws a diagnostic error. */
export function decodeDotSheet(sheet: DotSheet): string {
  const decoded = tryDecodeDotSheet(sheet);
  if (decoded === null) {
    throw new Error(`Unable to decode ${sheet.bounds.width}x${sheet.bounds.height} dot sheet:\n${formatDotSheet(sheet)}`);
  }
  return decoded;
}

/** Renders a `DotSheet` inside its tight bounding box using `#` and `.`. */
export function formatDotSheet(sheet: DotSheet): string {
  const { minX, maxX, minY, maxY } = sheet.bounds;
  const lines: string[] = [];
  for (let y = minY; y <= maxY; y += 1) {
    let line = '';
    for (let x = minX; x <= maxX; x += 1) {
      line += sheet.hasDot(x, y) ? '#' : '.';
    }
    lines.push(line);
  }
  return lines.join('\n');
}
