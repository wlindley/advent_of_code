import type { VisualizerProps } from '../../../../shared/viz';
import { StreamVisualizer } from '../../shared/viz/StreamVisualizer';
import { solver } from '../domain';

/** Interactive stream-lexer visualizer for AoC 2017 Day 9 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <StreamVisualizer rawInput={rawInput} solver={solver} />;
}
