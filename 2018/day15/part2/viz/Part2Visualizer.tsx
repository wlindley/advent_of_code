import type { VisualizerProps } from '../../../../shared/viz';
import { BattleVisualizer } from '../../shared/viz/BattleVisualizer';
import { solver } from '../domain';

/** Interactive flawless-victory cavern combat visualizer for AoC 2018 Day 15 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <BattleVisualizer rawInput={rawInput} solver={solver} />;
}
