import { test, expect } from '../../../src/fixtures/interaction-fixtures';

/** IFRAME — typing into a rich-text editor that lives inside an iframe. */
test.describe('Iframe (TinyMCE)', () => {
  test('text typed inside the iframe editor is persisted @interactions', async ({ iframePage }) => {
    await iframePage.open();

    await iframePage.setContent('Framework training content');
    expect(await iframePage.content()).toContain('Framework training content');
  });
});
