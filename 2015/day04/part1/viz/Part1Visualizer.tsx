import type { VisualizerProps } from '../../../../shared/viz';
import { AdventCoinVisualizer } from '../../shared/viz/AdventCoinVisualizer';
import { solver } from '../domain';

/** Interactive MD5 prefix-mining visualizer for AoC 2015 Day 4 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <AdventCoinVisualizer rawInput={rawInput} solver={solver} />;
}
