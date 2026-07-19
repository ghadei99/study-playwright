/**
 * Barrel export for the reusable action library.
 *
 * Import from one place in tests/page objects:
 *   import { click, doubleClick, readTable, stubJson } from '@actions/index';
 *
 * Namespacing note: names are chosen to be unambiguous across modules so a flat
 * re-export is safe. If two modules ever collide, switch to namespaced imports.
 */
export * from './element-actions';
export * from './drag-drop-actions';
export * from './table-actions';
export * from './frame-actions';
export * from './dialog-actions';
export * from './window-actions';
export * from './network-actions';
