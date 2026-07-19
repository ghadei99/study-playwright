import { test as base } from './test-fixtures';
import { DragAndDropPage } from '../pages/the-internet/drag-and-drop.page';
import { HoversPage } from '../pages/the-internet/hovers.page';
import { TablesPage } from '../pages/the-internet/tables.page';
import { JsAlertsPage } from '../pages/the-internet/js-alerts.page';
import { IframePage } from '../pages/the-internet/iframe.page';
import { WindowsPage } from '../pages/the-internet/windows.page';
import { DynamicLoadingPage } from '../pages/the-internet/dynamic-loading.page';
import { UploadPage } from '../pages/the-internet/upload.page';
import { ContextMenuPage } from '../pages/the-internet/context-menu.page';
import { FormControlsPage } from '../pages/the-internet/form-controls.page';
import { ButtonsPage } from '../pages/demoqa/buttons.page';
import { BooksPage } from '../pages/demoqa/books.page';
import { BookStoreApi } from '../api/bookstore.api';

/**
 * LAYERED FIXTURES — this file extends the *base* test (which already provides
 * SauceDemo/Booking/DB fixtures) with the interaction & mocking page objects.
 *
 * Architectural point for the trainee: fixtures compose. A big suite doesn't
 * cram every fixture into one file; you build focused fixture layers and each
 * test file imports the layer it needs. `base` here is our own extended test,
 * not Playwright's — so tests get EVERYTHING transitively.
 */
type InteractionFixtures = {
  dragAndDropPage: DragAndDropPage;
  hoversPage: HoversPage;
  tablesPage: TablesPage;
  jsAlertsPage: JsAlertsPage;
  iframePage: IframePage;
  windowsPage: WindowsPage;
  dynamicLoadingPage: DynamicLoadingPage;
  uploadPage: UploadPage;
  contextMenuPage: ContextMenuPage;
  formControlsPage: FormControlsPage;
  buttonsPage: ButtonsPage;
  booksPage: BooksPage;
  bookStoreApi: BookStoreApi;
};

export const test = base.extend<InteractionFixtures>({
  dragAndDropPage: async ({ page }, use) => use(new DragAndDropPage(page)),
  hoversPage: async ({ page }, use) => use(new HoversPage(page)),
  tablesPage: async ({ page }, use) => use(new TablesPage(page)),
  jsAlertsPage: async ({ page }, use) => use(new JsAlertsPage(page)),
  iframePage: async ({ page }, use) => use(new IframePage(page)),
  windowsPage: async ({ page }, use) => use(new WindowsPage(page)),
  dynamicLoadingPage: async ({ page }, use) => use(new DynamicLoadingPage(page)),
  uploadPage: async ({ page }, use) => use(new UploadPage(page)),
  contextMenuPage: async ({ page }, use) => use(new ContextMenuPage(page)),
  formControlsPage: async ({ page }, use) => use(new FormControlsPage(page)),
  buttonsPage: async ({ page }, use) => use(new ButtonsPage(page)),
  booksPage: async ({ page }, use) => use(new BooksPage(page)),
  bookStoreApi: async ({ request }, use) => use(new BookStoreApi(request)),
});

export { expect } from '@playwright/test';
