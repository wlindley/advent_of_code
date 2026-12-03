export const WAYPOINT_COLORS = Object.freeze(['r', 'o', 'y', 'g', 'b', 'v'] as const);

export type WaypointColor = (typeof WAYPOINT_COLORS)[number];

export interface WaypointColorMeta {
  readonly code: WaypointColor;
  readonly name: string;
  readonly hex: string;
  readonly textHex: string;
}

export const WAYPOINT_COLOR_META: Readonly<Record<WaypointColor, WaypointColorMeta>> =
  Object.freeze({
    r: Object.freeze({ code: 'r', name: 'Red', hex: '#dc2626', textHex: '#ffffff' }),
    o: Object.freeze({ code: 'o', name: 'Orange', hex: '#ea580c', textHex: '#ffffff' }),
    y: Object.freeze({ code: 'y', name: 'Yellow', hex: '#eab308', textHex: '#1f2937' }),
    g: Object.freeze({ code: 'g', name: 'Green', hex: '#16a34a', textHex: '#ffffff' }),
    b: Object.freeze({ code: 'b', name: 'Blue', hex: '#2563eb', textHex: '#ffffff' }),
    v: Object.freeze({ code: 'v', name: 'Violet', hex: '#7c3aed', textHex: '#ffffff' }),
  });

const WAYPOINT_COLOR_SET: ReadonlySet<string> = new Set(WAYPOINT_COLORS);

/** Prototype-safe guard verifying whether `ch` is a valid rainbow waypoint code. */
export function isWaypointColor(ch: string): ch is WaypointColor {
  return WAYPOINT_COLOR_SET.has(ch);
}

/** Parses one character at `index` into a `WaypointColor` or throws `SyntaxError`. */
export function parseWaypointColor(ch: string, index: number): WaypointColor {
  if (!isWaypointColor(ch)) {
    throw new SyntaxError(`Invalid waypoint color '${ch}' at index ${index}`);
  }
  return ch;
}
