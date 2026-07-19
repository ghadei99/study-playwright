# 2. HTML Interactions — the complete tour

All the reusable verbs live in `src/actions/` and are wrapped in `test.step()`
so they show up as readable nodes in the report. Every technique below has a
runnable test in `tests/ui/`.

---

## 2.1 Clicking — there is more than one kind

| Kind | Helper | Playwright call | Demo |
|------|--------|-----------------|------|
| Single/left | `click` | `locator.click()` | everywhere |
| Double | `doubleClick` | `locator.dblclick()` | `tests/ui/demoqa/buttons.spec.ts` |
| Right / context | `rightClick` | `locator.click({ button: 'right' })` | `buttons.spec.ts`, `context-menu.spec.ts` |
| Force | `forceClick` | `locator.click({ force: true })` | (break-glass; see below) |
| At position | `clickAtPosition` | `locator.click({ position })` | canvases/sliders |

Defined in `src/actions/element-actions.ts`.

**Auto-actionability** — a plain `click()` already waits for the element to be
visible, enabled, stable, and hit-testable. You rarely need explicit waits
before a click.

**`forceClick` is a code smell.** It skips those checks. Use it only when an
element is genuinely functional but Playwright is over-cautious (a harmless
overlay). Reaching for it to "make the test pass" usually hides a real bug —
that's why it's named loudly.

**Dynamic ids** — DemoQA's third button has a regenerated id every load, so we
locate it by accessible name, never id:
```ts
page.getByRole('button', { name: 'Click Me', exact: true })
```
Anchoring on a regenerated id is one of the most common causes of flaky tests.

---

## 2.2 Hover

Captions/menus that appear only on mouseover need `locator.hover()`
(`hover` helper). See `src/pages/the-internet/hovers.page.ts` and
`tests/ui/the-internet/hovers.spec.ts`. After hovering, assert the revealed
element with a web-first `expect(caption).toBeVisible()`.

---

## 2.3 Keyboard

Two levels:
- **Element-scoped**: `locator.press('Enter')` — focuses then presses.
- **Page-scoped**: `page.keyboard.press('Control+A')` — for shortcuts not tied
  to one element (`pressGlobal` helper).

Real lessons from `tests/ui/the-internet/form-controls.spec.ts` (key presses):

1. **Enter can submit a form.** The `#target` input sits in a `<form>`; pressing
   Enter reloaded the page and wiped the result. We use a printable key instead.
   Always know whether your input is inside a form.
2. **Synthetic ≠ physical events.** The app maps `event.which` to a key name.
   Some keys (arrows) resolve to an empty name under synthetic key events — a
   reminder that automated key events aren't byte-for-byte identical to a human
   keypress.

Typing: prefer `fill(value)` (atomic, clears first). Use
`pressSequentially(value, { delay })` only when the app has per-keystroke logic
(autocomplete, input masks).

---

## 2.4 Drag & Drop — the biggest trap

There are **two** drag mechanisms and the technique differs. Diagnosing which
one you face is the senior skill. All helpers are in
`src/actions/drag-drop-actions.ts`.

### A) Pointer-based DnD (mousedown → move → mouseup)
Most modern libraries. Use `locator.dragTo(target)` (`dragTo` helper) or manual
mouse steps (`dragWithMouse`) when you need intermediate positions.

### B) Native HTML5 DnD (`draggable=true` + drag events)
`the-internet /drag_and_drop` is this. `dragTo()` and even manual mouse moves
often **do nothing**, because the HTML5 `dragstart/dragover/drop` sequence never
fires. The fix is to synthesize a shared `DataTransfer` and dispatch the events
ourselves (`html5DragAndDrop`), which is what actually swaps the columns in
`tests/ui/the-internet/drag-and-drop.spec.ts`.

> Rule of thumb: **if `dragTo()` silently does nothing, you're on HTML5 DnD.**

---

## 2.5 File upload

Never automate the OS file picker. Set files directly on the
`<input type="file">` with `setInputFiles` (`uploadFiles` helper):
```ts
await fileInput.setInputFiles('/abs/path/file.txt');
```
See `src/pages/the-internet/upload.page.ts` and
`tests/ui/the-internet/upload.spec.ts`. For multiple files pass an array; for
drag-drop upload zones, `setInputFiles` on the hidden input still works.

---

## 2.6 Native dialogs — alert / confirm / prompt

Helpers in `src/actions/dialog-actions.ts`.

**The #1 gotcha: arm the handler BEFORE the click.** Playwright auto-dismisses
dialogs, so if you click first and attach `page.on('dialog')` after, you've
already missed it. Our helpers take the triggering action as a callback and
register `page.once('dialog', ...)` inside the same step, so ordering is always
correct:
```ts
const message = await acceptDialog(page, () => alertButton.click());
```
- `acceptDialog` → OK
- `dismissDialog` → Cancel
- `answerPrompt(answer, ...)` → type into a prompt then accept

Demonstrated across `tests/ui/the-internet/js-alerts.spec.ts` (alert/confirm/
prompt) and `context-menu.spec.ts` (right-click → alert).

---

## 2.7 Iframes

Helpers in `src/actions/frame-actions.ts`.

**Mental model: a page locator can never see inside an `<iframe>`.** You first
get a `FrameLocator`, then locate relative to it:
```ts
const editor = page.frameLocator('#mce_0_ifr').locator('#tinymce');
```
Nested frames chain: `frameLocator(a).frameLocator(b)`. Unlike Selenium there's
no `switchTo().frame()` / `switchTo().defaultContent()` bookkeeping — the frame
context is scoped to the locator. See `src/pages/the-internet/iframe.page.ts`
and `tests/ui/the-internet/iframe.spec.ts` (typing into a TinyMCE editor).

---

## 2.8 Tables — validate data, not DOM

Helpers in `src/actions/table-actions.ts`. The anti-pattern is asserting against
`tr:nth-child(2) td:nth-child(3)`. The robust pattern:

1. Read `<thead>` once to learn column order.
2. Read each `<tbody>` row into a keyed object `{ "Last Name": "Smith", ... }`.
3. Assert against that array like any data.

```ts
const rows = await readTable(table);            // TableRow[]
const smith = rows.find(r => r['Last Name'] === 'Smith');
expect(smith?.['Email']).toBe('jsmith@gmail.com');
```

Sorting is verified by extracting a column and checking order with
`isSortedAscending` / `isNumericSortedAscending`. See
`tests/ui/the-internet/tables.spec.ts`. This survives column re-ordering and
reads like the requirement.

---

## 2.9 Checkboxes, radios & native selects

`src/pages/the-internet/form-controls.page.ts`:

- **`setChecked(locator, true)`** is idempotent — it won't toggle a box that's
  already in the desired state, unlike a blind `.click()`. Prefer it.
- **Native `<select>`**: `selectOption({ value })` / `{ label }` / `{ index }`.
  (Custom, div-based "dropdowns" are not `<select>` — you click to open then
  click an option, like any other element.)

Assert with `expect(cb).toBeChecked()` and `expect(cb).not.toBeChecked()`.

---

## 2.10 Waiting — do it the web-first way

The single most important habit. **Never `waitForTimeout(3000)`.** Use
web-first assertions that auto-retry until true or timeout:
```ts
await expect(finishText).toBeVisible();       // waits out the spinner
await expect(finishText).toHaveText('Hello World!');
```
`tests/ui/the-internet/dynamic-loading.spec.ts` deliberately contains **zero**
sleeps despite waiting for an async spinner. More in
[note 7](07-best-practices.md).
