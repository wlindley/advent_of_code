export const DEFAULT_MAX_TRACE_STEPS = 48;

export type CaptchaMode = 'next-digit' | 'halfway-digit';

export interface DigitMatch {
  readonly index: number;
  readonly partnerIndex: number;
  readonly digit: number;
}

export interface CaptchaResult {
  readonly sum: number;
  readonly offset: number;
  readonly matches: readonly DigitMatch[];
}

export interface CaptchaTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: CaptchaMode;
  readonly digits: readonly number[];
  readonly offset: number;
  readonly inspectedCount: number;
  readonly activeIndex: number | null;
  readonly activePartnerIndex: number | null;
  readonly activeMatched: boolean;
  readonly matchesSoFar: readonly DigitMatch[];
  readonly runningSum: number;
  readonly summary: string;
}
