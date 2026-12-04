import type { VisualizerProps } from '../../../../shared/viz';
import { FirewallVisualizer } from '../../shared/viz/FirewallVisualizer';
import { solver } from '../domain';

/** Interactive firewall sweep-line visualizer for AoC 2016 Day 20 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return (
    <FirewallVisualizer
      rawInput={rawInput}
      solver={solver}
      title="IPv4 Firewall Sweep-Line — Lowest Allowed IP"
      subtitle="Incremental IntervalUnion coalescing across [0, 4294967295]"
    />
  );
}
