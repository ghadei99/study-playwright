/**
 * ============================================================================
 * DEMO MCP SERVER — the "system under test" for the MCP test layer.
 * ============================================================================
 *
 * This is a small, real Model Context Protocol server that speaks over STDIO,
 * exactly like the MCP servers Claude Desktop / Claude Code connect to. Our
 * tests spawn this process, connect as an MCP CLIENT, and assert its behaviour.
 *
 * It is written in plain ESM JavaScript (.mjs) on purpose so Node can run it
 * directly (`node demo-server.mjs`) with no TypeScript runtime — a test SUT
 * should be launchable as its own process.
 *
 * CRITICAL STDIO RULE: on a stdio MCP server, STDOUT is the protocol channel.
 * Never console.log to stdout — it corrupts the JSON-RPC stream. Log to STDERR
 * (console.error) only.
 *
 * It exposes:
 *   tools:      add, echo, get_book
 *   resources:  bookstore://catalog
 * and reuses test-data/books.mock.json as its catalog so the data matches the
 * rest of the framework.
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const catalog = JSON.parse(
  readFileSync(join(here, '../../test-data/books.mock.json'), 'utf8'),
).books;

const server = new McpServer({ name: 'demo-bookstore-mcp', version: '1.0.0' });

// --- Tool 1: pure computation, typed inputs ---
server.registerTool(
  'add',
  {
    title: 'Add two numbers',
    description: 'Returns the sum of a and b.',
    inputSchema: { a: z.number(), b: z.number() },
  },
  async ({ a, b }) => ({ content: [{ type: 'text', text: String(a + b) }] }),
);

// --- Tool 2: echo, to show string round-tripping ---
server.registerTool(
  'echo',
  {
    title: 'Echo',
    description: 'Echoes the provided message back.',
    inputSchema: { message: z.string() },
  },
  async ({ message }) => ({ content: [{ type: 'text', text: message }] }),
);

// --- Tool 3: domain lookup with a deliberate error path ---
server.registerTool(
  'get_book',
  {
    title: 'Get book by ISBN',
    description: 'Looks up a book in the catalog by its ISBN.',
    inputSchema: { isbn: z.string() },
  },
  async ({ isbn }) => {
    const book = catalog.find((b) => b.isbn === isbn);
    if (!book) {
      // MCP convention: signal a tool-level failure with isError, not a throw.
      return { content: [{ type: 'text', text: `No book with ISBN ${isbn}` }], isError: true };
    }
    return { content: [{ type: 'text', text: JSON.stringify(book) }] };
  },
);

// --- Resource: the whole catalog as JSON ---
server.registerResource(
  'catalog',
  'bookstore://catalog',
  { title: 'Book catalog', description: 'All books', mimeType: 'application/json' },
  async (uri) => ({
    contents: [
      { uri: uri.href, mimeType: 'application/json', text: JSON.stringify({ books: catalog }) },
    ],
  }),
);

const transport = new StdioServerTransport();
await server.connect(transport);
console.error('[demo-bookstore-mcp] connected over stdio'); // stderr — safe
