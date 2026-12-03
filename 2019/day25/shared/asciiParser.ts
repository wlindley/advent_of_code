import type { CardinalDirection, ParsedRoomScreen } from './types';

const VALID_DOORS: ReadonlySet<string> = new Set(['north', 'south', 'east', 'west']);

/** Decodes Intcode output codepoints into an ASCII string. */
export function decodeAscii(values: readonly bigint[]): string {
  let out = '';
  for (const value of values) {
    out += String.fromCharCode(Number(value));
  }
  return out;
}

function extractLastRoomSection(text: string): {
  readonly roomName: string;
  readonly section: string;
} {
  const pattern = /^== (.+?) ==$/gm;
  let lastMatch: RegExpExecArray | null = null;
  let nextMatch = pattern.exec(text);
  while (nextMatch !== null) {
    lastMatch = nextMatch;
    nextMatch = pattern.exec(text);
  }
  if (lastMatch === null) {
    return { roomName: '', section: text };
  }
  return { roomName: lastMatch[1]!, section: text.slice(lastMatch.index) };
}

function parseBulletList(section: string, heading: string): readonly string[] {
  const lines = section.split(/\r?\n/);
  const headingIndex = lines.indexOf(heading);
  if (headingIndex === -1) {
    return Object.freeze([]);
  }
  const items: string[] = [];
  for (let i = headingIndex + 1; i < lines.length; i += 1) {
    const line = lines[i]!;
    if (!line.startsWith('- ')) break;
    items.push(line.slice(2).trim());
  }
  return Object.freeze(items);
}

function parseDoors(section: string): readonly CardinalDirection[] {
  const raw = parseBulletList(section, 'Doors here lead:');
  const doors: CardinalDirection[] = [];
  for (const entry of raw) {
    if (VALID_DOORS.has(entry)) {
      doors.push(entry as CardinalDirection);
    }
  }
  return Object.freeze(doors);
}

function parseAlert(text: string): 'too-heavy' | 'too-light' | null {
  if (/lighter than the detected value/i.test(text)) return 'too-heavy';
  if (/heavier than the detected value/i.test(text)) return 'too-light';
  return null;
}

function parsePassword(text: string): string | null {
  const match = /typing (\d+) on the keypad/i.exec(text);
  return match !== null ? match[1]! : null;
}

/** Parses the final room view, doors, items, alerts, and keypad code from console text. */
export function parseRoomScreen(text: string): ParsedRoomScreen {
  const { roomName, section } = extractLastRoomSection(text);
  return {
    roomName,
    doors: parseDoors(section),
    items: parseBulletList(section, 'Items here:'),
    alert: parseAlert(text),
    password: parsePassword(text),
    waitingForCommand: /Command\?\s*$/.test(text.trimEnd()),
    rawText: text,
  };
}
