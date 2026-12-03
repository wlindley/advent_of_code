import type { VisualizerProps } from '../../../../shared/viz';
import { TeleportationVisualizer } from '../../shared/viz/TeleportationVisualizer';
import { solver } from '../domain';

/** Interactive strongest-signal range visualizer for AoC 2018 Day 23 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <TeleportationVisualizer rawInput={rawInput} solver={solver} />;
}
