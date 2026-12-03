import type { GuardLogAction, GuardLogEntry } from './types';

const LOG_LINE_RE = /^\[(\d{4}-\d{2}-\d{2}) (\d{2}):(\d{2})\] (.+)$/;
const SHIFT_ACTION_RE = /^Guard #(\d+) begins shift$/;

function parseAction(text: string, lineNumber: number): GuardLogAction {
  if (text === 'falls asleep') {
    return Object.freeze({ kind: 'falls-asleep' as const });
  }
  if (text === 'wakes up') {
    return Object.freeze({ kind: 'wakes-up' as const });
  }
  const shiftMatch = SHIFT_ACTION_RE.exec(text);
  if (!shiftMatch) {
    throw new SyntaxError(`Unrecognized guard action on line ${lineNumber}: "${text}"`);
  }
  return Object.freeze({ kind: 'begin-shift' as const, guardId: Number(shiftMatch[1]!) });
}

function parseLogLine(line: string, lineNumber: number): GuardLogEntry {
  const match = LOG_LINE_RE.exec(line);
  if (!match) {
    throw new SyntaxError(`Invalid guard log line ${lineNumber}: "${line}"`);
  }
  const date = match[1]!;
  const hourStr = match[2]!;
  const minuteStr = match[3]!;
  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  if (hour > 23) {
    throw new RangeError(`Invalid hour ${hour} on line ${lineNumber}`);
  }
  if (minute > 59) {
    throw new RangeError(`Invalid minute ${minute} on line ${lineNumber}`);
  }
  return Object.freeze({
    timestamp: `${date} ${hourStr}:${minuteStr}`,
    hour,
    minute,
    action: parseAction(match[4]!, lineNumber),
  });
}

function compareLogEntries(a: GuardLogEntry, b: GuardLogEntry): number {
  if (a.timestamp < b.timestamp) return -1;
  if (a.timestamp > b.timestamp) return 1;
  return 0;
}

/** Parses and chronologically sorts `[YYYY-MM-DD HH:MM] ...` guard log records. */
export function parseGuardLog(raw: string): readonly GuardLogEntry[] {
  const lines = raw.split(/\r?\n/);
  const entries: GuardLogEntry[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i]!.trim();
    if (trimmed.length === 0) continue;
    entries.push(parseLogLine(trimmed, i + 1));
  }
  if (entries.length === 0) {
    throw new RangeError('Guard log cannot be empty');
  }
  entries.sort(compareLogEntries);
  return Object.freeze(entries);
}
