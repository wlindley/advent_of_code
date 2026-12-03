import type { VisualizerProps } from '../../../../shared/viz';
import { RoomCipherVisualizer } from '../../shared/viz/RoomCipherVisualizer';
import { solver } from '../domain';

/** Interactive room decryption visualizer for AoC 2016 Day 4 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <RoomCipherVisualizer rawInput={rawInput} solver={solver} />;
}
