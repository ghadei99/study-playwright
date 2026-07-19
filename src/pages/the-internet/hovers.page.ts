import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base.page';
import { hover } from '../../actions';

/** the-internet /hovers — captions appear only on mouse hover. */
export class HoversPage extends BasePage {
  readonly figures: Locator;

  constructor(page: Page) {
    super(page);
    this.figures = page.locator('.figure');
  }

  async open(): Promise<void> {
    await this.goto('/hovers');
  }

  /** Hover the nth avatar and return the caption locator it reveals. */
  async hoverFigure(index: number): Promise<Locator> {
    const figure = this.figures.nth(index);
    await hover(figure, `figure ${index}`);
    return figure.locator('.figcaption');
  }
}
