import type { VisualizerProps } from '../../../../shared/viz';
import { CaptchaVisualizer } from '../../shared/viz/CaptchaVisualizer';
import { solver } from '../domain';

/** Interactive halfway-chord ring visualizer for AoC 2017 Day 1 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <CaptchaVisualizer rawInput={rawInput} solver={solver} />;
}
