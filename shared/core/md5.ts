const HEX_CHARS = '0123456789abcdef';
const HEX_ASCII = new Uint8Array(16);
for (let i = 0; i < 16; i += 1) {
  HEX_ASCII[i] = HEX_CHARS.charCodeAt(i);
}

const UTF8_ENCODER = new TextEncoder();

function ff(a: number, b: number, c: number, d: number, x: number, s: number, t: number): number {
  const sum = (a + ((b & c) | (~b & d)) + x + t) | 0;
  return (((sum << s) | (sum >>> (32 - s))) + b) | 0;
}

function gg(a: number, b: number, c: number, d: number, x: number, s: number, t: number): number {
  const sum = (a + ((b & d) | (c & ~d)) + x + t) | 0;
  return (((sum << s) | (sum >>> (32 - s))) + b) | 0;
}

function hh(a: number, b: number, c: number, d: number, x: number, s: number, t: number): number {
  const sum = (a + (b ^ c ^ d) + x + t) | 0;
  return (((sum << s) | (sum >>> (32 - s))) + b) | 0;
}

function ii(a: number, b: number, c: number, d: number, x: number, s: number, t: number): number {
  const sum = (a + (c ^ (b | ~d)) + x + t) | 0;
  return (((sum << s) | (sum >>> (32 - s))) + b) | 0;
}

function runRound1(w: Uint32Array, st: Uint32Array): void {
  let a = st[0]! | 0, b = st[1]! | 0, c = st[2]! | 0, d = st[3]! | 0;
  a = ff(a, b, c, d, w[0]!, 7, 0xd76aa478); d = ff(d, a, b, c, w[1]!, 12, 0xe8c7b756);
  c = ff(c, d, a, b, w[2]!, 17, 0x242070db); b = ff(b, c, d, a, w[3]!, 22, 0xc1bdceee);
  a = ff(a, b, c, d, w[4]!, 7, 0xf57c0faf); d = ff(d, a, b, c, w[5]!, 12, 0x4787c62a);
  c = ff(c, d, a, b, w[6]!, 17, 0xa8304613); b = ff(b, c, d, a, w[7]!, 22, 0xfd469501);
  a = ff(a, b, c, d, w[8]!, 7, 0x698098d8); d = ff(d, a, b, c, w[9]!, 12, 0x8b44f7af);
  c = ff(c, d, a, b, w[10]!, 17, 0xffff5bb1); b = ff(b, c, d, a, w[11]!, 22, 0x895cd7be);
  a = ff(a, b, c, d, w[12]!, 7, 0x6b901122); d = ff(d, a, b, c, w[13]!, 12, 0xfd987193);
  c = ff(c, d, a, b, w[14]!, 17, 0xa679438e); b = ff(b, c, d, a, w[15]!, 22, 0x49b40821);
  st[0] = a; st[1] = b; st[2] = c; st[3] = d;
}

function runRound2(w: Uint32Array, st: Uint32Array): void {
  let a = st[0]! | 0, b = st[1]! | 0, c = st[2]! | 0, d = st[3]! | 0;
  a = gg(a, b, c, d, w[1]!, 5, 0xf61e2562); d = gg(d, a, b, c, w[6]!, 9, 0xc040b340);
  c = gg(c, d, a, b, w[11]!, 14, 0x265e5a51); b = gg(b, c, d, a, w[0]!, 20, 0xe9b6c7aa);
  a = gg(a, b, c, d, w[5]!, 5, 0xd62f105d); d = gg(d, a, b, c, w[10]!, 9, 0x02441453);
  c = gg(c, d, a, b, w[15]!, 14, 0xd8a1e681); b = gg(b, c, d, a, w[4]!, 20, 0xe7d3fbc8);
  a = gg(a, b, c, d, w[9]!, 5, 0x21e1cde6); d = gg(d, a, b, c, w[14]!, 9, 0xc33707d6);
  c = gg(c, d, a, b, w[3]!, 14, 0xf4d50d87); b = gg(b, c, d, a, w[8]!, 20, 0x455a14ed);
  a = gg(a, b, c, d, w[13]!, 5, 0xa9e3e905); d = gg(d, a, b, c, w[2]!, 9, 0xfcefa3f8);
  c = gg(c, d, a, b, w[7]!, 14, 0x676f02d9); b = gg(b, c, d, a, w[12]!, 20, 0x8d2a4c8a);
  st[0] = a; st[1] = b; st[2] = c; st[3] = d;
}

function runRound3(w: Uint32Array, st: Uint32Array): void {
  let a = st[0]! | 0, b = st[1]! | 0, c = st[2]! | 0, d = st[3]! | 0;
  a = hh(a, b, c, d, w[5]!, 4, 0xfffa3942); d = hh(d, a, b, c, w[8]!, 11, 0x8771f681);
  c = hh(c, d, a, b, w[11]!, 16, 0x6d9d6122); b = hh(b, c, d, a, w[14]!, 23, 0xfde5380c);
  a = hh(a, b, c, d, w[1]!, 4, 0xa4beea44); d = hh(d, a, b, c, w[4]!, 11, 0x4bdecfa9);
  c = hh(c, d, a, b, w[7]!, 16, 0xf6bb4b60); b = hh(b, c, d, a, w[10]!, 23, 0xbebfbc70);
  a = hh(a, b, c, d, w[13]!, 4, 0x289b7ec6); d = hh(d, a, b, c, w[0]!, 11, 0xeaa127fa);
  c = hh(c, d, a, b, w[3]!, 16, 0xd4ef3085); b = hh(b, c, d, a, w[6]!, 23, 0x04881d05);
  a = hh(a, b, c, d, w[9]!, 4, 0xd9d4d039); d = hh(d, a, b, c, w[12]!, 11, 0xe6db99e5);
  c = hh(c, d, a, b, w[15]!, 16, 0x1fa27cf8); b = hh(b, c, d, a, w[2]!, 23, 0xc4ac5665);
  st[0] = a; st[1] = b; st[2] = c; st[3] = d;
}

