import type { VisualizerProps } from '../../../../shared/viz';
import { KnotHashVisualizer } from '../../shared/viz/KnotHashVisualizer';
import { solver } from '../domain';

/** Interactive circular Knot Hash visualizer for AoC 2017 Day 10 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <KnotHashVisualizer rawInput={rawInput} solver={solver} />;
}
