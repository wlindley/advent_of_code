import { describe, expect, it } from 'vitest';
import { parseWorkshopBlueprint } from './parser';

const EXAMPLE_WORKSHOP_INPUT = `Room "T":

92tt9
2929t
TTt2T
ttt29
99t9t

##.##
##..#
..#..
#...#
##.##


Room "t":

t9tt9
9t2tt
t9t9t
tt22t
9tt29

##.##
##..#
..#..
#..##
##.##


Room "9":

92229
ttt9t
t2ttt
t9t29
9tt9t

##.##
###.#
..#..
#.###
##.##


Room "2":

92299
222t2
222t2
9t222
29229

##.##
#..##
..#..
##..#
##.##
`;

describe('parseWorkshopBlueprint', () => {
  it('parses the official example rooms, sizes, and doorway positions', () => {
    const bp = parseWorkshopBlueprint(EXAMPLE_WORKSHOP_INPUT);
    expect(bp.roomOrder).toEqual(['T', 't', '9', '2']);
    expect(bp.recursiveSize).toBe(5);
    expect(bp.mundaneSize).toBe(5);
    expect(bp.doorCol).toBe(2);
    expect(bp.doorRow).toBe(2);
    expect(Object.isFrozen(bp)).toBe(true);
    expect(Object.isFrozen(bp.rooms)).toBe(true);
    expect(bp.rooms.T!.recursiveGrid[2]).toBe('TTt2T');
  });

  it('supports CRLF newlines and double-newline separators', () => {
    const crlf = EXAMPLE_WORKSHOP_INPUT.replace(/\n\n\n/g, '\n\n').replace(/\n/g, '\r\n');
    const bp = parseWorkshopBlueprint(crlf);
    expect(bp.roomOrder).toHaveLength(4);
  });

  it('rejects empty input and non-triplet paragraph counts', () => {
    expect(() => parseWorkshopBlueprint('   \n ')).toThrow(/empty/i);
    expect(() => parseWorkshopBlueprint('Room "T":\n\nT')).toThrow(/header, recursive, and mundane/i);
  });

  it('rejects malformed headers and duplicate room names', () => {
    expect(() => parseWorkshopBlueprint('BadHeader\n\nT\n\n#.#\n...\n#.#')).toThrow(/Invalid room header/);
    const dup = `Room "T":\n\nT\n\n#.#\n...\n#.#\n\nRoom "T":\n\nT\n\n#.#\n...\n#.#`;
    expect(() => parseWorkshopBlueprint(dup)).toThrow(/Duplicate room/);
  });

  it('rejects non-square grids and even recursive dimensions', () => {
    const nonSq = 'Room "T":\n\nTT\nT\n\n#.#\n...\n#.#';
    expect(() => parseWorkshopBlueprint(nonSq)).toThrow(/not square/);
    const evenRec = 'Room "T":\n\nTT\nTT\n\n#.#\n...\n#.#';
    expect(() => parseWorkshopBlueprint(evenRec)).toThrow(/odd/i);
  });

  it('rejects mundane grids too small, invalid chars, or bad openings', () => {
    const small = 'Room "T":\n\nT\n\n.#\n#.';
    expect(() => parseWorkshopBlueprint(small)).toThrow(/at least 3x3/);
    const badChar = 'Room "T":\n\nT\n\n#.#\n.x.\n#.#';
    expect(() => parseWorkshopBlueprint(badChar)).toThrow(/Invalid mundane cell/);
    const missingDoor = 'Room "T":\n\nT\n\n###\n...\n#.#';
    expect(() => parseWorkshopBlueprint(missingDoor)).toThrow(/Missing opening/);
    const multiDoor = 'Room "T":\n\nT\n\n#..\n...\n#.#';
    expect(() => parseWorkshopBlueprint(multiDoor)).toThrow(/Multiple openings/);
    const misalignedNS = 'Room "T":\n\nT\n\n#.##\n....\n#..#\n##.#';
    expect(() => parseWorkshopBlueprint(misalignedNS)).toThrow(/North and South doorways/);
    const misalignedWE = 'Room "T":\n\nT\n\n#.##\n..##\n#...\n#.##';
    expect(() => parseWorkshopBlueprint(misalignedWE)).toThrow(/West and East doorways/);
  });

  it('rejects inconsistent sizes or doorways across rooms and unknown refs', () => {
    const diffSize = 'Room "T":\n\nT\n\n#.#\n...\n#.#\n\nRoom "A":\n\nAAA\nAAA\nAAA\n\n#.#\n...\n#.#';
    expect(() => parseWorkshopBlueprint(diffSize)).toThrow(/Recursive size mismatch/);
    const diffMun = 'Room "T":\n\nT\n\n#.#\n...\n#.#\n\nRoom "A":\n\nA\n\n##.##\n#...#\n.....\n#...#\n##.##';
    expect(() => parseWorkshopBlueprint(diffMun)).toThrow(/Mundane size mismatch/);
    const diffDoor = 'Room "T":\n\nT\n\n##.##\n#...#\n.....\n#...#\n##.##\n\nRoom "A":\n\nA\n\n#.###\n#...#\n.....\n#...#\n#.###';
    expect(() => parseWorkshopBlueprint(diffDoor)).toThrow(/Doorway position mismatch/);
    const unknownRef = 'Room "T":\n\nZ\n\n#.#\n...\n#.#';
    expect(() => parseWorkshopBlueprint(unknownRef)).toThrow(/unknown room "Z"/);
  });
});
