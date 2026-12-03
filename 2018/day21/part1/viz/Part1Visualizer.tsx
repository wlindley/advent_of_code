import type { VisualizerProps } from '../../../../shared/viz';
import { ConversionVisualizer } from '../../shared/viz/ConversionVisualizer';
import { solver } from '../domain';

/** Interactive wrist-device CPU visualizer for AoC 2018 Day 21 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <ConversionVisualizer rawInput={rawInput} solver={solver} />;
}
