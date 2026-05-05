import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { getEvents, type NormalizedEvent } from "../adapters/ics-source.js";
import type { CalendarSource } from "../adapters/ics-source.js";

interface Deps {
  source: CalendarSource | undefined;
}

export function registerNextEvent(server: McpServer, deps: Deps) {
  server.registerTool(
    "next_event",
    {
      description:
        "Returns the next upcoming event from your calendar — the answer to " +
        "'what do I have next?'. Looks ahead up to 14 days.",
      inputSchema: {},
    },
    async () => {
      if (!deps.source) {
        throw new Error(
          "Calendar source is not configured. Set CALENDAR_ICS_URL or " +
            "CALENDAR_ICS_FILE in your MCP server config.",
        );
      }

      const now = new Date();
      const end = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

      const events = await getEvents(deps.source, now, end);

      if (events.length === 0) {
        return {
          content: [{ type: "text", text: "No events in the next 14 days." }],
        };
      }

      events.sort((a, b) => a.start.getTime() - b.start.getTime());
      const next = events[0];

      const tz = process.env.TZ ?? Intl.DateTimeFormat().resolvedOptions().timeZone;

      return {
        content: [{ type: "text", text: formatNext(next, now, tz) }],
      };
    },
  );
}

function formatNext(event: NormalizedEvent, now: Date, tz: string): string {
  const diffMs = event.start.getTime() - now.getTime();
  const diffMins = Math.round(diffMs / 60_000);
  const diffHours = Math.round(diffMs / 3_600_000);
  const diffDays = Math.round(diffMs / 86_400_000);

  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  let when: string;
  if (diffMins < 60) {
    when = rtf.format(diffMins, "minutes");
  } else if (diffHours < 24) {
    when = rtf.format(diffHours, "hours");
  } else {
    when = rtf.format(diffDays, "days");
  }

  const parts: string[] = [];

  if (event.allDay) {
    parts.push(`${capitalize(when)} — ${event.summary} (all day)`);
  } else {
    const timeFmt = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZoneName: "short",
    });
    parts.push(`${capitalize(when)} at ${timeFmt.format(event.start)} — ${event.summary}`);
  }

  if (event.location) parts.push(`Location: ${event.location}`);

  return parts.join("\n");
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
