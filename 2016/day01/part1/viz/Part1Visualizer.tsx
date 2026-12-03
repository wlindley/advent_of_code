import type { VisualizerProps } from '../../../../shared/viz';
import { TaxicabVisualizer } from '../../shared/viz/TaxicabVisualizer';
import { solver } from '../domain';

/** Interactive street-grid visualizer for AoC 2016 Day 1 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <TaxicabVisualizer rawInput={rawInput} solver={solver} />;
}
