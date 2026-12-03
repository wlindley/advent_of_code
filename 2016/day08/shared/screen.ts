import {
  decodeCanonicalGlyph, extractGlyphMask, formatGlyphMask, GLYPH_HEIGHT, GLYPH_WIDTH,
  sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions,
} from '../../../shared/core';
import { parseScreenInstructions } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS, type DisplayMode, type DisplayReadoutPolicy,
  type DisplayScreen, type DisplayTraceFrame, type ScreenInstruction,
} from './types';

function validateDimension(value: number, label: string): number {
  if (!Number.isInteger(value) || value < 1) {
    throw new RangeError(`${label} must be an integer >= 1, got ${value}`);
  }
  return value;
}

function applyRect(pixels: Uint8Array, sw: number, sh: number, w: number, h: number): void {
  if (w < 1 || w > sw || h < 1 || h > sh) {
    throw new RangeError(`rect ${w}x${h} exceeds ${sw}x${sh}`);
  }
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) pixels[y * sw + x] = 1;
  }
}

function applyRotateRow(pixels: Uint8Array, sw: number, sh: number, row: number, amount: number): void {
  if (row < 0 || row >= sh || amount < 0) {
    throw new RangeError(`Invalid rotate row y=${row} by ${amount}`);
  }
  const shift = amount % sw;
  if (shift === 0) return;
  const start = row * sw;
  const snapshot = pixels.slice(start, start + sw);
  for (let x = 0; x < sw; x += 1) pixels[start + ((x + shift) % sw)] = snapshot[x]!;
}

function applyRotateColumn(pixels: Uint8Array, sw: number, sh: number, col: number, amount: number): void {
  if (col < 0 || col >= sw || amount < 0) {
    throw new RangeError(`Invalid rotate column x=${col} by ${amount}`);
  }
  const shift = amount % sh;
  if (shift === 0) return;
  const snapshot = new Uint8Array(sh);
  for (let y = 0; y < sh; y += 1) snapshot[y] = pixels[y * sw + col]!;
  for (let y = 0; y < sh; y += 1) pixels[((y + shift) % sh) * sw + col] = snapshot[y]!;
}

function applyInstruction(pixels: Uint8Array, sw: number, sh: number, op: ScreenInstruction): void {
  if (op.kind === 'rect') applyRect(pixels, sw, sh, op.width, op.height);
  else if (op.kind === 'rotate-row') applyRotateRow(pixels, sw, sh, op.row, op.amount);
  else applyRotateColumn(pixels, sw, sh, op.column, op.amount);
}

function countLitPixels(pixels: Uint8Array): number {
  let count = 0;
  for (let i = 0; i < pixels.length; i += 1) count += pixels[i]!;
  return count;
}

function formatScreenRows(pixels: Uint8Array, width: number, height: number): readonly string[] {
  const rows: string[] = [];
  for (let y = 0; y < height; y += 1) {
    let line = '';
    const rowOffset = y * width;
    for (let x = 0; x < width; x += 1) line += pixels[rowOffset + x] === 1 ? '#' : '.';
    rows.push(line);
  }
  return Object.freeze(rows);
}

function extractCellMask(pixels: Uint8Array, width: number, slot: number): number {
  return extractGlyphMask(slot * GLYPH_WIDTH, 0, (x, y) => pixels[y * width + x] === 1);
}

function buildDecodedPreview(pixels: Uint8Array, width: number, height: number): string | null {
  if (height !== GLYPH_HEIGHT || width % GLYPH_WIDTH !== 0) return null;
  const slots = width / GLYPH_WIDTH;
  let preview = '';
  for (let slot = 0; slot < slots; slot += 1) {
    const mask = extractCellMask(pixels, width, slot);
    preview += mask === 0 ? ' ' : (decodeCanonicalGlyph(mask) ?? '?');
  }
  return preview;
}

