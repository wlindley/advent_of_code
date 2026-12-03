import type { VisualizerProps } from '../../../../shared/viz';
import { SpinlockVisualizer } from '../../shared/viz/SpinlockVisualizer';
import { solver } from '../domain';

/** Interactive spinlock visualizer for AoC 2017 Day 17 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <SpinlockVisualizer rawInput={rawInput} solver={solver} />;
}
