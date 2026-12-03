import type { VisualizerProps } from '../../../../shared/viz';
import { DoorCrackerVisualizer } from '../../shared/viz/DoorCrackerVisualizer';
import { solver } from '../domain';

/** Interactive sequential MD5 password cracker visualizer for AoC 2016 Day 5 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <DoorCrackerVisualizer rawInput={rawInput} solver={solver} />;
}
