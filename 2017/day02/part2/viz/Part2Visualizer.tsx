import type { VisualizerProps } from '../../../../shared/viz';
import { ChecksumVisualizer } from '../../shared/viz/ChecksumVisualizer';
import { solver } from '../domain';

/** Interactive evenly-divisible pair visualizer for AoC 2017 Day 2 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <ChecksumVisualizer rawInput={rawInput} solver={solver} />;
}
