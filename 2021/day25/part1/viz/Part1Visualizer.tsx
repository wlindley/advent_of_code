import type { VisualizerProps } from '../../../../shared/viz';
import { SeaCucumberVisualizer } from './SeaCucumberVisualizer';

/** Visualizer entrypoint for 2021 Day 25 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <SeaCucumberVisualizer rawInput={rawInput} />;
}
