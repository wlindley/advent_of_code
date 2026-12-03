import type { VisualizerProps } from '../../../../shared/viz';
import { SpiralVisualizer } from '../../shared/viz/SpiralVisualizer';
import { solver } from '../domain';

/** Interactive stress-test spiral visualizer for AoC 2017 Day 3 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <SpiralVisualizer rawInput={rawInput} solver={solver} />;
}
