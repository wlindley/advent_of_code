import { describe, expect, it } from 'vitest';
import { parseIntcodeProgram } from '../../shared/intcode';
import { DroidSession, isItemSafe } from './droidSession';
import { EXAMPLE_CRYOSTASIS_PROGRAM } from './exampleProgram';
import { PROBE_STEP_LIMIT } from './types';

describe('DroidSession and isItemSafe', () => {
  it('boots and sends commands on the example starship ROM', () => {
    const program = parseIntcodeProgram(EXAMPLE_CRYOSTASIS_PROGRAM);
    const session = new DroidSession(program);
    const boot = session.boot(PROBE_STEP_LIMIT);
    expect(boot.roomName).toBe('Hull Breach');
    expect(boot.doors).toEqual(['north', 'east']);
    expect(boot.items).toEqual(['pebble']);
    expect(session.isHalted).toBe(false);

    const moved = session.sendCommand('north', PROBE_STEP_LIMIT);
    expect(moved.roomName).toBe('Storage');
    expect(moved.items).toContain('coin');
    expect(moved.items).toContain('molten lava');
  });

  it('classifies safe items, halt hazards, and stuck hazards accurately', () => {
    const program = parseIntcodeProgram(EXAMPLE_CRYOSTASIS_PROGRAM);
    expect(isItemSafe(program, [], 'pebble', 'north')).toBe(true);
    expect(isItemSafe(program, ['north'], 'molten lava', 'south')).toBe(false);
    expect(isItemSafe(program, ['east'], 'giant electromagnet', 'west')).toBe(false);
    expect(isItemSafe(program, ['east'], 'wrench', 'west')).toBe(true);
  });

  it('rejects items that cause an infinite loop or silent non-prompt exit', () => {
    // Mini ROM: outputs boot screen, reads command; on 't' loops forever (1105,1,<loop>)
    const out = (text: string): number[] =>
      Array.from(text, (ch) => [104, ch.charCodeAt(0)]).flat();
    const header = out('== Lab ==\n\nDoors here lead:\n- north\n\nItems here:\n- infinite loop\n\nCommand?\n');
    const readAddr = 200;
    const loopStart = header.length;
    const rom = [
      ...header,
      3, readAddr,
      1008, readAddr, 10, readAddr + 1,
      1006, readAddr + 1, loopStart,
      1105, 1, loopStart + 11,
    ];
    const infProgram = parseIntcodeProgram(rom.join(','));
    expect(isItemSafe(infProgram, [], 'infinite loop', 'north')).toBe(false);

    // Mini ROM where 'take bad' finishes without Command? (e.g. prints line and waits/halts or misses prompt)
    const noPrompt = out('You pick up the strange orb.\n');
    const noPromptBoot = out('== Pod ==\n\nDoors here lead:\n- south\n\nItems here:\n- orb\n\nCommand?\n');
    const rom2 = [...noPromptBoot];
    // Wait for input loop at end: read until \n then print noPrompt then read without Command?
    const r2Loop = rom2.length;
    rom2.push(3, 500, 1008, 500, 10, 501, 1006, 501, r2Loop, ...noPrompt, 3, 500, 99);
    const noPromptProgram = parseIntcodeProgram(rom2.join(','));
    expect(isItemSafe(noPromptProgram, [], 'orb', 'south')).toBe(false);
  });

  it('treats an item that immediately unlocks with password on probe move as safe, and rejects move-halt without password', () => {
    const out = (text: string): number[] =>
      Array.from(text, (ch) => [104, ch.charCodeAt(0)]).flat();
    const boot = out('== Gate ==\n\nDoors here lead:\n- east\n\nItems here:\n- key\n\nCommand?\n');
    const takeAck = out('You take the key.\n\nCommand?\n');
    const winMsg = out('typing 999 on the keypad\n');
    const rAddr = 900;
    const rom = [...boot];
    const read1 = rom.length;
    rom.push(3, rAddr, 1008, rAddr, 10, rAddr + 1, 1006, rAddr + 1, read1, ...takeAck);
    const read2 = rom.length;
    rom.push(3, rAddr, 1008, rAddr, 10, rAddr + 1, 1006, rAddr + 1, read2, ...winMsg, 99);
    const winProgram = parseIntcodeProgram(rom.join(','));
    expect(isItemSafe(winProgram, [], 'key', 'east')).toBe(true);

    const loseMsg = out('Darkness swallows you.\n');
    const loseRom = [...boot];
    const r1 = loseRom.length;
    loseRom.push(3, rAddr, 1008, rAddr, 10, rAddr + 1, 1006, rAddr + 1, r1, ...takeAck);
    const r2 = loseRom.length;
    loseRom.push(3, rAddr, 1008, rAddr, 10, rAddr + 1, 1006, rAddr + 1, r2, ...loseMsg, 99);
    expect(isItemSafe(parseIntcodeProgram(loseRom.join(',')), [], 'key', 'east')).toBe(false);
  });
});
