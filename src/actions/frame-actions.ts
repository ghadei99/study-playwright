import { FrameLocator, Locator, Page, test } from '@playwright/test';

/**
 * ============================================================================
 * IFRAME ACTIONS — working across document boundaries.
 * ============================================================================
 *
 * KEY MENTAL MODEL: a page locator can NEVER see inside an <iframe>. You must
 * first obtain a FrameLocator, then locate elements relative to it. Playwright
 * handles this cleanly (no driver.switchTo().frame() / switchTo().defaultContent()
 * bookkeeping like Selenium — the frame context is scoped to the locator).
 *
 * Two situations:
 *  - Single iframe (e.g. the-internet /iframe TinyMCE editor).
 *  - Nested frames (e.g. the-internet /nested_frames): chain frameLocator().
 */

/** Get a FrameLocator by the iframe's own selector on the top document. */
export function frame(page: Page, iframeSelector: string): FrameLocator {
  return page.frameLocator(iframeSelector);
}

/** Chain into nested frames: nestedFrame(page, '#frame-top', 'frame[name=frame-left]'). */
export function nestedFrame(page: Page, ...iframeSelectors: string[]): FrameLocator {
  let current = page.frameLocator(iframeSelectors[0] ?? '');
  for (let i = 1; i < iframeSelectors.length; i++) {
    current = current.frameLocator(iframeSelectors[i] ?? '');
  }
  return current;
}

/**
 * Convenience for the common "type into a rich-text editor inside an iframe".
 * @param editorBody  Locator (already scoped to the frame) of the editable body.
 */
export async function typeInFrame(editorBody: Locator, text: string, label = 'frame editor'): Promise<void> {
  await test.step(`Type into ${label}`, async () => {
    await editorBody.click();
    await editorBody.fill(text);
  });
}
