import type { VisualizerProps } from '../../../../shared/viz';
import { DuctSpelunkingVisualizer } from '../../shared/viz/DuctSpelunkingVisualizer';
import { solver } from '../domain';

/** Interactive air duct maze and optimal open-tour visualizer for AoC 2016 Day 24 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <DuctSpelunkingVisualizer rawInput={rawInput} solver={solver} />;
}
