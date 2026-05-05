/**
 * Tests for the ICS adapter.
 *
 * Single-occurrence events should parse and normalize correctly. Recurring
 * events are deferred to MCP-006 — that test is in `recurrence.test.ts` and
 * should fail until expansion is implemented.
 */

import { describe, it, expect } from "vitest";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getEvents } from "../src/calendar/adapters/ics-source.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURE = path.join(__dirname, "fixtures", "sample.ics");

describe("ics-source — basic parsing (MCP-004)", () => {
  it("returns the single event in its window", async () => {
    const start = new Date("2026-05-06T00:00:00-05:00");
    const end = new Date("2026-05-07T00:00:00-05:00");

    const events = await getEvents({ kind: "file", path: FIXTURE }, start, end);
    const titles = events.map((e) => e.summary);

    expect(titles).toContain("1:1 with Sam");
  });

  it("flags the all-day event as allDay", async () => {
    const start = new Date("2026-05-10T00:00:00Z");
    const end = new Date("2026-05-11T23:59:59Z");

    const events = await getEvents({ kind: "file", path: FIXTURE }, start, end);
    const conf = events.find((e) => e.summary === "Conference Day");

    expect(conf).toBeDefined();
    expect(conf?.allDay).toBe(true);
  });

  it("populates location and description when present", async () => {
    const start = new Date("2026-05-06T00:00:00-05:00");
    const end = new Date("2026-05-07T00:00:00-05:00");

    const events = await getEvents({ kind: "file", path: FIXTURE }, start, end);
    const meeting = events.find((e) => e.summary === "1:1 with Sam");

    expect(meeting?.location).toBe("Computer Sciences 1240");
    expect(meeting?.description).toBe("Catch up");
  });
});
