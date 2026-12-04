import type { VisualizerProps } from '../../../../shared/viz';
import { ONE_INIT_POLICY } from '../../shared';
import { TuringLockVisualizer } from '../../shared/viz/TuringLockVisualizer';

/** Interactive visualizer for AoC 2015 Day 23 Part 2 (initial a = 1, b = 0). */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <TuringLockVisualizer input={rawInput} policy={ONE_INIT_POLICY} />;
}
