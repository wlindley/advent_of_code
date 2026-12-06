import type { VisualizerProps } from '../../../../shared/viz';
import { AirfieldVisualizer } from '../../shared/viz/AirfieldVisualizer';
import { PART2_ORIENTATION_POLICY } from '../domain';

/** Interactive calibrated airfield orientation visualizer for 2026 Day 6 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <AirfieldVisualizer rawInput={rawInput} policy={PART2_ORIENTATION_POLICY} />;
}
