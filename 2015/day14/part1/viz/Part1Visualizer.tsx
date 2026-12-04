import type { VisualizerProps } from '../../../../shared/viz';
import { DISTANCE_SCORING_POLICY, RACE_DURATION_SECONDS } from '../../shared';
import { ReindeerRaceVisualizer } from '../../shared/viz/ReindeerRaceVisualizer';

/** Interactive reindeer race visualizer for AoC 2015 Day 14 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return (
    <ReindeerRaceVisualizer
      rawInput={rawInput}
      policy={DISTANCE_SCORING_POLICY}
      durationSeconds={RACE_DURATION_SECONDS}
    />
  );
}
