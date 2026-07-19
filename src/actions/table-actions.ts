import { Locator, test } from '@playwright/test';

/**
 * ============================================================================
 * TABLE ACTIONS — turning an HTML <table> into data you can assert on.
 * ============================================================================
 *
 * The recurring mistake is asserting against brittle nth-child cell selectors.
 * The robust pattern is:
 *   1. Read the <thead> once to learn the column order.
 *   2. Read every <tbody> row into a keyed object { columnName: cellText }.
 *   3. Assert against that array of objects like you would any data.
 *
 * This survives column re-ordering and makes tests read like the requirement
 * ("the row for Smith shows Due = 50.00"), not like DOM archaeology.
 */

export type TableRow = Record<string, string>;

/**
 * Read a semantic table (thead/tbody) into an array of row objects.
 * @param table  Locator pointing at the <table> element.
 */
export async function readTable(table: Locator, label = 'table'): Promise<TableRow[]> {
  return test.step(`Read ${label} into objects`, async () => {
    const headers = await table.locator('thead th').allInnerTexts();
    const cleanHeaders = headers.map((h) => h.trim());

    const rows = table.locator('tbody tr');
    const rowCount = await rows.count();
    const result: TableRow[] = [];

    for (let r = 0; r < rowCount; r++) {
      const cells = await rows.nth(r).locator('td').allInnerTexts();
      const rowObject: TableRow = {};
      cells.forEach((cell, i) => {
        const key = cleanHeaders[i] ?? `col_${i}`;
        rowObject[key] = cell.trim();
      });
      result.push(rowObject);
    }
    return result;
  });
}

/** Return the single row where `column` equals `value` (or undefined). */
export async function findRow(
  table: Locator,
  column: string,
  value: string,
): Promise<TableRow | undefined> {
  const rows = await readTable(table);
  return rows.find((row) => row[column] === value);
}

/** Extract one column's values in display order — handy for sort assertions. */
export async function columnValues(table: Locator, column: string): Promise<string[]> {
  const rows = await readTable(table);
  return rows.map((row) => row[column] ?? '');
}

/** True if a string array is in ascending order (case-insensitive). */
export function isSortedAscending(values: string[]): boolean {
  const sorted = [...values].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
  return JSON.stringify(values) === JSON.stringify(sorted);
}

/** True if a numeric column (strings like "50.00") is ascending. */
export function isNumericSortedAscending(values: string[]): boolean {
  const nums = values.map((v) => Number(v.replace(/[^0-9.-]/g, '')));
  const sorted = [...nums].sort((a, b) => a - b);
  return JSON.stringify(nums) === JSON.stringify(sorted);
}
