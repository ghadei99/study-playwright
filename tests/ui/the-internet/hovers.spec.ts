import { test, expect } from '../../../src/fixtures/interaction-fixtures';

/** HOVER — a caption is hidden until the avatar is hovered. */
test.describe('Hovers', () => {
  test('hovering an avatar reveals its caption @interactions', async ({ hoversPage }) => {
    await hoversPage.open();

    const caption = await hoversPage.hoverFigure(0);
    await expect(caption).toBeVisible();
    await expect(caption).toContainText('name: user1');
  });
});
