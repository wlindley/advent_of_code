import type { VisualizerProps } from '../../../../shared/viz';
import { ChocolateVisualizer } from '../../shared/viz/ChocolateVisualizer';
import { solver } from '../domain';

/** Interactive scoreboard visualizer for AoC 2018 Day 14 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <ChocolateVisualizer rawInput={rawInput} solver={solver} />;
}
