export type PadMode = 'standard' | 'stretched';

export interface HashStretchPolicy {
  readonly mode: PadMode;
  readonly extraStretchRounds: number;
}

export interface ConfirmedKey {
  readonly keyNumber: number;
  readonly index: number;
  readonly confirmingIndex: number;
  readonly digitChar: string;
  readonly keyHash: string;
  readonly confirmingHash: string;
}

export interface PadTraceFrame {
  readonly step: number;
  readonly totalKeys: number;
  readonly keyNumber: number;
  readonly index: number;
  readonly confirmingIndex: number;
  readonly gap: number;
  readonly digitChar: string;
  readonly keyHash: string;
  readonly confirmingHash: string;
}

export const WINDOW_SIZE = 1000;
export const RING_SIZE = WINDOW_SIZE + 1;
export const DEFAULT_MAX_TRACE_STEPS = 500;
export const MAX_SALT_LENGTH = 40;

export const STANDARD_PAD_POLICY: HashStretchPolicy = Object.freeze({
  mode: 'standard',
  extraStretchRounds: 0,
});

export const STRETCHED_PAD_POLICY: HashStretchPolicy = Object.freeze({
  mode: 'stretched',
  extraStretchRounds: 2016,
});
