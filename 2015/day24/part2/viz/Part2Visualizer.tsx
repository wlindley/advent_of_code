import type { VisualizerProps } from '../../../../shared/viz';
import { FOUR_GROUP_POLICY } from '../../shared';
import { SleighBalanceVisualizer } from '../../shared/viz/SleighBalanceVisualizer';

/** Interactive visualizer for AoC 2015 Day 24 Part 2 (4 equal-weight compartments). */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <SleighBalanceVisualizer input={rawInput} policy={FOUR_GROUP_POLICY} />;
}
