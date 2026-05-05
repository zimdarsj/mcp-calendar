/**
 * Recurrence expansion tests — TODO MCP-006.
 *
 * These are skipped until the `expand()` function in adapters/ics-source.ts
 * is implemented. When you start MCP-006:
 *   1. Change `it.skip` to `it`
 *   2. Run `npm run test:watch`
 *   3. Implement until they pass
 */

import { describe, it, expect } from "vitest";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getEvents } from "../src/calendar/adapters/ics-source.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURE = path.join(__dirname, "fixtures", "sample.ics");

describe("ics-source — recurrence expansion (MCP-006)", () => {
  it.skip("expands a weekly recurring event into 4 occurrences over 4 weeks", async () => {
    const start = new Date("2026-05-04T00:00:00-05:00");
    const end = new Date("2026-06-01T00:00:00-05:00");

    const events = await getEvents({ kind: "file", path: FIXTURE }, start, end);
    const standups = events.filter((e) => e.summary === "Team Standup");

    expect(standups.length).toBe(4);
    expect(standups.every((s) => s.isRecurrence)).toBe(true);
  });

  it.skip("respects COUNT=8 limit (no occurrences after week 8)", async () => {
    const start = new Date("2026-07-01T00:00:00-05:00");
    const end = new Date("2026-08-01T00:00:00-05:00");

    const events = await getEvents({ kind: "file", path: FIXTURE }, start, end);
    const standups = events.filter((e) => e.summary === "Team Standup");

    expect(standups.length).toBe(0);
  });
});
