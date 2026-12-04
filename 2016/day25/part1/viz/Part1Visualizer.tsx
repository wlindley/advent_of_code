import type { VisualizerProps } from '../../../../shared/viz';
import { ClockSignalVisualizer } from '../../shared/viz/ClockSignalVisualizer';
import { solver } from '../domain';

/** Interactive Assembunny clock-signal oscilloscope visualizer for AoC 2016 Day 25 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <ClockSignalVisualizer rawInput={rawInput} solver={solver} />;
}
