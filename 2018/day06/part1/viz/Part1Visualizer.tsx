import type { VisualizerProps } from '../../../../shared/viz';
import { ChronalVisualizer } from '../../shared/viz/ChronalVisualizer';
import { solver } from '../domain';

/** Interactive Manhattan Voronoi visualizer for AoC 2018 Day 6 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <ChronalVisualizer rawInput={rawInput} solver={solver} />;
}
