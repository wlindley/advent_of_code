/** Token classification inside an escaped AoC string literal. */
export type TokenKind =
  | 'quote'
  | 'plain'
  | 'escape-backslash'
  | 'escape-quote'
  | 'escape-hex';

/** Single parsed token inside a quoted string literal. */
export interface StringToken {
  readonly kind: TokenKind;
  readonly raw: string;
  readonly memoryChars: number;
  readonly decodedDisplay: string;
  readonly encoded: string;
}

/** Immutable view of a parsed string literal with derived length metrics. */
export interface LiteralInspectable {
  readonly raw: string;
  readonly tokens: readonly StringToken[];
  readonly codeLength: number;
  readonly memoryLength: number;
  readonly encoded: string;
  readonly encodedLength: number;
  readonly decodeDelta: number;
  readonly encodeDelta: number;
  readonly escapeCount: number;
}

/** Part-specific length comparison policy for Day 8 (Matchsticks). */
export interface MatchsticksPolicy {
  readonly mode: 'part1' | 'part2';
  readonly label: string;
  readonly primaryLabel: string;
  readonly secondaryLabel: string;
  readonly deltaFormula: string;
  primaryLength(literal: LiteralInspectable): number;
  secondaryLength(literal: LiteralInspectable): number;
  delta(literal: LiteralInspectable): number;
  transformedPreview(literal: LiteralInspectable): string;
}

/** Single sampled frame of cumulative line-by-line overhead analysis. */
export interface MatchsticksTraceStep {
  readonly stepIndex: number;
  readonly lineIndex: number;
  readonly totalLines: number;
  readonly literal: LiteralInspectable;
  readonly linePrimary: number;
  readonly lineSecondary: number;
  readonly lineDelta: number;
  readonly cumulativePrimary: number;
  readonly cumulativeSecondary: number;
  readonly cumulativeDelta: number;
}

export const DEFAULT_MAX_TRACE_STEPS = 200;
