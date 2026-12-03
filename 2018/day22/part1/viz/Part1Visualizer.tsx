import type { VisualizerProps } from '../../../../shared/viz';
import { ModeMazeVisualizer } from '../../shared/viz/ModeMazeVisualizer';
import { solver } from '../domain';

/** Interactive cave terrain risk-scan visualizer for AoC 2018 Day 22 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <ModeMazeVisualizer rawInput={rawInput} solver={solver} />;
}
