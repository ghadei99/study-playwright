# 9. Testing an MCP Server (as a System-Under-Test)

When your product **is** an MCP server (or you own one your agents rely on), it
needs tests exactly like an API does. This layer treats an MCP server as the
SUT: our tests spawn it, connect as a **client**, and assert its behaviour.

Think of it as the **API-testing layer, but for MCP**: same shape as
`src/api/` + `tests/api/`, different transport.

## The pieces

| File | Role |
|------|------|
| `src/mcp/demo-server.mjs` | The SUT — a real stdio MCP server (tools + a resource) |
| `src/mcp/mcp-client.ts` | Typed client wrapper over `@modelcontextprotocol/sdk` |
| `src/fixtures/mcp-fixtures.ts` | Injects a connected `mcp` client, tears it down |
| `tests/mcp/tools.spec.ts` | Tests the server's tools |
| `tests/mcp/resources.spec.ts` | Tests the server's resource |

Run it: `npm run test:mcp` (project `mcp`, no browser — fast, fully local).

## The SUT: `demo-server.mjs`

A minimal but real MCP server built with the official SDK's high-level
`McpServer`. It exposes:

- `add(a, b)` — typed numeric inputs (Zod schema)
- `echo(message)` — string round-trip
- `get_book(isbn)` — domain lookup with a deliberate **error path**
- resource `bookstore://catalog` — the catalog as JSON

It's plain ESM JavaScript so `node` can launch it directly (a SUT should be its
own process), and it reuses `test-data/books.mock.json` so its data matches the
rest of the framework.

> **The stdio landmine:** on a stdio MCP server, **STDOUT is the protocol
> channel**. A single stray `console.log` to stdout corrupts the JSON-RPC stream
> and breaks the connection. Log to **stderr** only. This is the #1 bug when
> writing MCP servers — worth internalising.

## The client wrapper: `mcp-client.ts`

The MCP analogue of `ApiClient`. It uses the SDK's `Client` +
`StdioClientTransport` to **spawn the server** and speak JSON-RPC, exposing
`listTools`, `callTool`, `listResources`, `readResource`, plus a `text()`
helper that extracts text from a tool result's content blocks.

Transport is the only thing that would change for a remote server — swap
`StdioClientTransport` for the Streamable HTTP transport and every test stays
the same. That decoupling is the reason to have a wrapper at all.

## What to actually assert (the checklist)

An MCP server's contract has three layers; test all three.

### 1. Discovery — `tools/list`, `resources/list`
Does the server advertise the right capabilities **and schemas**? Assert names
*and* input-schema properties, so a renamed/removed field fails the test:
```ts
const { tools } = await mcp.listTools();
expect(tools.map(t => t.name).sort()).toEqual(['add', 'echo', 'get_book']);
expect(tools.find(t => t.name === 'add')?.inputSchema.properties).toHaveProperty('a');
```

### 2. Behaviour — `tools/call`, `resources/read`
Does each tool do the right thing for valid input?
```ts
const result = await mcp.callTool('add', { a: 2, b: 40 });
expect(McpClient.text(result)).toBe('42');
```

### 3. Contract / errors
This is where MCP has its own conventions, and where teams get surprised:

- **Tool-level failure** (a book isn't found) → the server returns a normal
  result with **`isError: true`**, not a thrown exception:
  ```ts
  const r = await mcp.callTool('get_book', { isbn: 'nope' });
  expect(r.isError).toBe(true);
  ```
- **Invalid input** (wrong type) → the SDK validates against the input schema
  and **also returns `isError: true`** with a validation message. It does **not**
  reject the promise:
  ```ts
  const r = await mcp.callTool('add', { a: 'not-a-number', b: 1 });
  expect(r.isError).toBe(true);
  ```

  > We initially asserted `.rejects.toThrow()` here and it failed — the test
  > *taught us* the real contract. That's the value of testing the protocol
  > boundary rather than assuming it.

## Why not just unit-test the tool functions?

Unit tests miss the parts that actually break in the field: the **JSON-RPC
serialization**, **schema validation**, **capability advertisement**, and the
**stdio framing**. Driving the server through a real client over a real
transport is the MCP equivalent of testing your API over HTTP instead of calling
the controller function directly — it exercises the contract a consumer sees.

## Extending this layer

- **More tools/resources**: add them in `demo-server.mjs`, then a spec in
  `tests/mcp/`.
- **A different server as SUT**: point `McpClient`'s constructor at another
  command/args (e.g. `npx @playwright/mcp` itself) and assert *its* tools.
- **Remote server**: swap the transport in `mcp-client.ts` to Streamable HTTP;
  the tests don't change.
- **Prompts**: MCP servers can expose prompts too — add `listPrompts`/`getPrompt`
  wrappers the same way.
