# 8. MCP — Model Context Protocol

This note explains **what MCP is**, the **two ways it shows up in a test
practice**, and how to **use the Playwright MCP server** with this repo. The
next note ([09](09-testing-an-mcp-server.md)) covers testing an MCP server as a
system-under-test.

## What is MCP?

The **Model Context Protocol** is an open standard that lets an AI application
(a "host" like Claude Desktop, Claude Code, or Cursor) connect to external
tools and data through a uniform interface. An **MCP server** exposes:

- **tools** — actions the model can call (`browser_click`, `add`, `get_book`),
- **resources** — read-only data addressed by URI (`bookstore://catalog`),
- **prompts** — reusable prompt templates.

The **host** runs an MCP **client** that connects to servers, lists their
capabilities, and calls them. Transport is JSON-RPC over either **stdio** (the
host launches the server as a child process) or **Streamable HTTP** (a remote
server).

```
   Host app (Claude Code / Desktop / Cursor)
        │  runs an MCP client
        ▼
   MCP client ──JSON-RPC (stdio or HTTP)──► MCP server ──► tools / resources
```

## Two ways MCP matters for test automation

| Angle | What it means | In this repo |
|-------|---------------|--------------|
| **MCP as a TOOL** | Use an MCP server (e.g. Playwright MCP) so an AI agent can drive a browser and help you *author/repair* tests | this note |
| **MCP as a SUT** | Your app *is* an MCP server; you write tests that connect as a client and validate its tools/resources | [note 9](09-testing-an-mcp-server.md) |

Both are wired up here. `.mcp.json` at the repo root registers **two** servers
for Claude Code:

```json
{
  "mcpServers": {
    "playwright":      { "command": "npx",  "args": ["@playwright/mcp@latest"] },
    "demo-bookstore":  { "command": "node", "args": ["src/mcp/demo-server.mjs"] }
  }
}
```

## The Playwright MCP server (`@playwright/mcp`)

An official MCP server that exposes **browser automation as MCP tools**. An AI
host can then navigate, click, type, take snapshots, and read the page — using
the **accessibility tree** (structured, fast, deterministic) rather than pixels.

Why an architect cares: it turns the model into a pair-programmer that can
**explore your app and draft Playwright tests / page objects** grounded in the
real DOM, and **diagnose failures** by actually driving the flow.

### Run it

```bash
npm run mcp:playwright          # = npx @playwright/mcp@latest  (stdio)
npx @playwright/mcp@latest --headless --isolated --caps=vision,pdf
npx @playwright/mcp@latest --port 8931   # expose over HTTP instead of stdio
```

Useful flags (from `--help`): `--browser`, `--headless`, `--isolated` (fresh
in-memory profile), `--viewport-size`, `--output-dir`, `--save-trace`,
`--allowed-origins` / `--blocked-origins`, `--caps` (extra tool groups).

### Connect a host

**Claude Code** — already done via `.mcp.json` in this repo (project-scoped,
committed so the team shares it). Or add it yourself:
```bash
claude mcp add playwright -- npx @playwright/mcp@latest
```

**Claude Desktop** — edit `claude_desktop_config.json`
(*Settings → Developer → Edit Config*) and add:
```json
{ "mcpServers": { "playwright": { "command": "npx", "args": ["@playwright/mcp@latest"] } } }
```

**Cursor** — add the same block to `.cursor/mcp.json` (project) or the global
MCP settings.

### How to actually use it (the workflow)

1. Start the host with the Playwright MCP server connected.
2. Ask it to drive the app:
   *"Open https://the-internet.herokuapp.com/tables, snapshot the page, and
   list the stable selectors for the data table."*
3. Ask it to produce framework code from what it saw:
   *"Write a `TablesPage` page object for that table using our `src/actions`
   helpers and the POM conventions in `docs/01`."*
4. Review, drop into `src/pages/…`, run the test.

> **Guardrail (important):** treat AI-driven browsing as *assisted authoring*,
> not an oracle. The **committed test** is the source of truth — the model helps
> you write and debug it, but a human reviews every selector and assertion. Run
> the MCP server `--isolated` and scope `--allowed-origins` so an agent can't
> wander onto sensitive sites while it explores.

## The demo-bookstore server

`src/mcp/demo-server.mjs` is our own small MCP server. It exists so the MCP
**test** layer has something real to test, and so you can experiment: connect it
to a host and ask *"call get_book for ISBN 9781000000001"*. It's the subject of
[note 9](09-testing-an-mcp-server.md).
