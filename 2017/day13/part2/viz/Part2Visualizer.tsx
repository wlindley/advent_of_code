import type { VisualizerProps } from '../../../../shared/viz';
import { FirewallVisualizer } from '../../shared/viz/FirewallVisualizer';
import { solver } from '../domain';

/** Interactive packet-scanner visualizer for AoC 2017 Day 13 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <FirewallVisualizer rawInput={rawInput} solver={solver} />;
}
