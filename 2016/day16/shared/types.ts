export const DEFAULT_MAX_TRACE_STEPS = 500;
export const MAX_DISK_LENGTH = 100_000_000;
export const PREVIEW_BIT_LIMIT = 32;

export interface DragonFactorization {
  readonly oddLen: number;
  readonly blockSize: number;
  readonly rounds: number;
}

export interface DragonTraceFrame {
  readonly step: number;
  readonly totalBlocks: number;
  readonly blockIndex: number;
  readonly blockStart: number;
  readonly blockEnd: number;
  readonly blockSize: number;
  readonly reductionRounds: number;
  readonly blockParity: 0 | 1;
  readonly checksumBit: '0' | '1';
  readonly checksumSoFar: string;
  readonly previewBits: string;
}
