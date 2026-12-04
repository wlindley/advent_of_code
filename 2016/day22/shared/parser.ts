import { StorageCluster, type StorageNode } from './types';

const COMMAND_LINE_RE = /^root@.*df\b/;
const HEADER_LINE_RE = /^Filesystem\b/;
const NODE_LINE_RE = /^\/dev\/grid\/node-x(\d+)-y(\d+)\s+(\d+)T\s+(\d+)T\s+(\d+)T\s+(\d+)%$/;

function parseNodeLine(line: string): StorageNode {
  const match = NODE_LINE_RE.exec(line);
  if (match === null) {
    throw new Error(`Invalid node line: "${line}"`);
  }
  const x = Number(match[1]);
  const y = Number(match[2]);
  const size = Number(match[3]);
  const used = Number(match[4]);
  const avail = Number(match[5]);
  const usePct = Number(match[6]);

  if (used + avail !== size) {
    throw new Error(`Node (${x}, ${y}) has inconsistent used + avail (${used} + ${avail} !== ${size})`);
  }
  if (usePct > 100) {
    throw new Error(`Node (${x}, ${y}) has invalid use% ${usePct}%`);
  }
  return Object.freeze({ x, y, size, used, avail, usePct });
}

function arrangeRowMajor(nodes: readonly StorageNode[]): StorageCluster {
  let maxX = 0;
  let maxY = 0;
  for (const node of nodes) {
    if (node.x > maxX) maxX = node.x;
    if (node.y > maxY) maxY = node.y;
  }
  const width = maxX + 1;
  const height = maxY + 1;
  const ordered = new Array<StorageNode | undefined>(width * height);
  for (const node of nodes) {
    const idx = node.y * width + node.x;
    if (ordered[idx] !== undefined) {
      throw new Error(`Duplicate storage node at (${node.x}, ${node.y})`);
    }
    ordered[idx] = node;
  }
  if (nodes.length !== width * height) {
    throw new Error(`Storage nodes must form a dense rectangle [0..${maxX}]x[0..${maxY}]`);
  }
  return new StorageCluster(width, height, ordered as StorageNode[]);
}

/** Parses `df -h` cluster output into a validated, row-major `StorageCluster`. */
export function parseStorageCluster(raw: string): StorageCluster {
  const nodes: StorageNode[] = [];
  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.length === 0 || COMMAND_LINE_RE.test(line) || HEADER_LINE_RE.test(line)) {
      continue;
    }
    nodes.push(parseNodeLine(line));
  }
  if (nodes.length === 0) {
    throw new Error('Input contains no storage nodes');
  }
  return arrangeRowMajor(nodes);
}
