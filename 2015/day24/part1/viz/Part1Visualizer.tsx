import type { VisualizerProps } from '../../../../shared/viz';
import { THREE_GROUP_POLICY } from '../../shared';
import { SleighBalanceVisualizer } from '../../shared/viz/SleighBalanceVisualizer';

/** Interactive visualizer for AoC 2015 Day 24 Part 1 (3 equal-weight compartments). */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <SleighBalanceVisualizer input={rawInput} policy={THREE_GROUP_POLICY} />;
}