function runRound4(w: Uint32Array, st: Uint32Array): void {
  let a = st[0]! | 0, b = st[1]! | 0, c = st[2]! | 0, d = st[3]! | 0;
  a = ii(a, b, c, d, w[0]!, 6, 0xf4292244); d = ii(d, a, b, c, w[7]!, 10, 0x432aff97);
  c = ii(c, d, a, b, w[14]!, 15, 0xab9423a7); b = ii(b, c, d, a, w[5]!, 21, 0xfc93a039);
  a = ii(a, b, c, d, w[12]!, 6, 0x655b59c3); d = ii(d, a, b, c, w[3]!, 10, 0x8f0ccc92);
  c = ii(c, d, a, b, w[10]!, 15, 0xffeff47d); b = ii(b, c, d, a, w[1]!, 21, 0x85845dd1);
  a = ii(a, b, c, d, w[8]!, 6, 0x6fa87e4f); d = ii(d, a, b, c, w[15]!, 10, 0xfe2ce6e0);
  c = ii(c, d, a, b, w[6]!, 15, 0xa3014314); b = ii(b, c, d, a, w[13]!, 21, 0x4e0811a1);
  a = ii(a, b, c, d, w[4]!, 6, 0xf7537e82); d = ii(d, a, b, c, w[11]!, 10, 0xbd3af235);
  c = ii(c, d, a, b, w[2]!, 15, 0x2ad7d2bb); b = ii(b, c, d, a, w[9]!, 21, 0xeb86d391);
  st[0] = a; st[1] = b; st[2] = c; st[3] = d;
}

function compressMd5Block(words: Uint32Array, state: Uint32Array): void {
  const a0 = state[0]! | 0;
  const b0 = state[1]! | 0;
  const c0 = state[2]! | 0;
  const d0 = state[3]! | 0;
  runRound1(words, state);
  runRound2(words, state);
  runRound3(words, state);
  runRound4(words, state);
  state[0] = (state[0]! + a0) >>> 0;
  state[1] = (state[1]! + b0) >>> 0;
  state[2] = (state[2]! + c0) >>> 0;
  state[3] = (state[3]! + d0) >>> 0;
}

function resetMd5State(state: Uint32Array): void {
  state[0] = 0x67452301;
  state[1] = 0xefcdab89;
  state[2] = 0x98badcfe;
  state[3] = 0x10325476;
}

/** Formats a 4-word little-endian MD5 digest as a 32-character lowercase hex string. */
export function md5WordsToHex(state: Uint32Array): string {
  let out = '';
  for (let i = 0; i < 4; i += 1) {
    const word = state[i]!;
    for (let shift = 0; shift < 32; shift += 8) {
      const byte = (word >>> shift) & 0xff;
      out += HEX_CHARS[byte >>> 4]! + HEX_CHARS[byte & 0x0f]!;
    }
  }
  return out;
}

/** Writes a 4-word little-endian MD5 digest as 32 lowercase ASCII hex bytes into `dest`. */
export function md5WordsToAsciiHex(state: Uint32Array, dest: Uint8Array): void {
  let pos = 0;
  for (let i = 0; i < 4; i += 1) {
    const word = state[i]!;
    for (let shift = 0; shift < 32; shift += 8) {
      const byte = (word >>> shift) & 0xff;
      dest[pos] = HEX_ASCII[byte >>> 4]!;
      dest[pos + 1] = HEX_ASCII[byte & 0x0f]!;
      pos += 2;
    }
  }
}

/** Zero-allocation RFC 1321 MD5 fast path for single-block inputs (`0 <= length <= 55`). */
export function md5AsciiSingleBlock(
  bytes: Uint8Array,
  length: number,
  words: Uint32Array,
  out: Uint32Array,
): void {
  if (!Number.isInteger(length) || length < 0 || length > 55) {
    throw new Error(`MD5 single-block fast path requires integer length in 0..55, got ${length}`);
  }
  if (length > bytes.length) {
    throw new Error(`MD5 input length ${length} exceeds buffer length ${bytes.length}`);
  }
  words.fill(0);
  for (let i = 0; i < length; i += 1) {
    words[i >>> 2] = (words[i >>> 2]! | (bytes[i]! << ((i & 3) << 3))) >>> 0;
  }
  words[length >>> 2] = (words[length >>> 2]! | (0x80 << ((length & 3) << 3))) >>> 0;
  words[14] = (length << 3) >>> 0;
  resetMd5State(out);
  compressMd5Block(words, out);
}

/** Computes the 4-word little-endian RFC 1321 MD5 digest of an arbitrary byte buffer. */
export function md5Bytes(bytes: Uint8Array): Uint32Array {
  const paddedLen = (((bytes.length + 8) >>> 6) + 1) << 6;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, (bytes.length << 3) >>> 0, true);
  view.setUint32(paddedLen - 4, bytes.length >>> 29, true);

  const state = new Uint32Array(4);
  const words = new Uint32Array(16);
  resetMd5State(state);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      words[i] = view.getUint32(offset + i * 4, true);
    }
    compressMd5Block(words, state);
  }
  return state;
}

/** Computes the 32-character lowercase hexadecimal RFC 1321 MD5 digest of a UTF-8 string. */
export function md5Hex(input: string): string {
  return md5WordsToHex(md5Bytes(UTF8_ENCODER.encode(input)));
}
