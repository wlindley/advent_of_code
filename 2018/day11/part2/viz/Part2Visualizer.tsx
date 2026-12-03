import type { VisualizerProps } from '../../../../shared/viz';
import { ChargeVisualizer } from '../../shared/viz/ChargeVisualizer';
import { solver } from '../domain';

/** Interactive variable-size fuel-grid visualizer for AoC 2018 Day 11 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <ChargeVisualizer rawInput={rawInput} solver={solver} />;
}
