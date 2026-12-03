import type { VisualizerProps } from '../../../../shared/viz';
import { FacilityVisualizer } from '../../shared/viz/FacilityVisualizer';
import { solver } from '../domain';

/** Interactive regular-map BFS visualizer for AoC 2018 Day 20 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <FacilityVisualizer rawInput={rawInput} solver={solver} />;
}
