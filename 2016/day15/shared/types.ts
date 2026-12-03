export type SculptureMode = 'standard' | 'extra-disc';

export interface DiscSpec {
  readonly id: number;
  readonly positions: number;
  readonly startPosition: number;
}

export interface SculpturePolicy {
  readonly mode: SculptureMode;
  apply(discs: readonly DiscSpec[]): readonly DiscSpec[];
}

export interface DiscFrameState {
  readonly discId: number;
  readonly positions: number;
  readonly startPosition: number;
  readonly currentPosition: number;
  readonly remainder: bigint;
  readonly capsuleAtDisc: boolean;
  readonly aligned: boolean;
}

export interface SculptureTraceFrame {
  readonly step: number;
  readonly totalFrames: number;
  readonly capsuleDepth: number;
  readonly totalDiscs: number;
  readonly pressTime: bigint;
  readonly period: bigint;
  readonly currentTime: bigint;
  readonly discs: readonly DiscFrameState[];
}

export const DEFAULT_MAX_TRACE_STEPS = 500;
