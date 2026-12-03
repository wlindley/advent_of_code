import type { VisualizerProps } from '../../../../shared/viz';
import { CubicleMazeVisualizer } from '../../shared/viz/CubicleMazeVisualizer';
import { solver } from '../domain';

/** Interactive 50-step flood-fill cubicle maze visualizer for AoC 2016 Day 13 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <CubicleMazeVisualizer rawInput={rawInput} solver={solver} />;
}
