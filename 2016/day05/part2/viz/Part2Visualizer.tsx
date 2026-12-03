import type { VisualizerProps } from '../../../../shared/viz';
import { DoorCrackerVisualizer } from '../../shared/viz/DoorCrackerVisualizer';
import { solver } from '../domain';

/** Interactive positional MD5 password cracker visualizer for AoC 2016 Day 5 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <DoorCrackerVisualizer rawInput={rawInput} solver={solver} />;
}
