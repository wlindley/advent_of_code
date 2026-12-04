import type { VisualizerProps } from '../../../../shared/viz';
import { AdventCoinVisualizer } from '../../shared/viz/AdventCoinVisualizer';
import { solver } from '../domain';

/** Interactive MD5 6-zero prefix-mining visualizer for AoC 2015 Day 4 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <AdventCoinVisualizer rawInput={rawInput} solver={solver} />;
}
