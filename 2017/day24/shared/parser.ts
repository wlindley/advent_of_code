import type { BridgeComponent } from './types';

const COMPONENT_LINE_PATTERN = /^(\d+)\/(\d+)$/;

function parseComponentLine(rawLine: string, index: number): BridgeComponent {
  const line = rawLine.trim();
  const match = COMPONENT_LINE_PATTERN.exec(line);
  if (match === null) {
    throw new Error(`Invalid bridge component at line ${index + 1}: "${line}"`);
  }
  return Object.freeze({
    id: index,
    portA: Number.parseInt(match[1]!, 10),
    portB: Number.parseInt(match[2]!, 10),
  });
}

/** Parses `A/B` non-negative integer lines into frozen bridge components. */
export function parseBridgeComponents(raw: string): readonly BridgeComponent[] {
  const trimmed = raw.trim();
  if (trimmed === '') {
    throw new Error('Bridge component input cannot be empty.');
  }
  const components = trimmed.split(/\r?\n/).map(parseComponentLine);
  return Object.freeze(components);
}
