import { DIR_DELTA, type CryostasisTraceFrame, type ShipRoomNode } from '../../shared';

const STEP_X = 114;
const STEP_Y = 78;
const PAD_X = 80;
const PAD_Y = 54;

interface MapBounds {
  readonly minX: number;
  readonly maxX: number;
  readonly minY: number;
  readonly maxY: number;
}

function computeBounds(rooms: readonly ShipRoomNode[]): MapBounds {
  let minX = 0;
  let maxX = 0;
  let minY = 0;
  let maxY = 0;
  for (const r of rooms) {
    if (r.x < minX) minX = r.x;
    if (r.x > maxX) maxX = r.x;
    if (r.y < minY) minY = r.y;
    if (r.y > maxY) maxY = r.y;
  }
  return { minX, maxX, minY, maxY };
}

function projectX(x: number, bounds: MapBounds): number {
  return (x - bounds.minX) * STEP_X + PAD_X;
}

function projectY(y: number, bounds: MapBounds): number {
  return (y - bounds.minY) * STEP_Y + PAD_Y;
}

function truncateName(name: string, maxLen: number): string {
  return name.length <= maxLen ? name : `${name.slice(0, maxLen - 1)}…`;
}

function renderEdges(rooms: readonly ShipRoomNode[], bounds: MapBounds) {
  const byName = new Map(rooms.map((r) => [r.name, r]));
  const seen = new Set<string>();
  const lines = [];
  for (const room of rooms) {
    for (const [, targetName] of room.neighbors) {
      const key = room.name < targetName ? `${room.name}|${targetName}` : `${targetName}|${room.name}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const target = byName.get(targetName);
      if (!target) continue;
      lines.push(
        <line
          key={key}
          x1={projectX(room.x, bounds)}
          y1={projectY(room.y, bounds)}
          x2={projectX(target.x, bounds)}
          y2={projectY(target.y, bounds)}
          stroke="var(--border)"
          strokeWidth={2.5}
        />,
      );
    }
  }
  return lines;
}

function renderSensorLink(
  frame: CryostasisTraceFrame,
  rooms: readonly ShipRoomNode[],
  bounds: MapBounds,
) {
  if (frame.checkpointRoom === null || frame.sensorDirection === null) return null;
  const cp = rooms.find((r) => r.name === frame.checkpointRoom);
  if (!cp) return null;
  const [dx, dy] = DIR_DELTA[frame.sensorDirection];
  const x1 = projectX(cp.x, bounds);
  const y1 = projectY(cp.y, bounds);
  const x2 = x1 + dx * 64;
  const y2 = y1 + dy * 46;
  const color = frame.phase === 'unlocked' ? 'var(--ok)' : 'var(--gold)';
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={2.2} strokeDasharray="5 3" />
      <circle cx={x2} cy={y2} r={11} fill="var(--surface)" stroke={color} strokeWidth={2} />
      <text x={x2} y={y2 + 3} textAnchor="middle" fill={color} fontSize={8} fontWeight={700}>
        {frame.phase === 'unlocked' ? 'OK' : 'WT'}
      </text>
    </g>
  );
}

function renderRoomNode(room: ShipRoomNode, isCurrent: boolean, bounds: MapBounds) {
  const cx = projectX(room.x, bounds);
  const cy = projectY(room.y, bounds);
  const stroke = isCurrent ? 'var(--accent)' : room.isCheckpoint ? 'var(--gold)' : 'var(--border)';
  const safeCount = room.safeItems.length;
  const hazardCount = room.hazardItems.length;
  const subtitle = room.isCheckpoint
    ? 'checkpoint'
    : safeCount > 0 || hazardCount > 0
      ? `+${safeCount} / !${hazardCount}`
      : `${room.doors.length} doors`;

  return (
    <g key={room.name}>
      <rect
        x={cx - 46}
        y={cy - 21}
        width={92}
        height={42}
        rx={8}
        fill="var(--surface)"
        stroke={stroke}
        strokeWidth={isCurrent ? 2.6 : 1.5}
      />
      <text x={cx} y={cy - 3} textAnchor="middle" fill="var(--text)" fontSize={9.5} fontWeight={700}>
        {truncateName(room.name, 14)}
      </text>
      <text x={cx} y={cy + 11} textAnchor="middle" fill="var(--muted)" fontSize={8}>
        {subtitle}
      </text>
      {isCurrent ? (
        <circle cx={cx + 38} cy={cy - 14} r={5} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.5} />
      ) : null}
    </g>
  );
}

/** Light-mode SVG map of the discovered starship rooms, corridors, sensor, and droid beacon. */
export function ShipMapSvg({ frame }: { readonly frame: CryostasisTraceFrame }) {
  const bounds = computeBounds(frame.rooms);
  const width = Math.max(460, (bounds.maxX - bounds.minX) * STEP_X + PAD_X * 2);
  const height = Math.max(250, (bounds.maxY - bounds.minY) * STEP_Y + PAD_Y * 2);

  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: '8px', padding: '0.6rem', background: 'var(--surface)' }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Discovered starship room graph and pressure sensor map"
        style={{ width: '100%', maxHeight: '420px', display: 'block', background: 'var(--bg)', borderRadius: '6px', border: '1px solid var(--border)' }}
      >
        {renderEdges(frame.rooms, bounds)}
        {renderSensorLink(frame, frame.rooms, bounds)}
        {frame.rooms.map((room) => renderRoomNode(room, room.name === frame.currentRoom, bounds))}
      </svg>
    </div>
  );
}
