/**
 * Compact synthetic 50-NIC Intcode network program exercising packet routing,
 * NAT overwrites, and repeated-NAT idle wakeups:
 * - NIC 0 emits (1, 10, 42) once; later when woken with y===142 sends (2, 10, 142), else (255, x, y).
 * - NIC 1 adds 100 to incoming y and sends (255, x, y+100) => 142.
 * - NIC 2 sends (255, x, 200), overwriting NAT 142 -> 200 before NIC 0 repeats 200.
 * - NICs 3..49 poll -1 forever without halting.
 */
export const EXAMPLE_NIC_PROGRAM = [
  '3,120,1008,120,0,121,1005,121,26,1008,120,1,121,1005,121,68,1008,120,2,121,1005,121,92,1105,1,112',
  '104,1,104,10,104,42,3,120,1008,120,-1,122,1005,122,32,3,121,1008,121,142,122,1005,122,59,104,255,4,120,4,121,1105,1,32,104,2,4,120,4,121,1105,1,32',
  '3,120,1008,120,-1,122,1005,122,68,3,121,1001,121,100,121,104,255,4,120,4,121,1105,1,68',
  '3,120,1008,120,-1,122,1005,122,92,3,121,104,255,4,120,104,200,1105,1,92',
  '3,120,1105,1,112',
].join(',');

/** Expected Part 1 answer for `EXAMPLE_NIC_PROGRAM`. */
export const EXAMPLE_PART1_ANSWER = '142';

/** Expected Part 2 answer for `EXAMPLE_NIC_PROGRAM`. */
export const EXAMPLE_PART2_ANSWER = '200';
