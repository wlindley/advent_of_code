import type { VisualizerProps } from '../../../../shared/viz';
import { LumberVisualizer } from '../../shared/viz/LumberVisualizer';
import { solver } from '../domain';

/** Interactive cycle-extrapolated lumber-area visualizer for AoC 2018 Day 18 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <LumberVisualizer rawInput={rawInput} solver={solver} />;
}
