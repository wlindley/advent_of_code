import type { VisualizerProps } from '../../../../shared/viz';
import { DuctSpelunkingVisualizer } from '../../shared/viz/DuctSpelunkingVisualizer';
import { solver } from '../domain';

/** Interactive air duct maze and optimal round-trip tour visualizer for AoC 2016 Day 24 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <DuctSpelunkingVisualizer rawInput={rawInput} solver={solver} />;
}
