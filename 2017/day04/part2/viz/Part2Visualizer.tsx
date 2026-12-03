import type { VisualizerProps } from '../../../../shared/viz';
import { PassphraseVisualizer } from '../../shared/viz/PassphraseVisualizer';
import { solver } from '../domain';

/** Interactive anagram passphrase audit visualizer for AoC 2017 Day 4 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <PassphraseVisualizer rawInput={rawInput} solver={solver} />;
}
