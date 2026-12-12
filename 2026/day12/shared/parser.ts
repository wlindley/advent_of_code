import type { RoomSpec, WorkshopBlueprint } from './types';

interface ParsedRoomEntry {
  readonly room: RoomSpec;
  readonly doorCol: number;
  readonly doorRow: number;
}

function splitParagraphs(raw: string): readonly string[] {
  const normalized = raw.replace(/\r\n/g, '\n').trim();
  if (normalized.length === 0) {
    throw new Error('Workshop blueprint input cannot be empty');
  }
  const parts = normalized.split(/\n\s*\n/);
  for (let i = 0; i < parts.length; i += 1) {
    parts[i] = parts[i]!.trim();
  }
  if (parts.length % 3 !== 0) {
    throw new Error('Each room must have header, recursive, and mundane paragraphs');
  }
  return parts;
}

function parseRoomHeader(header: string): string {
  const match = /^Room "(.)":$/.exec(header);
  if (match === null) {
    throw new Error(`Invalid room header: ${header}`);
  }
  return match[1]!;
}

function validateSquareGrid(block: string, label: string): readonly string[] {
  const rows = block.split('\n');
  for (let i = 0; i < rows.length; i += 1) {
    rows[i] = rows[i]!.trim();
  }
  const size = rows.length;
  for (const row of rows) {
    if (row.length !== size) {
      throw new Error(`${label} grid is not square (${size} rows)`);
    }
  }
  return Object.freeze(rows);
}

function validateMundaneChars(rows: readonly string[]): void {
  const size = rows.length;
  for (let r = 0; r < size; r += 1) {
    const row = rows[r]!;
    for (let c = 0; c < size; c += 1) {
      const ch = row[c]!;
      if (ch !== '#' && ch !== '.') {
        throw new Error(`Invalid mundane cell "${ch}" at (${r}, ${c})`);
      }
    }
  }
}

function columnEdge(rows: readonly string[], col: number): string {
  let out = '';
  for (let r = 0; r < rows.length; r += 1) {
    out += rows[r]![col]!;
  }
  return out;
}

function findSingleOpening(edge: string, wallLabel: string): number {
  let found = -1;
  for (let i = 0; i < edge.length; i += 1) {
    if (edge[i] === '.') {
      if (found !== -1) {
        throw new Error(`Multiple openings on ${wallLabel} wall`);
      }
      found = i;
    }
  }
  if (found === -1) {
    throw new Error(`Missing opening on ${wallLabel} wall`);
  }
  return found;
}

function extractRoomDoors(rows: readonly string[]): { readonly doorCol: number; readonly doorRow: number } {
  const m = rows.length;
  if (m < 3) {
    throw new Error(`Mundane grid must be at least 3x3, got ${m}x${m}`);
  }
  validateMundaneChars(rows);
  const doorN = findSingleOpening(rows[0]!, 'north');
  const doorS = findSingleOpening(rows[m - 1]!, 'south');
  const doorW = findSingleOpening(columnEdge(rows, 0), 'west');
  const doorE = findSingleOpening(columnEdge(rows, m - 1), 'east');
  if (doorN !== doorS || doorN === 0 || doorN === m - 1) {
    throw new Error('North and South doorways must align on an interior column');
  }
  if (doorW !== doorE || doorW === 0 || doorW === m - 1) {
    throw new Error('West and East doorways must align on an interior row');
  }
  return { doorCol: doorN, doorRow: doorW };
}

function validateReferences(rooms: Readonly<Record<string, RoomSpec>>, roomOrder: readonly string[]): void {
  for (const name of roomOrder) {
    for (const row of rooms[name]!.recursiveGrid) {
      for (let c = 0; c < row.length; c += 1) {
        const ref = row[c]!;
        if (rooms[ref] === undefined) {
          throw new Error(`Room "${name}" references unknown room "${ref}"`);
        }
      }
    }
  }
}

function validateConsistency(entries: readonly ParsedRoomEntry[], expected: ParsedRoomEntry): void {
  const recSize = expected.room.recursiveGrid.length;
  const munSize = expected.room.mundaneGrid.length;
  if (recSize % 2 === 0) {
    throw new Error(`Recursive room size must be odd, got ${recSize}`);
  }
  for (const entry of entries) {
    if (entry.room.recursiveGrid.length !== recSize) {
      throw new Error(`Recursive size mismatch on room "${entry.room.name}"`);
    }
    if (entry.room.mundaneGrid.length !== munSize) {
      throw new Error(`Mundane size mismatch on room "${entry.room.name}"`);
    }
    if (entry.doorCol !== expected.doorCol || entry.doorRow !== expected.doorRow) {
      throw new Error(`Doorway position mismatch on room "${entry.room.name}"`);
    }
  }
}

function parseRoomEntry(
  header: string,
  recBlock: string,
  munBlock: string,
  seenRooms: Record<string, RoomSpec>,
): ParsedRoomEntry {
  const name = parseRoomHeader(header);
  if (seenRooms[name] !== undefined) {
    throw new Error(`Duplicate room "${name}"`);
  }
  const recursiveGrid = validateSquareGrid(recBlock, `Recursive "${name}"`);
  const mundaneGrid = validateSquareGrid(munBlock, `Mundane "${name}"`);
  const doors = extractRoomDoors(mundaneGrid);
  const room: RoomSpec = Object.freeze({ name, recursiveGrid, mundaneGrid });
  seenRooms[name] = room;
  return { room, doorCol: doors.doorCol, doorRow: doors.doorRow };
}

/** Parses and validates a workshop schematic of recursive and mundane room templates. */
export function parseWorkshopBlueprint(raw: string): WorkshopBlueprint {
  const parts = splitParagraphs(raw);
  const entries: ParsedRoomEntry[] = [];
  const rooms: Record<string, RoomSpec> = {};
  const roomOrder: string[] = [];

  for (let i = 0; i < parts.length; i += 3) {
    const entry = parseRoomEntry(parts[i]!, parts[i + 1]!, parts[i + 2]!, rooms);
    roomOrder.push(entry.room.name);
    entries.push(entry);
  }
  const first = entries[0]!;
  validateConsistency(entries, first);
  validateReferences(rooms, roomOrder);

  return Object.freeze({
    rooms: Object.freeze(rooms),
    roomOrder: Object.freeze(roomOrder),
    recursiveSize: first.room.recursiveGrid.length,
    mundaneSize: first.room.mundaneGrid.length,
    doorCol: first.doorCol,
    doorRow: first.doorRow,
  });
}
