import { test, expect } from '../../../src/fixtures/interaction-fixtures';

/** RIGHT-CLICK -> triggers a native JS alert. Combines context-click + dialog. */
test.describe('Context menu (right click)', () => {
  test('right-clicking the hotspot fires the expected alert @interactions', async ({ contextMenuPage }) => {
    await contextMenuPage.open();

    const message = await contextMenuPage.rightClickHotspot();
    expect(message).toBe('You selected a context menu');
  });
});
