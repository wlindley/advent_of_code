interface SubgroupContext {
  readonly items: readonly number[];
  readonly groupCount: number;
  readonly target: number;
  readonly suffixSums: Float64Array;
  readonly used: Uint8Array;
  readonly chosen: number[];
}

function buildSuffixSums(items: readonly number[]): Float64Array {
  const suffixSums = new Float64Array(items.length + 1);
  for (let i = items.length - 1; i >= 0; i -= 1) {
    suffixSums[i] = suffixSums[i + 1]! + items[i]!;
  }
  return suffixSums;
}

function extractRemaining(items: readonly number[], used: Uint8Array): readonly number[] {
  const rest: number[] = [];
  for (let i = 0; i < items.length; i += 1) {
    if (used[i] === 0) rest.push(items[i]!);
  }
  return rest;
}

function reconstructTwoGroups(
  sortedDesc: readonly number[],
  parentItem: Int32Array,
  need: number,
): readonly (readonly number[])[] {
  const used = new Uint8Array(sortedDesc.length);
  used[0] = 1;
  let sum = need;
  while (sum > 0) {
    const idx = parentItem[sum]!;
    used[idx] = 1;
    sum -= sortedDesc[idx]!;
  }
  const groupA: number[] = [];
  const groupB: number[] = [];
  for (let i = 0; i < sortedDesc.length; i += 1) {
    if (used[i] === 1) groupA.push(sortedDesc[i]!);
    else groupB.push(sortedDesc[i]!);
  }
  return Object.freeze([Object.freeze(groupA), Object.freeze(groupB)]);
}

function partitionIntoTwo(
  sortedDesc: readonly number[],
  target: number,
): readonly (readonly number[])[] | null {
  const need = target - sortedDesc[0]!;
  const parentItem = new Int32Array(need + 1).fill(-1);
  parentItem[0] = -2;
  let maxReach = 0;
  for (let i = 1; i < sortedDesc.length && parentItem[need] === -1; i += 1) {
    const weight = sortedDesc[i]!;
    if (weight > need) continue;
    const upper = Math.min(maxReach, need - weight);
    for (let s = upper; s >= 0; s -= 1) {
      if (parentItem[s] !== -1 && parentItem[s + weight] === -1) {
        parentItem[s + weight] = i;
      }
    }
    maxReach = Math.min(need, maxReach + weight);
  }
  if (parentItem[need] === -1) return null;
  return reconstructTwoGroups(sortedDesc, parentItem, need);
}

function searchFirstGroup(
  ctx: SubgroupContext,
  start: number,
  remainingSum: number,
): readonly (readonly number[])[] | null {
  if (remainingSum === 0) {
    const rest = extractRemaining(ctx.items, ctx.used);
    const tail = partitionEqualGroups(rest, ctx.groupCount - 1, ctx.target);
    if (tail === null) return null;
    return Object.freeze([Object.freeze([...ctx.chosen]), ...tail]);
  }
  for (let i = start; i < ctx.items.length; i += 1) {
    if (ctx.suffixSums[i]! < remainingSum) break;
    const weight = ctx.items[i]!;
    if (weight > remainingSum) continue;
    if (i > start && weight === ctx.items[i - 1]) continue;
    ctx.used[i] = 1;
    ctx.chosen.push(weight);
    const found = searchFirstGroup(ctx, i + 1, remainingSum - weight);
    if (found !== null) return found;
    ctx.chosen.pop();
    ctx.used[i] = 0;
  }
  return null;
}

/**
 * Exact witness-constructing `groupCount`-way equal-sum partitioner for descending
 * positive weights whose total is `groupCount * target` and `sortedDesc[0] <= target`.
 */
export function partitionEqualGroups(
  sortedDesc: readonly number[],
  groupCount: number,
  target: number,
): readonly (readonly number[])[] | null {
  if (groupCount === 1) return Object.freeze([Object.freeze([...sortedDesc])]);
  if (groupCount === 2) return partitionIntoTwo(sortedDesc, target);
  const used = new Uint8Array(sortedDesc.length);
  used[0] = 1;
  const ctx: SubgroupContext = {
    items: sortedDesc,
    groupCount,
    target,
    suffixSums: buildSuffixSums(sortedDesc),
    used,
    chosen: [sortedDesc[0]!],
  };
  return searchFirstGroup(ctx, 1, target - sortedDesc[0]!);
}
