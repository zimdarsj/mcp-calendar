/**
 * `find_event` tool — MCP-007.
 *
 * Search summary/description across the next 90 days for a substring,
 * return all matches with times. The "when's the dentist appointment again?"
 * tool.
 *
 * IMPLEMENTATION NOTES:
 * - getEvents(source, now, now+90d), filter case-insensitive on summary OR
 *   description containing the query.
 * - Cap at 20 results, sorted by start time ascending.
 * - If no matches, return a clear "no events match" message — Claude tends to
 *   try a different query when it sees empty results.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { CalendarSource } from "../adapters/ics-source.js";

interface Deps {
  source: CalendarSource | undefined;
}

export function registerFindEvent(server: McpServer, deps: Deps) {
  server.registerTool(
    "find_event",
    {
      description:
        "Search the next 90 days of calendar events for a substring match in " +
        "the summary or description. Returns all matches with times.",
      inputSchema: {
        query: z.string().min(1).describe("Substring to search for."),
      },
    },
    async ({ query }) => {
      if (!deps.source) {
        throw new Error(
          "Calendar source is not configured. Set CALENDAR_ICS_URL or " +
            "CALENDAR_ICS_FILE in your MCP server config.",
        );
      }

      // TODO MCP-007: implement
      void query;

      return {
        content: [
          {
            type: "text",
            text: "find_event is not yet implemented. See MCP-007 in TASKS.md.",
          },
        ],
      };
    },
  );
}
