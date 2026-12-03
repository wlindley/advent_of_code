import type { VisualizerProps } from '../../../../shared/viz';
import { PolymerVisualizer } from '../../shared/viz/PolymerVisualizer';
import { solver } from '../domain';

/** Interactive polymer reduction visualizer for AoC 2018 Day 5 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <PolymerVisualizer rawInput={rawInput} solver={solver} />;
}
