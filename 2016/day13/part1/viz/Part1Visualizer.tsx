import type { VisualizerProps } from '../../../../shared/viz';
import { CubicleMazeVisualizer } from '../../shared/viz/CubicleMazeVisualizer';
import { solver } from '../domain';

/** Interactive cubicle maze BFS visualizer for AoC 2016 Day 13 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <CubicleMazeVisualizer rawInput={rawInput} solver={solver} />;
}
