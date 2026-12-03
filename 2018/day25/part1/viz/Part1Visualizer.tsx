import type { VisualizerProps } from '../../../../shared/viz';
import { ConstellationVisualizer } from '../../shared/viz/ConstellationVisualizer';
import { solver } from '../domain';

/** Interactive 4D constellation visualizer for AoC 2018 Day 25 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <ConstellationVisualizer rawInput={rawInput} solver={solver} />;
}
