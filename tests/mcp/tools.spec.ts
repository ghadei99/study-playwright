import { test, expect, McpClient } from '../../src/fixtures/mcp-fixtures';

/**
 * ============================================================================
 * TESTING AN MCP SERVER'S TOOLS — treat the server as the SUT.
 * ============================================================================
 * The `mcp` fixture has already spawned the server and completed the MCP
 * initialize handshake before each test.
 *
 * What matters when testing an MCP server (the architect's checklist):
 *   1. DISCOVERY  — does tools/list expose the right tools + input schemas?
 *   2. BEHAVIOUR  — does each tool return the correct result for valid input?
 *   3. CONTRACT   — are inputs validated and errors surfaced correctly?
 */
test.describe('MCP server — tools', () => {
  test('DISCOVERY: advertises the expected tools and input schema @mcp', async ({ mcp }) => {
    const { tools } = await mcp.listTools();
    const names = tools.map((t) => t.name).sort();

    expect(names).toEqual(['add', 'echo', 'get_book']);

    // Contract on the schema, not just the name: `add` must take numbers a & b.
    const add = tools.find((t) => t.name === 'add');
    expect(add?.inputSchema.properties).toHaveProperty('a');
    expect(add?.inputSchema.properties).toHaveProperty('b');
  });

  test('BEHAVIOUR: add returns the sum @mcp', async ({ mcp }) => {
    const result = await mcp.callTool('add', { a: 2, b: 40 });
    expect(McpClient.text(result)).toBe('42');
    expect(result.isError).toBeFalsy();
  });

  test('BEHAVIOUR: echo round-trips the message @mcp', async ({ mcp }) => {
    const result = await mcp.callTool('echo', { message: 'architect' });
    expect(McpClient.text(result)).toBe('architect');
  });

  test('BEHAVIOUR: get_book returns a known catalog entry @mcp', async ({ mcp }) => {
    const result = await mcp.callTool('get_book', { isbn: '9781000000001' });
    const book = JSON.parse(McpClient.text(result));
    expect(book.title).toBe('Architecting Test Frameworks');
  });

  test('CONTRACT: get_book flags an unknown ISBN via isError @mcp', async ({ mcp }) => {
    const result = await mcp.callTool('get_book', { isbn: 'does-not-exist' });
    expect(result.isError).toBe(true);
    expect(McpClient.text(result)).toContain('No book with ISBN');
  });

  test('CONTRACT: invalid arguments fail input-schema validation @mcp', async ({ mcp }) => {
    // `add` expects numbers; passing a string violates the Zod input schema.
    // Teaching point: the SDK does NOT throw — it validates and returns a
    // structured error RESULT (isError: true) describing the schema violation.
    // So we assert on the result, not on a rejection.
    const result = await mcp.callTool('add', { a: 'not-a-number', b: 1 });
    expect(result.isError).toBe(true);
    expect(McpClient.text(result).toLowerCase()).toContain('number');
  });
});
