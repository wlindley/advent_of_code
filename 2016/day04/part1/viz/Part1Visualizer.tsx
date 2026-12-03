import type { VisualizerProps } from '../../../../shared/viz';
import { RoomCipherVisualizer } from '../../shared/viz/RoomCipherVisualizer';
import { solver } from '../domain';

/** Interactive room checksum and Caesar-shift visualizer for AoC 2016 Day 4 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <RoomCipherVisualizer rawInput={rawInput} solver={solver} />;
}
