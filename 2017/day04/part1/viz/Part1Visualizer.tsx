import type { VisualizerProps } from '../../../../shared/viz';
import { PassphraseVisualizer } from '../../shared/viz/PassphraseVisualizer';
import { solver } from '../domain';

/** Interactive passphrase audit visualizer for AoC 2017 Day 4 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <PassphraseVisualizer rawInput={rawInput} solver={solver} />;
}
