import type { VisualizerProps } from '../../../../shared/viz';
import { SpinlockVisualizer } from '../../shared/viz/SpinlockVisualizer';
import { solver } from '../domain';

/** Interactive Spinlock circular buffer visualizer for AoC 2017 Day 17 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <SpinlockVisualizer rawInput={rawInput} solver={solver} />;
}