function createTraceFrame(
  step: number, totalInstructions: number, instruction: ScreenInstruction | null,
  pixels: Uint8Array, width: number, height: number,
): DisplayTraceFrame {
  return Object.freeze({
    step, totalInstructions, instruction,
    rows: formatScreenRows(pixels, width, height),
    litCount: countLitPixels(pixels),
    decodedPreview: buildDecodedPreview(pixels, width, height),
  });
}

function decodeScreenCode(screen: DisplayScreen): string {
  if (screen.height !== GLYPH_HEIGHT) {
    throw new RangeError(`Expected display height ${GLYPH_HEIGHT}, got ${screen.height}`);
  }
  if (screen.width % GLYPH_WIDTH !== 0) {
    throw new RangeError(`Display width ${screen.width} must be a multiple of ${GLYPH_WIDTH}`);
  }
  const slots = screen.width / GLYPH_WIDTH;
  let code = '';
  for (let slot = 0; slot < slots; slot += 1) {
    const mask = extractCellMask(screen.pixels, screen.width, slot);
    if (mask === 0) continue;
    const letter = decodeCanonicalGlyph(mask);
    if (letter === null) {
      throw new Error(`Unrecognized glyph at slot ${slot}:\n${formatGlyphMask(mask)}`);
    }
    code += letter;
  }
  if (code.length === 0) throw new Error('Display is blank: no lit glyphs to decode');
  return code;
}

/** Part 1 readout policy counting total lit pixels on the LCD screen. */
export const LIT_PIXEL_COUNT_POLICY: DisplayReadoutPolicy<number> = Object.freeze({
  mode: 'lit-count',
  read: (screen: DisplayScreen) => countLitPixels(screen.pixels),
});

/** Part 2 readout policy decoding 5x6 canonical AoC bitmap glyphs from the LCD screen. */
export const DECODED_CODE_POLICY: DisplayReadoutPolicy<string> = Object.freeze({
  mode: 'decode-code',
  read: decodeScreenCode,
});

/** Policy-parameterized tiny LCD display simulator for AoC 2016 Day 8. */
export class TwoFactorDisplaySolver<TAnswer>
  implements PuzzleSolver<readonly ScreenInstruction[], TAnswer, DisplayTraceFrame>
{
  private readonly policy: DisplayReadoutPolicy<TAnswer>;
  private readonly screenWidth: number;
  private readonly screenHeight: number;

  constructor(policy: DisplayReadoutPolicy<TAnswer>, width: number, height: number) {
    this.policy = policy;
    this.screenWidth = validateDimension(width, 'width');
    this.screenHeight = validateDimension(height, 'height');
  }

  get mode(): DisplayMode { return this.policy.mode; }
  get width(): number { return this.screenWidth; }
  get height(): number { return this.screenHeight; }

  parse(rawInput: string): readonly ScreenInstruction[] {
    return parseScreenInstructions(rawInput);
  }

  solve(instructions: readonly ScreenInstruction[]): TAnswer {
    const pixels = new Uint8Array(this.screenWidth * this.screenHeight);
    for (const op of instructions) applyInstruction(pixels, this.screenWidth, this.screenHeight, op);
    return this.policy.read(Object.freeze({ width: this.screenWidth, height: this.screenHeight, pixels }));
  }

  trace(instructions: readonly ScreenInstruction[], options?: TraceOptions): readonly DisplayTraceFrame[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const sampled = new Set(sampleTraceIndices(instructions.length + 1, maxSteps));
    const pixels = new Uint8Array(this.screenWidth * this.screenHeight);
    const frames: DisplayTraceFrame[] = [];
    if (sampled.has(0)) frames.push(createTraceFrame(0, instructions.length, null, pixels, this.screenWidth, this.screenHeight));
    for (let i = 0; i < instructions.length; i += 1) {
      const op = instructions[i]!;
      applyInstruction(pixels, this.screenWidth, this.screenHeight, op);
      if (sampled.has(i + 1)) frames.push(createTraceFrame(i + 1, instructions.length, op, pixels, this.screenWidth, this.screenHeight));
    }
    return Object.freeze(frames);
  }
}
