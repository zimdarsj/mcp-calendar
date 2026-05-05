import { describe, it, expect } from "vitest";
import { _internals } from "../../src/calendar/adapters/ics-source.js";

const { expand } = _internals;

function makeEvent(start: Date, end: Date) {
  return {
    uid: "test-uid",
    summary: "Test Event",
    start,
    end,
    allDay: false,
    isRecurrence: false,
  };
}

describe("expand", () => {
  const rangeStart = new Date("2026-05-05T00:00:00Z");
  const rangeEnd = new Date("2026-05-06T00:00:00Z");

  it("returns events whose start falls within [start, end)", () => {
    const inside = makeEvent(
      new Date("2026-05-05T10:00:00Z"),
      new Date("2026-05-05T11:00:00Z"),
    );
    expect(expand([inside], rangeStart, rangeEnd)).toHaveLength(1);
  });

  it("excludes events starting before the range", () => {
    const before = makeEvent(
      new Date("2026-05-04T23:59:59Z"),
      new Date("2026-05-05T01:00:00Z"),
    );
    expect(expand([before], rangeStart, rangeEnd)).toHaveLength(0);
  });

  it("excludes events starting at or after the range end (exclusive)", () => {
    const atEnd = makeEvent(
      new Date("2026-05-06T00:00:00Z"),
      new Date("2026-05-06T01:00:00Z"),
    );
    expect(expand([atEnd], rangeStart, rangeEnd)).toHaveLength(0);
  });

  it("returns empty array for empty input", () => {
    expect(expand([], rangeStart, rangeEnd)).toHaveLength(0);
  });
});
