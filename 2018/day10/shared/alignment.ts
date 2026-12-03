import { sampleTraceIndices } from '../../../shared/core';
import { decodeSkyMessage, renderAlignedGrid } from './tallFont';
import type { StarField, StarTraceFrame } from './types';

const MAX_SEARCH_TIME = 1_000_000_000;

/** Finds the earliest non-negative second minimizing the star bounding-box area. */
export function findAlignmentTime(field: StarField): number {
  let lo = 0;
  let hi = 1;
  while (hi <= MAX_SEARCH_TIME && field.boundsAt(hi).area < field.boundsAt(hi - 1).area) {
    lo = hi - 1;
    hi *= 2;
  }
  if (hi > MAX_SEARCH_TIME) hi = MAX_SEARCH_TIME;
  while (hi - lo > 4) {
    const third = Math.floor((hi - lo) / 3);
    const m1 = lo + third;
    const m2 = hi - third;
    if (field.boundsAt(m1).area <= field.boundsAt(m2).area) {
      hi = m2;
    } else {
      lo = m1;
    }
  }
  let bestT = lo;
  let bestArea = field.boundsAt(lo).area;
  for (let t = lo + 1; t <= hi; t += 1) {
    const area = field.boundsAt(t).area;
    if (area < bestArea) {
      bestArea = area;
      bestT = t;
    }
  }
  return bestT;
}

function sampleAlignmentTimes(alignedTime: number, maxSteps: number): readonly number[] {
  const start = alignedTime <= 5 ? 0 : Math.max(0, alignedTime - 15);
  const end = alignedTime <= 5 ? alignedTime + 1 : alignedTime + 5;
  const times = sampleTraceIndices(end - start + 1, maxSteps).map((idx) => start + idx);
  if (!times.includes(alignedTime)) {
    let bestIdx = 0;
    let bestDist = Math.abs(times[0]! - alignedTime);
    for (let i = 1; i < times.length; i += 1) {
      const dist = Math.abs(times[i]! - alignedTime);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    times[bestIdx] = alignedTime;
  }
  return times;
}

/** Builds a bounded convergence trace centered around `alignedTime`, guaranteed to include it. */
export function traceStarAlignment(field: StarField, maxSteps: number): readonly StarTraceFrame[] {
  const alignedTime = findAlignmentTime(field);
  const message = decodeSkyMessage(renderAlignedGrid(field, alignedTime));
  const times = sampleAlignmentTimes(alignedTime, maxSteps);
  const frames = times.map((time, stepIndex) => {
    const isAligned = time === alignedTime;
    return Object.freeze({
      stepIndex,
      time,
      alignedTime,
      bounds: field.boundsAt(time),
      points: field.positionsAt(time),
      isAligned,
      decodedMessage: isAligned ? message : null,
    });
  });
  return Object.freeze(frames);
}
