import type { ScannerLayer } from './types';

const LAYER_LINE_RE = /^(\d+)\s*:\s*(\d+)$/;

function parseLayerLine(line: string): ScannerLayer {
  const match = LAYER_LINE_RE.exec(line);
  if (match === null) throw new Error(`Invalid firewall layer line: "${line}"`);
  const depth = Number(match[1]);
  const range = Number(match[2]);
  if (!Number.isSafeInteger(depth) || !Number.isSafeInteger(range)) {
    throw new RangeError(`Firewall layer values must be safe integers: "${line}"`);
  }
  if (range < 1) throw new RangeError(`Scanner range must be at least 1, got ${range}`);
  const period = range === 1 ? 1 : 2 * (range - 1);
  return Object.freeze({ depth, range, period });
}

/** Parses `depth: range` firewall lines into ascending-depth frozen scanner layers. */
export function parseFirewallLayers(raw: string): readonly ScannerLayer[] {
  const layers: ScannerLayer[] = [];
  const seenDepths = new Set<number>();
  for (const rawLine of raw.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (trimmed.length === 0) continue;
    const layer = parseLayerLine(trimmed);
    if (seenDepths.has(layer.depth)) throw new Error(`Duplicate firewall depth: ${layer.depth}`);
    seenDepths.add(layer.depth);
    layers.push(layer);
  }
  if (layers.length === 0) throw new Error('Firewall input must contain at least one layer');
  layers.sort((a, b) => a.depth - b.depth);
  return Object.freeze(layers);
}
