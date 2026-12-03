import { sampleTraceIndices } from '../../../shared/core';
import type { IntcodeProgram } from '../../shared/intcode';
import { DroidSession, isItemSafe } from './droidSession';
import {
  COMMAND_STEP_LIMIT,
  DIR_DELTA,
  OPPOSITE_DIR,
  type CardinalDirection,
  type CryostasisTraceFrame,
  type ParsedRoomScreen,
} from './types';
import {
  createExplorerContext,
  findShortestPath,
  recordFrame,
  registerRoom,
  type ExplorerContext,
  type MutableRoom,
} from './shipMap';
import { searchAirlockWeight } from './weightSearch';

export interface ExplorationOutcome {
  readonly password: string;
  readonly frames: readonly CryostasisTraceFrame[];
}

function allocateCoords(
  occupied: ReadonlySet<string>,
  baseX: number,
  baseY: number,
  dir: CardinalDirection,
): readonly [number, number] {
  const [dx, dy] = DIR_DELTA[dir];
  let x = baseX + dx;
  let y = baseY + dy;
  while (occupied.has(`${x},${y}`)) {
    x += dx;
    y += dy;
  }
  return [x, y];
}

function hasNeighborDir(room: MutableRoom, dir: CardinalDirection): boolean {
  return room.neighbors.some(([edgeDir]) => edgeDir === dir);
}

function probeAndCollectRoomItems(
  ctx: ExplorerContext,
  room: MutableRoom,
  items: readonly string[],
): void {
  const probeDir = room.doors[0]!;
  for (const item of items) {
    if (isItemSafe(ctx.program, ctx.pathFromStart, item, probeDir)) {
      ctx.session.sendCommand(`take ${item}`, COMMAND_STEP_LIMIT);
      ctx.inventory.push(item);
      room.safeItems.push(item);
      recordFrame(ctx, 'probe', `take ${item}`, null, null);
    } else {
      ctx.hazards.push(item);
      room.hazardItems.push(item);
      recordFrame(ctx, 'probe', `skip ${item}`, null, null);
    }
  }
}

function handleVisitedRoom(
  ctx: ExplorerContext,
  curRoom: MutableRoom,
  dir: CardinalDirection,
  targetName: string,
): void {
  const target = ctx.rooms.get(targetName)!;
  const back = OPPOSITE_DIR[dir];
  curRoom.neighbors.push([dir, target.name]);
  target.neighbors.push([back, curRoom.name]);
  ctx.currentRoom = target.name;
  recordFrame(ctx, 'explore', dir, null, null);
  ctx.session.sendCommand(back, COMMAND_STEP_LIMIT);
  ctx.currentRoom = curRoom.name;
  recordFrame(ctx, 'explore', back, null, null);
}

function handleNewRoom(
  ctx: ExplorerContext,
  curRoom: MutableRoom,
  dir: CardinalDirection,
  nextScreen: ParsedRoomScreen,
): void {
  const [nx, ny] = allocateCoords(ctx.occupiedCoords, curRoom.x, curRoom.y, dir);
  const nextRoom = registerRoom(ctx, nextScreen.roomName, nx, ny, nextScreen.doors);
  const back = OPPOSITE_DIR[dir];
  curRoom.neighbors.push([dir, nextRoom.name]);
  nextRoom.neighbors.push([back, curRoom.name]);
  ctx.pathFromStart.push(dir);
  ctx.currentRoom = nextRoom.name;
  recordFrame(ctx, 'explore', dir, null, null);
  exploreRoom(ctx, nextScreen);
  if (ctx.unlockedPassword !== null) return;
  ctx.session.sendCommand(back, COMMAND_STEP_LIMIT);
  ctx.pathFromStart.pop();
  ctx.currentRoom = curRoom.name;
  recordFrame(ctx, 'explore', back, null, null);
}

function stepDoor(ctx: ExplorerContext, curRoom: MutableRoom, dir: CardinalDirection): void {
  if (hasNeighborDir(curRoom, dir)) return;
  const next = ctx.session.sendCommand(dir, COMMAND_STEP_LIMIT);
  if (next.password !== null) {
    ctx.unlockedPassword = next.password;
    ctx.checkpointRoom = curRoom.name;
    ctx.sensorDirection = dir;
    curRoom.isCheckpoint = true;
    recordFrame(ctx, 'unlocked', dir, 'exact', next.password);
    return;
  }
  if (next.alert !== null) {
    ctx.checkpointRoom = curRoom.name;
    ctx.sensorDirection = dir;
    curRoom.isCheckpoint = true;
    recordFrame(ctx, 'explore', dir, next.alert, null);
    return;
  }
  if (ctx.rooms.has(next.roomName)) handleVisitedRoom(ctx, curRoom, dir, next.roomName);
  else handleNewRoom(ctx, curRoom, dir, next);
}

function exploreRoom(ctx: ExplorerContext, screen: ParsedRoomScreen): void {
  const curRoom = ctx.rooms.get(screen.roomName)!;
  probeAndCollectRoomItems(ctx, curRoom, screen.items);
  for (const dir of curRoom.doors) {
    stepDoor(ctx, curRoom, dir);
    if (ctx.unlockedPassword !== null) return;
  }
}

function sampleFrames(
  frames: readonly CryostasisTraceFrame[],
  maxTraceSteps: number,
): readonly CryostasisTraceFrame[] {
  const indices = sampleTraceIndices(frames.length, maxTraceSteps);
  return Object.freeze(indices.map((i) => frames[i]!));
}

/** Auto-explores the starship, collects safe items, travels to checkpoint, and unlocks airlock. */
export function exploreAndUnlock(
  program: IntcodeProgram,
  options: { readonly recordTrace: boolean; readonly maxTraceSteps: number },
): ExplorationOutcome {
  const session = new DroidSession(program);
  const boot = session.boot(COMMAND_STEP_LIMIT);
  const ctx = createExplorerContext(program, session, boot.roomName, options.recordTrace);
  registerRoom(ctx, boot.roomName, 0, 0, boot.doors);
  recordFrame(ctx, 'explore', 'boot', null, null);
  exploreRoom(ctx, boot);
  if (ctx.unlockedPassword !== null) {
    return { password: ctx.unlockedPassword, frames: sampleFrames(ctx.frames, options.maxTraceSteps) };
  }
  if (ctx.checkpointRoom === null || ctx.sensorDirection === null) {
    throw new Error('Security checkpoint not found');
  }
  for (const dir of findShortestPath(ctx.rooms, boot.roomName, ctx.checkpointRoom)) {
    ctx.currentRoom = session.sendCommand(dir, COMMAND_STEP_LIMIT).roomName;
    recordFrame(ctx, 'travel', dir, null, null);
  }
  const password = searchAirlockWeight(ctx, ctx.sensorDirection);
  return { password, frames: sampleFrames(ctx.frames, options.maxTraceSteps) };
}
