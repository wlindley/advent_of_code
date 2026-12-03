import { recordFrame, type ExplorerContext } from './shipMap';
import { COMMAND_STEP_LIMIT, type CardinalDirection } from './types';

function isMaskedOut(
  mask: number,
  tooHeavy: readonly number[],
  tooLight: readonly number[],
): boolean {
  for (const h of tooHeavy) {
    if ((mask & h) === h) return true;
  }
  for (const l of tooLight) {
    if ((mask & l) === mask) return true;
  }
  return false;
}

function applyMaskDiff(
  ctx: ExplorerContext,
  items: readonly string[],
  curMask: number,
  targetMask: number,
): void {
  const diff = curMask ^ targetMask;
  for (let bit = 0; bit < items.length; bit += 1) {
    if ((diff & (1 << bit)) === 0) continue;
    const item = items[bit]!;
    if ((targetMask & (1 << bit)) !== 0) {
      ctx.session.sendCommand(`take ${item}`, COMMAND_STEP_LIMIT);
      ctx.inventory.push(item);
      recordFrame(ctx, 'weigh', `take ${item}`, null, null);
    } else {
      ctx.session.sendCommand(`drop ${item}`, COMMAND_STEP_LIMIT);
      ctx.inventory.splice(ctx.inventory.indexOf(item), 1);
      recordFrame(ctx, 'weigh', `drop ${item}`, null, null);
    }
  }
}

/** Searches item subsets at the checkpoint using Gray code order with monotonicity pruning. */
export function searchAirlockWeight(ctx: ExplorerContext, sensorDir: CardinalDirection): string {
  const items = [...ctx.inventory];
  const totalMasks = 1 << items.length;
  const allMask = totalMasks - 1;
  let curMask = allMask;
  const tooHeavy: number[] = [];
  const tooLight: number[] = [];
  for (let idx = 0; idx < totalMasks; idx += 1) {
    const targetMask = allMask ^ (idx ^ (idx >> 1));
    if (isMaskedOut(targetMask, tooHeavy, tooLight)) continue;
    applyMaskDiff(ctx, items, curMask, targetMask);
    curMask = targetMask;
    const screen = ctx.session.sendCommand(sensorDir, COMMAND_STEP_LIMIT);
    if (screen.password !== null) {
      recordFrame(ctx, 'unlocked', sensorDir, 'exact', screen.password);
      return screen.password;
    }
    if (screen.alert === 'too-heavy') tooHeavy.push(curMask);
    else tooLight.push(curMask);
    recordFrame(ctx, 'weigh', sensorDir, screen.alert, null);
  }
  throw new Error('No item combination unlocked the airlock');
}
