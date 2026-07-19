import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base.page';
import { click, readTable, columnValues, TableRow } from '../../actions';

/** the-internet /tables — sortable data table (#table1). */
export class TablesPage extends BasePage {
  readonly table1: Locator;

  constructor(page: Page) {
    super(page);
    this.table1 = page.locator('#table1');
  }

  async open(): Promise<void> {
    await this.goto('/tables');
  }

  async rows(): Promise<TableRow[]> {
    return readTable(this.table1, 'table1');
  }

  /** Click a column header to sort by it. Header text e.g. "Last Name". */
  async sortByColumn(headerText: string): Promise<void> {
    await click(this.table1.locator('thead th', { hasText: headerText }), `header "${headerText}"`);
  }

  async column(headerText: string): Promise<string[]> {
    return columnValues(this.table1, headerText);
  }
}
