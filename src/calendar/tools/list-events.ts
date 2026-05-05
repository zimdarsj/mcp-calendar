import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getEvents, type NormalizedEvent } from "../adapters/ics-source.js";
import type { CalendarSource } from "../adapters/ics-source.js";

interface Deps {
  source: CalendarSource | undefined;
}

export function registerListEvents(server: McpServer, deps: Deps) {
  server.registerTool(
    "list_events",
    {
      description:
        "List calendar events in a date range. Use ISO 8601 dates " +
        "(e.g. '2026-05-05' or '2026-05-05T00:00:00-05:00'). " +
        "Optionally filter by a free-text query that matches event summaries " +
        "and descriptions.",
      inputSchema: {
        start: z.string().describe("ISO start date/time (inclusive)."),
        end: z.string().describe("ISO end date/time (exclusive)."),
        query: z
          .string()
          .optional()
          .describe("Optional substring filter (case-insensitive)."),
      },
    },
    async ({ start, end, query }) => {
      if (!deps.source) {
        throw new Error(
          "Calendar source is not configured. Set CALENDAR_ICS_URL or " +
            "CALENDAR_ICS_FILE in your MCP server config.",
        );
      }

      const startDate = new Date(start);
      const endDate = new Date(end);

      if (isNaN(startDate.getTime())) throw new Error(`Invalid start date: ${start}`);
      if (isNaN(endDate.getTime())) throw new Error(`Invalid end date: ${end}`);

      let events = await getEvents(deps.source, startDate, endDate);

      if (query) {
        const q = query.toLowerCase();
        events = events.filter(
          (e) =>
            e.summary.toLowerCase().includes(q) ||
            e.description?.toLowerCase().includes(q),
        );
      }

      if (events.length === 0) {
        const msg = query
          ? `No events matching "${query}" in this range.`
          : "No events in this range.";
        return { content: [{ type: "text", text: msg }] };
      }

      const tz =
        process.env.TZ ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
      const lines = events.slice(0, 50).map((e) => formatEvent(e, tz));

      return { content: [{ type: "text", text: lines.join("\n") }] };
    },
  );
}

function formatEvent(e: NormalizedEvent, tz: string): string {
  const dateFmt = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const timeFmt = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZoneName: "short",
  });

  const dateStr = dateFmt.format(e.start);
  const timeStr = e.allDay
    ? "All day"
    : `${timeFmt.format(e.start)} – ${new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit", hour12: true }).format(e.end)}`;

  const parts = [dateStr, timeStr, e.summary];
  if (e.location) parts.push(e.location);

  return parts.join(" · ");
}
