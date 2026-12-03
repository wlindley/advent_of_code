import type { VisualizerProps } from '../../../../shared/viz';
import { BridgeVisualizer } from '../../shared/viz/BridgeVisualizer';
import { solver } from '../domain';

/** Interactive magnetic bridge span visualizer for AoC 2017 Day 24 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <BridgeVisualizer rawInput={rawInput} solver={solver} />;
}
