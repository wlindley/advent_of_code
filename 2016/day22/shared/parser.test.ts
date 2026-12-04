import { describe, expect, it } from 'vitest';
import { parseStorageCluster } from './parser';
import { StorageCluster, type StorageNode } from './types';

const EXAMPLE_INPUT = [
  'Filesystem            Size  Used  Avail  Use%',
  '/dev/grid/node-x0-y0   10T    8T     2T   80%',
  '/dev/grid/node-x0-y1   11T    6T     5T   54%',
  '/dev/grid/node-x0-y2   32T   28T     4T   87%',
  '/dev/grid/node-x1-y0    9T    7T     2T   77%',
  '/dev/grid/node-x1-y1    8T    0T     8T    0%',
  '/dev/grid/node-x1-y2   11T    7T     4T   63%',
  '/dev/grid/node-x2-y0   10T    6T     4T   60%',
  '/dev/grid/node-x2-y1    9T    8T     1T   88%',
  '/dev/grid/node-x2-y2    9T    6T     3T   66%',
].join('\n');

describe('parseStorageCluster', () => {
  it('parses the 3x3 example in canonical row-major order', () => {
    const cluster = parseStorageCluster(EXAMPLE_INPUT);

    expect(cluster.width).toBe(3);
    expect(cluster.height).toBe(3);
    expect(cluster.nodeCount).toBe(9);
    expect(cluster.goalStartIndex).toBe(2);
    expect(cluster.targetIndex).toBe(0);
    expect(cluster.indexOf(2, 1)).toBe(5);
    expect(cluster.at(0, 2)).toEqual({ x: 0, y: 2, size: 32, used: 28, avail: 4, usePct: 87 });
    expect(cluster.nodeAtIndex(4)).toEqual({ x: 1, y: 1, size: 8, used: 0, avail: 8, usePct: 0 });
    expect(Object.isFrozen(cluster)).toBe(true);
    expect(Object.isFrozen(cluster.nodes)).toBe(true);
  });

  it('ignores command header, column header, blank lines, and reorders unsorted lines', () => {
    const raw = [
      'root@ebhq-gridcenter# df -h',
      '',
      'Filesystem              Size  Used  Avail  Use%',
      '/dev/grid/node-x1-y0    9T    0T     9T    0%',
      '',
      '/dev/grid/node-x0-y0   10T    4T     6T   40%',
    ].join('\n');

    const cluster = parseStorageCluster(raw);
    expect(cluster.width).toBe(2);
    expect(cluster.height).toBe(1);
    expect(cluster.nodeAtIndex(0).x).toBe(0);
    expect(cluster.nodeAtIndex(1).x).toBe(1);
  });

  it('rejects empty or header-only input', () => {
    expect(() => parseStorageCluster('')).toThrow(/no storage nodes/i);
    expect(() => parseStorageCluster('root@host# df -h\nFilesystem  Size  Used\n')).toThrow(/no storage nodes/i);
  });

  it('rejects malformed node lines', () => {
    expect(() => parseStorageCluster('/dev/sda1 10T 5T 5T 50%')).toThrow(/invalid node line/i);
  });

  it('rejects inconsistent used + avail !== size', () => {
    const bad = '/dev/grid/node-x0-y0 10T 5T 4T 50%';
    expect(() => parseStorageCluster(bad)).toThrow(/used \+ avail/i);
  });

  it('rejects usePct > 100', () => {
    const bad = '/dev/grid/node-x0-y0 10T 5T 5T 101%';
    expect(() => parseStorageCluster(bad)).toThrow(/use%/i);
  });

  it('rejects duplicate coordinates', () => {
    const dup = [
      '/dev/grid/node-x0-y0 10T 5T 5T 50%',
      '/dev/grid/node-x0-y0 10T 5T 5T 50%',
    ].join('\n');
    expect(() => parseStorageCluster(dup)).toThrow(/duplicate/i);
  });

  it('rejects sparse or incomplete grids', () => {
    const sparse = [
      '/dev/grid/node-x0-y0 10T 5T 5T 50%',
      '/dev/grid/node-x1-y1 10T 5T 5T 50%',
    ].join('\n');
    expect(() => parseStorageCluster(sparse)).toThrow(/dense rectangle/i);
  });
});

describe('StorageCluster bounds and constructor invariants', () => {
  const sampleNode: StorageNode = { x: 0, y: 0, size: 10, used: 5, avail: 5, usePct: 50 };

  it('rejects invalid dimensions or mismatched node counts', () => {
    expect(() => new StorageCluster(0, 1, [])).toThrow(RangeError);
    expect(() => new StorageCluster(1, 0, [])).toThrow(RangeError);
    expect(() => new StorageCluster(1.5, 1, [sampleNode])).toThrow(RangeError);
    expect(() => new StorageCluster(1, 1.5, [sampleNode])).toThrow(RangeError);
    expect(() => new StorageCluster(2, 1, [sampleNode])).toThrow(RangeError);
  });

  it('rejects out-of-bounds coordinates and indices', () => {
    const cluster = new StorageCluster(1, 1, [sampleNode]);
    expect(() => cluster.indexOf(-1, 0)).toThrow(RangeError);
    expect(() => cluster.indexOf(1, 0)).toThrow(RangeError);
    expect(() => cluster.indexOf(0, -1)).toThrow(RangeError);
    expect(() => cluster.indexOf(0, 1)).toThrow(RangeError);
    expect(() => cluster.indexOf(0.5, 0)).toThrow(RangeError);
    expect(() => cluster.indexOf(0, 0.5)).toThrow(RangeError);
    expect(() => cluster.at(1, 0)).toThrow(RangeError);
    expect(() => cluster.nodeAtIndex(-1)).toThrow(RangeError);
    expect(() => cluster.nodeAtIndex(1)).toThrow(RangeError);
    expect(() => cluster.nodeAtIndex(0.5)).toThrow(RangeError);
  });
});
