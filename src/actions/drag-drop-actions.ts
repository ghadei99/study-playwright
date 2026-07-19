import { Locator, Page, test } from '@playwright/test';

/**
 * ============================================================================
 * DRAG & DROP — one of the biggest real-world gotchas in browser automation.
 * ============================================================================
 *
 * There are TWO fundamentally different drag mechanisms on the web, and the
 * technique differs:
 *
 *  A) POINTER-based DnD (mousedown -> mousemove -> mouseup). Most modern JS
 *     libraries (SortableJS, react-dnd with mouse backend) use this.
 *     -> locator.dragTo() OR manual mouse steps both work.
 *
 *  B) NATIVE HTML5 DnD (draggable=true + dragstart/dragover/drop events).
 *     This is the classic trap: locator.dragTo() and even manual mouse moves
 *     often DON'T trigger the HTML5 event sequence, so the drop silently does
 *     nothing. the-internet /drag_and_drop is exactly this case.
 *     -> we synthesize the DataTransfer + dispatch the events ourselves.
 *
 * Knowing WHICH kind you're facing is the architect-level skill. If dragTo()
 * "does nothing", you're almost certainly looking at case (B).
 */

/** Case A: pointer-based drag. Playwright's built-in, simplest path. */
export async function dragTo(source: Locator, target: Locator, label = 'element'): Promise<void> {
  await test.step(`Drag ${label} onto target (pointer)`, async () => {
    await source.dragTo(target);
  });
}

/**
 * Case A (manual): explicit mouse steps. Useful for canvas, sliders, or when
 * you need intermediate hover states or a specific drop position.
 */
export async function dragWithMouse(
  page: Page,
  source: Locator,
  target: Locator,
  label = 'element',
): Promise<void> {
  await test.step(`Drag ${label} with manual mouse steps`, async () => {
    const from = await source.boundingBox();
    const to = await target.boundingBox();
    if (!from || !to) throw new Error('Cannot drag: source or target has no bounding box');

    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    // Two-step move helps libraries that debounce a single jump.
    await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 10 });
    await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 5 });
    await page.mouse.up();
  });
}

/**
 * Case B: NATIVE HTML5 drag & drop. Synthesizes a shared DataTransfer and
 * dispatches dragstart -> dragover -> drop -> dragend so HTML5 handlers fire.
 * This is what makes the-internet /drag_and_drop actually swap the columns.
 */
export async function html5DragAndDrop(
  page: Page,
  sourceSelector: string,
  targetSelector: string,
  label = 'element',
): Promise<void> {
  await test.step(`HTML5 drag ${label} (synthesized events)`, async () => {
    await page.evaluate(
      ({ sourceSel, targetSel }) => {
        const source = document.querySelector(sourceSel);
        const target = document.querySelector(targetSel);
        if (!source || !target) throw new Error('HTML5 DnD: element not found');

        const dataTransfer = new DataTransfer();
        const fire = (type: string, el: Element) => {
          const event = new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer });
          el.dispatchEvent(event);
        };

        fire('dragstart', source);
        fire('dragenter', target);
        fire('dragover', target);
        fire('drop', target);
        fire('dragend', source);
      },
      { sourceSel: sourceSelector, targetSel: targetSelector },
    );
  });
}
