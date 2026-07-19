import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base.page';
import { uploadFiles, click, getText } from '../../actions';

/** the-internet /upload — file input + submit, echoes the uploaded filename. */
export class UploadPage extends BasePage {
  readonly fileInput: Locator;
  readonly submit: Locator;
  readonly uploadedFiles: Locator;

  constructor(page: Page) {
    super(page);
    this.fileInput = page.locator('#file-upload');
    this.submit = page.locator('#file-submit');
    this.uploadedFiles = page.locator('#uploaded-files');
  }

  async open(): Promise<void> {
    await this.goto('/upload');
  }

  async upload(filePath: string): Promise<void> {
    await uploadFiles(this.fileInput, filePath, 'file-upload');
    await click(this.submit, 'Upload');
  }

  async uploadedName(): Promise<string> {
    return getText(this.uploadedFiles);
  }
}
