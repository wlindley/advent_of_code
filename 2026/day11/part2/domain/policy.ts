import {
  sampleWarehouseSteps,
  type WarehousePolicy,
  type WarehouseProgram,
  type WarehouseTraceStep,
} from '../../shared';
import { computePreimage } from './preimage';

export const PART2_TARGET_ITEM = 2026n;

function buildBackwardTrace(program: WarehouseProgram, maxSteps: number): readonly WarehouseTraceStep[] {
  const { stages } = computePreimage(program, PART2_TARGET_ITEM);
  const totalFrames = stages.length + 1;
  let prevCount = 1n, prevIntervals = 1;
  const full: WarehouseTraceStep[] = [
    Object.freeze({
      stepIndex: 0, totalSteps: totalFrames,
      instructionIndex: program.instructions.length, instructionText: `Target ${PART2_TARGET_ITEM}`,
      before: 1n, after: 1n, applied: true, detailLabel: '1 intv', metricValue: 1n,
    }),
  ];
  for (const stage of stages) {
    const changed = stage.count !== prevCount || stage.intervalCount !== prevIntervals;
    full.push(
      Object.freeze({
        stepIndex: full.length, totalSteps: totalFrames,
        instructionIndex: stage.instructionIndex + 1, instructionText: stage.instructionText,
        before: prevCount, after: stage.count, applied: changed,
        detailLabel: `${stage.intervalCount.toLocaleString()} intv`, metricValue: stage.count,
      }),
    );
    prevCount = stage.count;
    prevIntervals = stage.intervalCount;
  }
  return sampleWarehouseSteps(full, maxSteps);
}

/** Part 2 policy: count all integer location IDs mapping forward to item 2026. */
export const PREIMAGE_COUNT_POLICY: WarehousePolicy = Object.freeze({
  metricLabel: 'Location IDs',
  secondaryLabel: 'Intervals',
  solve: (program: WarehouseProgram) => computePreimage(program, PART2_TARGET_ITEM).totalCount,
  trace: buildBackwardTrace,
});
