import type { VisualizerProps } from '../../../../shared/viz';
import { CENTER_LIGHT_POLICY } from '../../shared';
import { AirfieldVisualizer } from '../../shared/viz/AirfieldVisualizer';

/** Interactive airfield grid unfolding visualizer for 2026 Day 6 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <AirfieldVisualizer rawInput={rawInput} policy={CENTER_LIGHT_POLICY} />;
}
