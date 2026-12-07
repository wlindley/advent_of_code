import type { VisualizerProps } from '../../../../shared/viz';
import { LocationVisualizer } from '../../shared/viz/LocationVisualizer';
import { X_LOCATION_POLICY } from '../domain';

/** Interactive location linear-system visualizer for 2026 Day 7 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <LocationVisualizer rawInput={rawInput} policy={X_LOCATION_POLICY} />;
}
