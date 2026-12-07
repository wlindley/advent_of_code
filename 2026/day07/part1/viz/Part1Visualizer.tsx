import type { VisualizerProps } from '../../../../shared/viz';
import { SHOVEL_LOCATION_POLICY } from '../../shared';
import { LocationVisualizer } from '../../shared/viz/LocationVisualizer';

/** Interactive location dependency visualizer for 2026 Day 7 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <LocationVisualizer rawInput={rawInput} policy={SHOVEL_LOCATION_POLICY} />;
}
