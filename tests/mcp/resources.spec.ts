import { test, expect } from '../../src/fixtures/mcp-fixtures';

/**
 * TESTING MCP RESOURCES — the read-only data an MCP server exposes (files,
 * records, catalogs). Resources are addressed by URI and returned as content
 * blocks, so testing them is: list -> read -> assert the payload.
 */
test.describe('MCP server — resources', () => {
  test('DISCOVERY: exposes the catalog resource @mcp', async ({ mcp }) => {
    const { resources } = await mcp.listResources();
    const uris = resources.map((r) => r.uri);
    expect(uris).toContain('bookstore://catalog');
  });

  test('READ: catalog resource returns valid JSON with our books @mcp', async ({ mcp }) => {
    const result = await mcp.readResource('bookstore://catalog');

    const first = result.contents[0];
    expect(first?.mimeType).toBe('application/json');

    // Resource contents are a text|blob union — narrow to the text variant.
    const text = first && 'text' in first ? first.text : '';
    const payload = JSON.parse(String(text));
    expect(payload.books).toHaveLength(2);
    expect(payload.books.map((b: { title: string }) => b.title)).toContain('Playwright In Practice');
  });
});
