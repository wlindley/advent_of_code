import type { VisualizerProps } from '../../../../shared/viz';
import { ElevatorVisualizer } from '../../shared/viz/ElevatorVisualizer';
import { solver } from '../domain';

/** Interactive floor-elevation visualizer for AoC 2015 Day 1 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <ElevatorVisualizer rawInput={rawInput} solver={solver} />;
}
