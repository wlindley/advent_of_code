import type { VisualizerProps } from '../../../../shared/viz';
import { MonorailVisualizer } from '../../shared/viz/MonorailVisualizer';
import { solver } from '../domain';

/** Interactive Assembunny register-bank visualizer for AoC 2016 Day 12 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <MonorailVisualizer rawInput={rawInput} solver={solver} />;
}
