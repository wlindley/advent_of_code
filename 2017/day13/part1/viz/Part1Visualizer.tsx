import type { VisualizerProps } from '../../../../shared/viz';
import { FirewallVisualizer } from '../../shared/viz/FirewallVisualizer';
import { solver } from '../domain';

/** Interactive packet-scanner visualizer for AoC 2017 Day 13 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <FirewallVisualizer rawInput={rawInput} solver={solver} />;
}
