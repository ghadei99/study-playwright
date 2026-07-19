import * as path from 'path';
import { test, expect } from '../../../src/fixtures/interaction-fixtures';

/** FILE UPLOAD — setInputFiles is the reliable way (no OS file dialog needed). */
test.describe('File upload', () => {
  test('uploads a local file and sees its name echoed back @interactions', async ({ uploadPage }) => {
    const filePath = path.resolve(__dirname, '../../../test-data/sample-upload.txt');
    await uploadPage.open();

    await uploadPage.upload(filePath);
    expect(await uploadPage.uploadedName()).toContain('sample-upload.txt');
  });
});
