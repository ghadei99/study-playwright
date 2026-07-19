import { test, expect } from '../../../src/fixtures/interaction-fixtures';
import { isSortedAscending } from '../../../src/actions';

/**
 * TABLE VALIDATION — read the whole table into objects, then assert like data.
 * No brittle nth-child cell selectors anywhere in the test.
 */
test.describe('Data tables', () => {
  test('table is read into keyed row objects @interactions', async ({ tablesPage }) => {
    await tablesPage.open();

    const rows = await tablesPage.rows();
    expect(rows.length).toBe(4);

    // Find a specific person and assert one of their cells by column NAME.
    const smith = rows.find((r) => r['Last Name'] === 'Smith');
    expect(smith).toBeDefined();
    expect(smith?.['Email']).toBe('jsmith@gmail.com');
  });

  test('clicking the Last Name header sorts the column ascending @interactions', async ({ tablesPage }) => {
    await tablesPage.open();
    await tablesPage.sortByColumn('Last Name');

    const lastNames = await tablesPage.column('Last Name');
    expect(isSortedAscending(lastNames)).toBe(true);
  });
});
