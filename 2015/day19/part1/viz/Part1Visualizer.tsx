import type { VisualizerProps } from '../../../../shared/viz';
import { CalibrationVisualizer } from '../../shared/viz/CalibrationVisualizer';

/** Interactive single-step calibration visualizer for AoC 2015 Day 19 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <CalibrationVisualizer rawInput={rawInput} />;
}
