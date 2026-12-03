import { findAlignmentTime, traceStarAlignment } from './alignment';
import { decodeSkyMessage, renderAlignedGrid } from './tallFont';
import type { StarField, StarTraceFrame } from './types';

export type StarsMode = 'message' | 'seconds';

export interface StarsPolicy<TAnswer> {
  readonly id: StarsMode;
  readonly label: string;
  solve(field: StarField): TAnswer;
  trace(field: StarField, maxSteps: number): readonly StarTraceFrame[];
}

export const SKY_MESSAGE_POLICY: StarsPolicy<string> = Object.freeze({
  id: 'message',
  label: 'Part 1: Sky Message OCR',
  solve(field: StarField): string {
    const alignedTime = findAlignmentTime(field);
    return decodeSkyMessage(renderAlignedGrid(field, alignedTime));
  },
  trace(field: StarField, maxSteps: number): readonly StarTraceFrame[] {
    return traceStarAlignment(field, maxSteps);
  },
});

export const ALIGNMENT_TIME_POLICY: StarsPolicy<number> = Object.freeze({
  id: 'seconds',
  label: 'Part 2: Alignment Seconds',
  solve(field: StarField): number {
    return findAlignmentTime(field);
  },
  trace(field: StarField, maxSteps: number): readonly StarTraceFrame[] {
    return traceStarAlignment(field, maxSteps);
  },
});
