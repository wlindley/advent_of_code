import type { RoomRecord } from './types';

const ROOM_LINE_PATTERN = /^([a-z]+(?:-[a-z]+)*)-(\d+)\[([a-z]{5})\]$/;

function parseSingleRoomLine(rawLine: string, lineIndex: number): RoomRecord {
  const line = rawLine.trim();
  if (line.length === 0) {
    throw new Error(`Empty line at line ${lineIndex + 1}`);
  }
  const match = ROOM_LINE_PATTERN.exec(line);
  if (match === null) {
    throw new Error(`Malformed room entry on line ${lineIndex + 1}: "${line}"`);
  }
  const sectorId = Number(match[2]!);
  if (!Number.isSafeInteger(sectorId)) {
    throw new Error(`Sector ID exceeds safe integer range on line ${lineIndex + 1}`);
  }
  return Object.freeze({
    encryptedName: match[1]!,
    sectorId,
    checksum: match[3]!,
  });
}

/** Parses newline-separated `<name>-<sector>[<checksum>]` lines into frozen room records. */
export function parseRoomLines(raw: string): readonly RoomRecord[] {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new Error('Room input must not be empty');
  }
  const rawLines = trimmed.split(/\r?\n/);
  const rooms: RoomRecord[] = [];
  for (let i = 0; i < rawLines.length; i += 1) {
    rooms.push(parseSingleRoomLine(rawLines[i]!, i));
  }
  return Object.freeze(rooms);
}
