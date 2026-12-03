import type { VisualizerProps } from '../../../../shared/viz';
import { ChocolateVisualizer } from '../../shared/viz/ChocolateVisualizer';
import { solver } from '../domain';

/** Interactive scoreboard visualizer for AoC 2018 Day 14 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <ChocolateVisualizer rawInput={rawInput} solver={solver} />;
}
