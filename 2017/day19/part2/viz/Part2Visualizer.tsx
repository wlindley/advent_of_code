import type { VisualizerProps } from '../../../../shared/viz';
import { TubeVisualizer } from '../../shared/viz/TubeVisualizer';
import { solver } from '../domain';

/** Interactive tube-network visualizer for AoC 2017 Day 19 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <TubeVisualizer rawInput={rawInput} solver={solver} />;
}
