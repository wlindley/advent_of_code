import type { LiteralInspectable, StringToken } from './types';

const HEX_PAIR_PATTERN = /^[0-9a-fA-F]{2}$/;

const QUOTE_TOKEN: StringToken = Object.freeze({
  kind: 'quote',
  raw: '"',
  memoryChars: 0,
  decodedDisplay: '',
  encoded: '\\"',
});

const ESCAPE_BACKSLASH_TOKEN: StringToken = Object.freeze({
  kind: 'escape-backslash',
  raw: '\\\\',
  memoryChars: 1,
  decodedDisplay: '\\',
  encoded: '\\\\\\\\',
});

const ESCAPE_QUOTE_TOKEN: StringToken = Object.freeze({
  kind: 'escape-quote',
  raw: '\\"',
  memoryChars: 1,
  decodedDisplay: '"',
  encoded: '\\\\\\"',
});

function formatAsciiByte(code: number): string {
  return code >= 32 && code <= 126 ? String.fromCharCode(code) : '·';
}

function parseHexEscape(line: string, index: number, endIndex: number): StringToken {
  const hex = line.slice(index + 2, index + 4);
  if (index + 3 >= endIndex || !HEX_PAIR_PATTERN.test(hex)) {
    throw new Error(`Invalid hex escape sequence in literal: ${line}`);
  }
  return Object.freeze({
    kind: 'escape-hex',
    raw: `\\x${hex}`,
    memoryChars: 1,
    decodedDisplay: formatAsciiByte(Number.parseInt(hex, 16)),
    encoded: `\\\\x${hex}`,
  });
}

function parseEscapeToken(
  line: string,
  index: number,
  endIndex: number,
): { readonly token: StringToken; readonly nextIndex: number } {
  if (index + 1 >= endIndex) {
    throw new Error(`Truncated escape sequence in literal: ${line}`);
  }
  const next = line[index + 1]!;
  if (next === '\\') return { token: ESCAPE_BACKSLASH_TOKEN, nextIndex: index + 2 };
  if (next === '"') return { token: ESCAPE_QUOTE_TOKEN, nextIndex: index + 2 };
  if (next === 'x') return { token: parseHexEscape(line, index, endIndex), nextIndex: index + 4 };
  throw new Error(`Unsupported escape sequence "\\${next}" in literal: ${line}`);
}

function tokenizeInterior(line: string): readonly StringToken[] {
  const tokens: StringToken[] = [QUOTE_TOKEN];
  const endIndex = line.length - 1;
  let index = 1;
  while (index < endIndex) {
    const ch = line[index]!;
    if (ch === '"') {
      throw new Error(`Unescaped quote inside literal: ${line}`);
    }
    if (ch === '\\') {
      const parsed = parseEscapeToken(line, index, endIndex);
      tokens.push(parsed.token);
      index = parsed.nextIndex;
      continue;
    }
    tokens.push(
      Object.freeze({
        kind: 'plain',
        raw: ch,
        memoryChars: 1,
        decodedDisplay: ch,
        encoded: ch,
      }),
    );
    index += 1;
  }
  tokens.push(QUOTE_TOKEN);
  return Object.freeze(tokens);
}

/** Immutable parsed representation of a single AoC Day 8 string literal. */
export class StringLiteral implements LiteralInspectable {
  readonly raw: string;
  readonly tokens: readonly StringToken[];

  private constructor(raw: string, tokens: readonly StringToken[]) {
    this.raw = raw;
    this.tokens = tokens;
    Object.freeze(this);
  }

  static parse(line: string): StringLiteral {
    if (line.length < 2 || !line.startsWith('"') || !line.endsWith('"')) {
      throw new Error(`String literal must be wrapped in double quotes: ${line}`);
    }
    return new StringLiteral(line, tokenizeInterior(line));
  }

  get codeLength(): number {
    return this.raw.length;
  }

  get memoryLength(): number {
    return this.tokens.reduce((sum, token) => sum + token.memoryChars, 0);
  }

  get encoded(): string {
    return `"${this.tokens.map((token) => token.encoded).join('')}"`;
  }

  get encodedLength(): number {
    return this.encoded.length;
  }

  get decodeDelta(): number {
    return this.codeLength - this.memoryLength;
  }

  get encodeDelta(): number {
    return this.encodedLength - this.codeLength;
  }

  get escapeCount(): number {
    return this.tokens.reduce((count, token) => (token.kind.startsWith('escape-') ? count + 1 : count), 0);
  }
}

/** Parses non-blank lines of a Day 8 input into frozen `StringLiteral` objects. */
export function parseStringLiterals(input: string): readonly StringLiteral[] {
  const lines = input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    throw new Error('Input must contain at least one string literal');
  }
  return Object.freeze(lines.map((line) => StringLiteral.parse(line)));
}
