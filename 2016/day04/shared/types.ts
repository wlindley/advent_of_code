export const DEFAULT_MAX_TRACE_STEPS = 48;

export type RoomPolicyMode = 'checksums' | 'decrypt';

export interface RoomRecord {
  readonly encryptedName: string;
  readonly sectorId: number;
  readonly checksum: string;
}

export interface LetterFrequency {
  readonly letter: string;
  readonly count: number;
}

export interface RoomAnalysis {
  readonly topLetters: readonly LetterFrequency[];
  readonly expectedChecksum: string;
  readonly isReal: boolean;
}

export interface RoomPolicy {
  readonly mode: RoomPolicyMode;
  evaluate(rooms: readonly RoomRecord[]): number;
  isMatch(decryptedName: string, isReal: boolean): boolean;
}

export interface RoomTraceFrame {
  readonly step: number;
  readonly totalRooms: number;
  readonly mode: RoomPolicyMode;
  readonly room: RoomRecord;
  readonly expectedChecksum: string;
  readonly topLetters: readonly LetterFrequency[];
  readonly isReal: boolean;
  readonly decryptedName: string;
  readonly isMatch: boolean;
  readonly realCountSoFar: number;
  readonly sectorSumSoFar: number;
}
