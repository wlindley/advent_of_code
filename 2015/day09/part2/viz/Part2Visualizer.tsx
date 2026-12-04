import type { VisualizerProps } from '../../../../shared/viz';
import { LONGEST_ROUTE_OBJECTIVE } from '../../shared';
import { RouteVisualizer } from '../../shared/viz/RouteVisualizer';

/** Interactive longest-route visualizer for AoC 2015 Day 9 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <RouteVisualizer rawInput={rawInput} objective={LONGEST_ROUTE_OBJECTIVE} />;
}
