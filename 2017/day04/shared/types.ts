export const DEFAULT_MAX_TRACE_STEPS = 48;

export type PassphraseMode = 'exact-word' | 'anagram-canonical';

export interface PassphraseCheck {
  readonly lineIndex: number;
  readonly words: readonly string[];
  readonly valid: boolean;
  readonly collisionKey: string | null;
  readonly collisionIndices: readonly number[];
}

export interface PassphraseAuditResult {
  readonly validCount: number;
  readonly invalidCount: number;
  readonly checks: readonly PassphraseCheck[];
}

export interface PassphraseTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: PassphraseMode;
  readonly inspectedCount: number;
  readonly totalPhrases: number;
  readonly validCount: number;
  readonly invalidCount: number;
  readonly activeCheck: PassphraseCheck | null;
  readonly recentChecks: readonly PassphraseCheck[];
  readonly summary: string;
}
