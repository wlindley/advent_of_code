import type { VisualizerProps } from '../../../../shared/viz';
import { CalibrationVisualizer } from '../../shared/viz/CalibrationVisualizer';
import { solver } from '../domain';

/** AoC 2018 Day 1 Part 2 interactive Chronal Calibration visualizer. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <CalibrationVisualizer rawInput={rawInput} solver={solver} />;
}
