import type { VisualizerProps } from '../../../../shared/viz';
import { FirewallVisualizer } from '../../shared/viz/FirewallVisualizer';
import { solver } from '../domain';

/** Interactive firewall sweep-line visualizer for AoC 2016 Day 20 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return (
    <FirewallVisualizer
      rawInput={rawInput}
      solver={solver}
      title="IPv4 Firewall Sweep-Line — Total Allowed IPs"
      subtitle="Incremental IntervalUnion coalescing and remaining allowed IP count across [0, 4294967295]"
    />
  );
}
