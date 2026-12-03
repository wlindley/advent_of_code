import type { VisualizerProps } from '../../../../shared/viz';
import { CaptchaVisualizer } from '../../shared/viz/CaptchaVisualizer';
import { solver } from '../domain';

/** Interactive circular ring visualizer for AoC 2017 Day 1 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <CaptchaVisualizer rawInput={rawInput} solver={solver} />;
}
