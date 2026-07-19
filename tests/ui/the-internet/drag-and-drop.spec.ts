import { test, expect } from '../../../src/fixtures/interaction-fixtures';

/**
 * DRAG & DROP (HTML5). See src/actions/drag-drop-actions.ts for why dragTo()
 * fails here and why we synthesize the DnD events.
 */
test.describe('Drag and drop (HTML5)', () => {
  test('dragging Column A onto Column B swaps their headers @interactions', async ({ dragAndDropPage }) => {
    await dragAndDropPage.open();

    const before = await dragAndDropPage.headers();
    expect(before).toEqual({ a: 'A', b: 'B' });

    await dragAndDropPage.swapColumns();

    const after = await dragAndDropPage.headers();
    expect(after).toEqual({ a: 'B', b: 'A' });
  });
});
