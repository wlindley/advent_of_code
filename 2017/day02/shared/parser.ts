function parseIntegerToken(token: string, rowIndex: number): number {
  if (!/^-?\d+$/.test(token)) {
    throw new Error(`Invalid integer token "${token}" on row ${rowIndex + 1}`);
  }
  const value = Number(token) + 0;
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`Unsafe integer "${token}" on row ${rowIndex + 1}`);
  }
  return value;
}

/** Parses whitespace-delimited integer rows into an immutable spreadsheet matrix. */
export function parseSpreadsheet(raw: string): readonly (readonly number[])[] {
  const lines = raw.replace(/\r/g, '').split('\n');
  const rows: (readonly number[])[] = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.length === 0) continue;
    const rowIndex = rows.length;
    const values: number[] = [];
    for (const token of trimmed.split(/\s+/)) {
      values.push(parseIntegerToken(token, rowIndex));
    }
    rows.push(Object.freeze(values));
  }
  if (rows.length === 0) {
    throw new Error('Spreadsheet input must contain at least one row');
  }
  return Object.freeze(rows);
}
