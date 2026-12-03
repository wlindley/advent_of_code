import type { VisualizerProps } from '../../../../shared/viz';
import { TubeVisualizer } from '../../shared/viz/TubeVisualizer';
import { solver } from '../domain';

/** Interactive routing network visualizer for AoC 2017 Day 19 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <TubeVisualizer rawInput={rawInput} solver={solver} />;
}
