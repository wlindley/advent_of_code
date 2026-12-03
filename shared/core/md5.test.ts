import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  md5AsciiSingleBlock,
  md5Bytes,
  md5Hex,
  md5WordsToAsciiHex,
  md5WordsToHex,
} from './md5';

const RFC_1321_VECTORS: readonly (readonly [string, string])[] = [
  ['', 'd41d8cd98f00b204e9800998ecf8427e'],
  ['a', '0cc175b9c0f1b6a831c399e269772661'],
  ['abc', '900150983cd24fb0d6963f7d28e17f72'],
  ['message digest', 'f96b697d7cb7938d525a2f31aaf161d0'],
  ['abcdefghijklmnopqrstuvwxyz', 'c3fcd3d76192e4007dfb496cca67e13b'],
  [
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
    'd174ab98d277d9f5a5611c2c9f419d9f',
  ],
  [
    '12345678901234567890123456789012345678901234567890123456789012345678901234567890',
    '57edf4a22be3c955ac49da2e2107b67a',
  ],
];

describe('shared/core/md5', () => {
  it('matches all RFC 1321 test vectors and AoC known MD5 examples', () => {
    for (const [input, expected] of RFC_1321_VECTORS) {
      expect(md5Hex(input)).toBe(expected);
    }
    expect(md5Hex('abc3231929')).toBe('00000155f8105dff7f56ee10fa9b9abd');
    expect(md5Hex('abc5017308')).toBe('000008f82c5b3924a1ecbebf60344e00');
  });

  it('matches node:crypto across block boundaries (0..130 bytes) and UTF-8 input', () => {
    for (const len of [0, 1, 3, 4, 32, 54, 55, 56, 57, 63, 64, 65, 119, 120, 128]) {
      const sample = 'x'.repeat(len);
      const expected = createHash('md5').update(sample, 'utf8').digest('hex');
      expect(md5Hex(sample)).toBe(expected);
    }
    const utf8 = 'héllo 🎄 advent';
    expect(md5Hex(utf8)).toBe(createHash('md5').update(utf8, 'utf8').digest('hex'));
  });

  it('computes single-block ASCII digests into reusable buffers and ASCII hex output', () => {
    const encoder = new TextEncoder();
    const words = new Uint32Array(16);
    const out = new Uint32Array(4);
    const asciiHex = new Uint8Array(32);

    for (const sample of ['', 'a', 'abc3231929', 'b'.repeat(55)]) {
      const bytes = encoder.encode(sample);
      md5AsciiSingleBlock(bytes, bytes.length, words, out);
      const hex = md5WordsToHex(out);
      expect(hex).toBe(md5Hex(sample));

      md5WordsToAsciiHex(out, asciiHex);
      expect(new TextDecoder().decode(asciiHex)).toBe(hex);
    }

    const bytes5 = encoder.encode('abc3231929');
    md5AsciiSingleBlock(bytes5, bytes5.length, words, out);
    expect((out[0]! & 0x00f0ffff) === 0).toBe(true);
    expect((out[0]! >>> 16) & 0x0f).toBe(1);
    expect((out[0]! >>> 28) & 0x0f).toBe(5);
  });

  it('supports md5Bytes directly and validates single-block ASCII length bounds', () => {
    const raw = new Uint8Array([0, 1, 2, 255]);
    const digest = md5Bytes(raw);
    expect(md5WordsToHex(digest)).toBe(createHash('md5').update(raw).digest('hex'));

    const buf = new Uint8Array(64);
    const words = new Uint32Array(16);
    const out = new Uint32Array(4);
    expect(() => md5AsciiSingleBlock(buf, -1, words, out)).toThrow(/single-block/i);
    expect(() => md5AsciiSingleBlock(buf, 56, words, out)).toThrow(/single-block/i);
    expect(() => md5AsciiSingleBlock(buf, 1.5, words, out)).toThrow(/single-block/i);
    expect(() => md5AsciiSingleBlock(new Uint8Array(2), 5, words, out)).toThrow(/buffer/i);
  });
});
