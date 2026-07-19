import { test as base } from '@playwright/test';
import { McpClient } from '../mcp/mcp-client';

/**
 * Fixture layer for MCP tests. Same idea as our UI/API fixtures: inject a
 * connected `mcp` client, and tear it down (killing the child process) after
 * the test — even on failure. MCP tests need no browser, so we extend the raw
 * Playwright `test`, not the UI-heavy interaction layer.
 */
type McpFixtures = {
  mcp: McpClient;
};

export const test = base.extend<McpFixtures>({
  // eslint-disable-next-line no-empty-pattern -- fixture takes no dependencies
  mcp: async ({}, use) => {
    const client = new McpClient();
    await client.connect();
    await use(client);
    await client.close();
  },
});

export { expect } from '@playwright/test';
export { McpClient } from '../mcp/mcp-client';
