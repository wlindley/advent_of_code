import type { VisualizerProps } from '../../../../shared/viz';
import { NetworkVisualizer } from '../../shared/viz/NetworkVisualizer';
import { solver } from '../domain';

/** AoC 2019 Day 23 Part 2 interactive 50-NIC NAT wakeup visualizer. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <NetworkVisualizer rawInput={rawInput} solver={solver} />;
}
