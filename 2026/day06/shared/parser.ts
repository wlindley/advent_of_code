import type { LightGraph } from './types';

function ensureAdjacencySet(graph: Map<string, Set<string>>, id: string): Set<string> {
  let set = graph.get(id);
  if (set === undefined) {
    set = new Set<string>();
    graph.set(id, set);
  }
  return set;
}

function parseManualLine(line: string, graph: Map<string, Set<string>>): void {
  const dashIndex = line.indexOf('-');
  if (dashIndex === -1) {
    throw new Error(`Wiring manual line is missing '-' separator: ${line}`);
  }
  const source = line.slice(0, dashIndex).trim();
  if (source.length === 0) {
    throw new Error(`Wiring manual line has an empty light ID: ${line}`);
  }
  const targets = line.slice(dashIndex + 1).split(',');
  const sourceSet = ensureAdjacencySet(graph, source);

  for (const rawTarget of targets) {
    const target = rawTarget.trim();
    if (target.length === 0) {
      throw new Error(`Wiring manual line contains an empty neighbor ID: ${line}`);
    }
    if (target === source) {
      throw new Error(`Wiring manual contains a self-loop on light ${source}`);
    }
    sourceSet.add(target);
    ensureAdjacencySet(graph, target).add(source);
  }
}

/** Parses an undirected airfield wiring manual (`id-n1,n2,...`) into a symmetric LightGraph. */
export function parseWiringManual(raw: string): LightGraph {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    throw new Error('Wiring manual input cannot be empty');
  }

  const graph = new Map<string, Set<string>>();
  for (const line of lines) {
    parseManualLine(line, graph);
  }
  return graph;
}
