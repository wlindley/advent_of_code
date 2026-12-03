import type { VisualizerProps } from '../../../../shared/viz';
import { MonadVisualizer } from '../../shared/viz/MonadVisualizer';
import { solver } from '../domain';

/** Interactive visualizer for 2021 Day 24 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <MonadVisualizer rawInput={rawInput} solver={solver} />;
}
