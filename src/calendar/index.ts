#!/usr/bin/env node
/**
 * mcp-calendar: a small MCP server exposing an ICS calendar feed (Google
 * Calendar's "secret iCal URL", a CalDAV export, or any local .ics file).
 *
 * Run from compiled output:
 *   CALENDAR_ICS_URL="https://..." node dist/calendar/index.js
 *   CALENDAR_ICS_FILE="/path/to/cal.ics" node dist/calendar/index.js
 *
 * Run in dev:
 *   CALENDAR_ICS_URL="..." npx tsx src/calendar/index.ts
 *
 * IMPORTANT: stdio transport uses stdout for JSON-RPC. Never console.log() —
 * it will corrupt the protocol. Use console.error() (stderr) for any logging.
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { registerPing } from "./tools/ping.js";
import { registerListEvents } from "./tools/list-events.js";
import { registerNextEvent } from "./tools/next-event.js";
import type { CalendarSource } from "./adapters/ics-source.js";
// import { registerFindEvent } from "./tools/find-event.js";

const url = process.env.CALENDAR_ICS_URL;
const file = process.env.CALENDAR_ICS_FILE;

let source: CalendarSource | undefined;
if (url) {
  source = { kind: "url", url };
} else if (file) {
  source = { kind: "file", path: file };
} else {
  console.error(
    "[mcp-calendar] WARNING: neither CALENDAR_ICS_URL nor CALENDAR_ICS_FILE is set. " +
      "Only the 'ping' tool will work. Set one of them to your calendar source.",
  );
}

const server = new McpServer({
  name: "mcp-calendar",
  version: "0.1.0",
});

// Register tools. Each one is a separate file in src/calendar/tools/.
registerPing(server);
registerListEvents(server, { source });
registerNextEvent(server, { source });
// registerFindEvent(server, { source });

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("[mcp-calendar] connected on stdio");
}

main().catch((err) => {
  console.error("[mcp-calendar] fatal:", err);
  process.exit(1);
});
