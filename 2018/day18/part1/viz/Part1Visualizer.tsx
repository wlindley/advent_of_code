import type { VisualizerProps } from '../../../../shared/viz';
import { LumberVisualizer } from '../../shared/viz/LumberVisualizer';
import { solver } from '../domain';

/** Interactive lumber-area visualizer for AoC 2018 Day 18 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <LumberVisualizer rawInput={rawInput} solver={solver} />;
}
