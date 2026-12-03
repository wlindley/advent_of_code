import type { VisualizerProps } from '../../../../shared/viz';
import { RegisterVisualizer } from '../../shared/viz/RegisterVisualizer';
import { solver } from '../domain';

/** Interactive all-time register peak visualizer for AoC 2017 Day 8 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <RegisterVisualizer rawInput={rawInput} solver={solver} />;
}
