import type { VisualizerProps } from '../../../../shared/viz';
import { ConversionVisualizer } from '../../shared/viz/ConversionVisualizer';
import { solver } from '../domain';

/** Interactive halt-orbit scatter visualizer for AoC 2018 Day 21 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <ConversionVisualizer rawInput={rawInput} solver={solver} />;
}
