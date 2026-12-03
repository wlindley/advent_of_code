import { describe, expect, it } from 'vitest';
import {
  ALIGNMENT_TIME_POLICY,
  DEFAULT_MAX_TRACE_STEPS,
  EXAMPLE_PART1_ANSWER,
  EXAMPLE_PART2_ANSWER,
  EXAMPLE_STARS_INPUT,
  SKY_MESSAGE_POLICY,
  StarField,
  StarsAlignSolver,
  TALL_GLYPH_TEMPLATES,
  decodeSkyMessage,
  findAlignmentTime,
  parseStarField,
  renderAlignedGrid,
  traceStarAlignment,
  type StarPoint,
} from './index';

function synthesizeStarField(text: string, alignedTime: number, height: number): StarField {
  const glyphByLetter = new Map(
    TALL_GLYPH_TEMPLATES.filter((g) => g.rows.length === height).map((g) => [g.letter, g.rows]),
  );
  const stars: StarPoint[] = [];
  let offsetX = 0;
  for (const ch of text) {
    const rows = glyphByLetter.get(ch)!;
    for (let y = 0; y < rows.length; y += 1) {
      const row = rows[y]!;
      for (let x = 0; x < row.length; x += 1) {
        if (row[x] === '#') {
          const vx = ((x + y + stars.length) % 5) - 2;
          const vy = ((x * 2 + y) % 5) - 2;
          const ax = offsetX + x;
          stars.push({ x: ax - vx * alignedTime, y: y - vy * alignedTime, vx, vy });
        }
      }
    }
    offsetX += rows[0]!.length + 2;
  }
  return new StarField(stars);
}

describe('2018 Day 10 shared stars alignment & OCR', () => {
  it('solves the official 31-star example to HI at t = 3', () => {
    const field = parseStarField(EXAMPLE_STARS_INPUT);
    expect(field.count).toBe(31);
    expect(field.stars).toHaveLength(31);
    expect(findAlignmentTime(field)).toBe(Number(EXAMPLE_PART2_ANSWER));
    const grid = renderAlignedGrid(field, 3);
    expect(decodeSkyMessage(grid)).toBe(EXAMPLE_PART1_ANSWER);

    const part1 = new StarsAlignSolver(SKY_MESSAGE_POLICY);
    const part2 = new StarsAlignSolver(ALIGNMENT_TIME_POLICY);
    expect(part1.mode).toBe('message');
    expect(part1.policyLabel).toContain('Message');
    expect(part1.solve(field)).toBe('HI');
    expect(part2.mode).toBe('seconds');
    expect(part2.solve(field)).toBe(3);
    expect(part2.trace(field, { maxSteps: 5 })).toHaveLength(5);
  });

  it('round-trips every 6x10 canonical glyph at t = 12345 via ternary search and OCR', () => {
    for (const word of ['ABCEFGH', 'JKLNPRXZ']) {
      const field = synthesizeStarField(word, 12345, 10);
      const t = findAlignmentTime(field);
      expect(t).toBe(12345);
      expect(decodeSkyMessage(renderAlignedGrid(field, t))).toBe(word);
    }
  });

  it('handles t = 0 immediately aligned stars, intermediate t = 7, and bracket cap', () => {
    const atZero = synthesizeStarField('HI', 0, 8);
    expect(findAlignmentTime(atZero)).toBe(0);
    const zeroFrames = traceStarAlignment(atZero, DEFAULT_MAX_TRACE_STEPS);
    expect(zeroFrames.map((f) => f.time)).toEqual([0, 1]);
    expect(zeroFrames[0]?.isAligned).toBe(true);
    expect(zeroFrames[0]?.decodedMessage).toBe('HI');
    expect(zeroFrames[1]?.isAligned).toBe(false);
    expect(zeroFrames[1]?.decodedMessage).toBeNull();

    const atSeven = synthesizeStarField('AZ', 7, 10);
    expect(findAlignmentTime(atSeven)).toBe(7);
    const sevenFrames = traceStarAlignment(atSeven, DEFAULT_MAX_TRACE_STEPS);
    expect(sevenFrames[0]?.time).toBe(0);
    expect(sevenFrames.at(-1)?.time).toBe(12);
    expect(sevenFrames.some((f) => f.time === 7 && f.isAligned)).toBe(true);

    const huge = new StarField([
      { x: 0, y: 0, vx: 1, vy: 0 },
      { x: 10_000_000_000, y: 0, vx: -1, vy: 0 },
    ]);
    expect(findAlignmentTime(huge)).toBe(1_000_000_000);
  });

  it('bounds traces and guarantees alignedTime inclusion even on small maxSteps', () => {
    const field = synthesizeStarField('RZ', 17, 10);
    const sampled = traceStarAlignment(field, 4);
    expect(sampled).toHaveLength(4);
    expect(sampled.some((f) => f.time === 17 && f.isAligned && f.decodedMessage === 'RZ')).toBe(true);

    const single = traceStarAlignment(field, 1);
    expect(single).toHaveLength(1);
    expect(single[0]?.time).toBe(17);
    expect(single[0]?.isAligned).toBe(true);

    const solver = new StarsAlignSolver(SKY_MESSAGE_POLICY);
    expect(solver.trace(field).length).toBeGreaterThan(1);
    expect(solver.trace(field, { maxSteps: 5 })).toHaveLength(5);
    expect(() => solver.trace(field, { maxSteps: 0 })).toThrow(RangeError);
  });

  it('trims top/bottom empty rows per band and rejects invalid inputs and unknown glyphs', () => {
    const paddedH = [
      '.....',
      '#...#',
      '#...#',
      '#...#',
      '#####',
      '#...#',
      '#...#',
      '#...#',
      '#...#',
      '.....',
    ];
    expect(decodeSkyMessage(paddedH)).toBe('H');
    expect(() => new StarField([])).toThrow(RangeError);
    expect(() => parseStarField('')).toThrow(RangeError);
    expect(() => parseStarField('  \n  ')).toThrow(RangeError);
    expect(() => parseStarField('position=<1, 2> bad=<3, 4>')).toThrow(SyntaxError);
    expect(() => decodeSkyMessage([])).toThrow(RangeError);
    expect(() => decodeSkyMessage([''])).toThrow(RangeError);
    expect(() => decodeSkyMessage(['....', '....'])).toThrow(RangeError);
    expect(() => decodeSkyMessage(['.#.', '#.#', '.#.'])).toThrow(RangeError);
  });
});
