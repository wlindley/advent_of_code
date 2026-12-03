import type { VisualizerProps } from '../../../../shared/viz';
import { TaxicabVisualizer } from '../../shared/viz/TaxicabVisualizer';
import { solver } from '../domain';

/** Interactive taxicab street-grid visualizer for AoC 2016 Day 1 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <TaxicabVisualizer rawInput={rawInput} solver={solver} />;
}
