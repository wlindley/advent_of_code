import type { VisualizerProps } from '../../../../shared/viz';
import { CalibrationVisualizer } from '../../shared/viz/CalibrationVisualizer';
import { solver } from '../domain';

/** Interactive oscilloscope visualizer for AoC 2018 Day 1 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <CalibrationVisualizer rawInput={rawInput} solver={solver} />;
}
