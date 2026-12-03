import type { VisualizerProps } from '../../../../shared/viz';
import { BridgeVisualizer } from '../../shared/viz/BridgeVisualizer';
import { solver } from '../domain';

/** Interactive electromagnetic-moat visualizer for AoC 2017 Day 24 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <BridgeVisualizer rawInput={rawInput} solver={solver} />;
}
