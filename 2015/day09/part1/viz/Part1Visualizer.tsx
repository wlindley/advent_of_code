import type { VisualizerProps } from '../../../../shared/viz';
import { SHORTEST_ROUTE_OBJECTIVE } from '../../shared';
import { RouteVisualizer } from '../../shared/viz/RouteVisualizer';

/** Interactive shortest-route visualizer for AoC 2015 Day 9 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <RouteVisualizer rawInput={rawInput} objective={SHORTEST_ROUTE_OBJECTIVE} />;
}
