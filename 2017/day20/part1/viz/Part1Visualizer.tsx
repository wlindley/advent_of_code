import type { VisualizerProps } from '../../../../shared/viz';
import { SwarmVisualizer } from '../../shared/viz/SwarmVisualizer';
import { solver } from '../domain';

/** Interactive particle swarm visualizer for AoC 2017 Day 20 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <SwarmVisualizer rawInput={rawInput} solver={solver} />;
}
