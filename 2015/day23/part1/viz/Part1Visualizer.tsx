import type { VisualizerProps } from '../../../../shared/viz';
import { ZERO_INIT_POLICY } from '../../shared';
import { TuringLockVisualizer } from '../../shared/viz/TuringLockVisualizer';

/** Interactive visualizer for AoC 2015 Day 23 Part 1 (initial a = 0, b = 0). */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <TuringLockVisualizer input={rawInput} policy={ZERO_INIT_POLICY} />;
}
