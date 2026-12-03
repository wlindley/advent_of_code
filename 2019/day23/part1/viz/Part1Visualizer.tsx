import type { VisualizerProps } from '../../../../shared/viz';
import { NetworkVisualizer } from '../../shared/viz/NetworkVisualizer';
import { solver } from '../domain';

/** AoC 2019 Day 23 Part 1 interactive 50-NIC Category Six visualizer. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <NetworkVisualizer rawInput={rawInput} solver={solver} />;
}
