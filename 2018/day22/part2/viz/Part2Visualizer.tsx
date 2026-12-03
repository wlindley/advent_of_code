import type { VisualizerProps } from '../../../../shared/viz';
import { ModeMazeVisualizer } from '../../shared/viz/ModeMazeVisualizer';
import { solver } from '../domain';

/** Interactive 3-tool A* rescue path visualizer for AoC 2018 Day 22 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <ModeMazeVisualizer rawInput={rawInput} solver={solver} />;
}
