import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base.page';
import { frame, typeInFrame } from '../../actions';

/** the-internet /iframe — a TinyMCE rich-text editor inside an iframe. */
export class IframePage extends BasePage {
  readonly editorBody: Locator;

  constructor(page: Page) {
    super(page);
    // The editable body lives INSIDE the iframe #mce_0_ifr — reached via frameLocator.
    this.editorBody = frame(page, '#mce_0_ifr').locator('#tinymce');
  }

  async open(): Promise<void> {
    await this.goto('/iframe');
  }

  async setContent(text: string): Promise<void> {
    await typeInFrame(this.editorBody, text, 'TinyMCE editor');
  }

  async content(): Promise<string> {
    return (await this.editorBody.textContent())?.trim() ?? '';
  }
}
