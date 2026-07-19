import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import type {
  CallToolResult,
  ListToolsResult,
  ListResourcesResult,
  ReadResourceResult,
} from '@modelcontextprotocol/sdk/types.js';
import * as path from 'node:path';

/**
 * ============================================================================
 * MCP CLIENT WRAPPER — drives an MCP server as a SYSTEM UNDER TEST.
 * ============================================================================
 *
 * This is the MCP equivalent of our HTTP `ApiClient` (src/api/api-client.ts):
 * a thin, typed wrapper that hides the transport plumbing so tests call
 * business-level methods (`callTool`, `readResource`) and assert results.
 *
 * TRANSPORT: we use STDIO — the client SPAWNS the server as a child process and
 * talks JSON-RPC over its stdin/stdout. This is how desktop MCP hosts launch
 * local servers. (For a remote server you'd swap in the Streamable HTTP
 * transport instead; the rest of this class is unchanged — that decoupling is
 * the whole point of a client wrapper.)
 *
 * The official @modelcontextprotocol/sdk gives us `Client` (protocol handshake,
 * capability negotiation, request/response correlation) for free — we never
 * hand-roll JSON-RPC.
 */
export class McpClient {
  private readonly client: Client;
  private transport?: StdioClientTransport;

  constructor(private readonly serverScript = path.resolve(__dirname, 'demo-server.mjs')) {
    this.client = new Client({ name: 'playwright-mcp-test-harness', version: '1.0.0' });
  }

  /** Spawn the server and perform the MCP initialize handshake. */
  async connect(): Promise<void> {
    this.transport = new StdioClientTransport({
      command: process.execPath, // the current Node binary
      args: [this.serverScript],
    });
    await this.client.connect(this.transport);
  }

  /** Discover the server's tools (name, description, JSON-Schema of inputs). */
  async listTools(): Promise<ListToolsResult> {
    return this.client.listTools();
  }

  /** Invoke a tool by name with typed arguments. */
  async callTool(name: string, args: Record<string, unknown> = {}): Promise<CallToolResult> {
    return (await this.client.callTool({ name, arguments: args })) as CallToolResult;
  }

  async listResources(): Promise<ListResourcesResult> {
    return this.client.listResources();
  }

  async readResource(uri: string): Promise<ReadResourceResult> {
    return this.client.readResource({ uri });
  }

  async close(): Promise<void> {
    await this.client.close();
  }

  /**
   * Helper: concatenate the text of all text-content blocks in a tool result.
   * Tool results are a list of typed content blocks (text/image/resource), so
   * a small extractor keeps assertions readable.
   */
  static text(result: CallToolResult): string {
    return (result.content ?? [])
      .filter((block): block is { type: 'text'; text: string } => block.type === 'text')
      .map((block) => block.text)
      .join('');
  }
}
