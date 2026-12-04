import type { VisualizerProps } from '../../../../shared/viz';
import { LEAD_POINTS_SCORING_POLICY, RACE_DURATION_SECONDS } from '../../shared';
import { ReindeerRaceVisualizer } from '../../shared/viz/ReindeerRaceVisualizer';

/** Interactive Reindeer Olympics lead-points visualizer for AoC 2015 Day 14 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return (
    <ReindeerRaceVisualizer
      rawInput={rawInput}
      policy={LEAD_POINTS_SCORING_POLICY}
      durationSeconds={RACE_DURATION_SECONDS}
    />
  );
}
