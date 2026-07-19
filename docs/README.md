# Training Notes — Playwright Automation Architecture

A guided curriculum for the framework in this repo. Each note explains **the
concept, the trap, and the code in this project that demonstrates it**. Read in
order; every note points at real files you can run.

| # | Note | What you'll learn |
|---|------|-------------------|
| 1 | [Architecture & fixtures](01-architecture.md) | How the layers fit together; POM; the fixture pattern that replaces `before/after` soup |
| 2 | [HTML interactions](02-html-interactions.md) | Every click variant, hover, keyboard, drag & drop, file upload, dialogs, iframes, table validation |
| 3 | [Network mocking](03-mocking.md) | Stub, modify, abort, delay, spy — controlling the network at the browser layer |
| 4 | [Windows, tabs & cross-origin](04-cross-origin-and-tabs.md) | New-tab capture and why cross-origin is a non-event in Playwright |
| 5 | [Test-data management](05-data-management.md) | Generated vs curated data; data-driven tests; mock payloads that double as assertions |
| 6 | [Reporting](06-reporting.md) | `test.step`, HTML/JUnit/Allure, traces, and what to attach |
| 7 | [Best practices & anti-patterns](07-best-practices.md) | Waiting, locator strategy, flakiness, retries, isolation |
| 8 | [MCP — Model Context Protocol](08-mcp.md) | What MCP is; using the Playwright MCP server to author/drive tests |
| 9 | [Testing an MCP server](09-testing-an-mcp-server.md) | Treating an MCP server as a system-under-test (client, tools, resources, contract) |

## The mental model to carry through all of it

```
                 TEST  (asserts business outcomes)
                   │  uses
                 FIXTURES  (inject ready-made page objects / clients)
                   │  build
   PAGE OBJECTS / API CLIENTS / REPOSITORIES  (speak the app's language)
                   │  built from
     REUSABLE ACTIONS  (click, dragTo, readTable, stubJson, ...)
                   │  wrap
            PLAYWRIGHT PRIMITIVES  (Locator, APIRequestContext, Route)
```

The golden rule that recurs everywhere: **actions and locators live low; the
assertions live in the test.** That single boundary is what keeps a large suite
maintainable.

## Two systems under test, on purpose

- `the-internet.herokuapp.com` — a stable, ad-free playground with the widest
  spread of raw HTML interactions.
- `demoqa.com` — a **different origin**, React-based, with a real Bookstore REST
  API. We use it for click widgets, for the mocking demonstrations, and (paired
  with the-internet) for cross-origin flows.

Using two different origins is deliberate: it lets us show cross-origin
navigation and tab handling the way a real multi-domain app (app + auth + docs)
behaves.
