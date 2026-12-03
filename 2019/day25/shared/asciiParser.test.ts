import { describe, expect, it } from 'vitest';
import { decodeAscii, parseRoomScreen } from './asciiParser';

describe('asciiParser', () => {
  it('decodes ASCII codepoints into text', () => {
    expect(decodeAscii([72n, 105n, 33n, 10n])).toBe('Hi!\n');
    expect(decodeAscii([])).toBe('');
  });

  it('parses room header, cardinal doors, items, and command prompt', () => {
    const text = [
      '== Hull Breach ==',
      'You got in.',
      '',
      'Doors here lead:',
      '- north',
      '- invalid-dir',
      '- east',
      '',
      'Items here:',
      '- pebble',
      '- giant electromagnet',
      '',
      'Command?',
      '',
    ].join('\n');

    const parsed = parseRoomScreen(text);
    expect(parsed.roomName).toBe('Hull Breach');
    expect(parsed.doors).toEqual(['north', 'east']);
    expect(parsed.items).toEqual(['pebble', 'giant electromagnet']);
    expect(parsed.alert).toBeNull();
    expect(parsed.password).toBeNull();
    expect(parsed.waitingForCommand).toBe(true);
    expect(parsed.rawText).toBe(text);
  });

  it('uses the last room header when ejected back to Security Checkpoint', () => {
    const tooHeavyText = [
      '== Pressure-Sensitive Floor ==',
      'Analyzing...',
      '',
      'Doors here lead:',
      '- west',
      '',
      'Alert! Droids on this ship are lighter than the detected value!',
      '',
      '== Security Checkpoint ==',
      '',
      'Doors here lead:',
      '- west',
      '- east',
      '',
      'Command?',
    ].join('\n');

    const heavy = parseRoomScreen(tooHeavyText);
    expect(heavy.roomName).toBe('Security Checkpoint');
    expect(heavy.doors).toEqual(['west', 'east']);
    expect(heavy.items).toEqual([]);
    expect(heavy.alert).toBe('too-heavy');
    expect(heavy.waitingForCommand).toBe(true);

    const tooLight = parseRoomScreen(tooHeavyText.replace('lighter', 'heavier'));
    expect(tooLight.alert).toBe('too-light');
  });

  it('extracts airlock keypad password and handles headerless screens', () => {
    const winText =
      '== Pressure-Sensitive Floor ==\n"Oh, hello! You should be able to get in by typing 84210 on the keypad at the main airlock."\n';
    const win = parseRoomScreen(winText);
    expect(win.roomName).toBe('Pressure-Sensitive Floor');
    expect(win.password).toBe('84210');
    expect(win.waitingForCommand).toBe(false);

    const ack = parseRoomScreen('You take the pebble.\n\nCommand?\n');
    expect(ack.roomName).toBe('');
    expect(ack.doors).toEqual([]);
    expect(ack.items).toEqual([]);
    expect(ack.waitingForCommand).toBe(true);
  });
});
