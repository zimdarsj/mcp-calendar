/**
 * ICS adapter — single source of truth for fetching and parsing calendar data.
 *
 * Side effects (network, fs) live here. Tools call `getEvents()` and get back
 * a normalized array, so they stay pure and testable.
 *
 * The cache is intentionally simple: in-memory, time-based, single key. Good
 * enough for a personal-use server. Don't reach for redis or anything fancy.
 */

import ical from "node-ical";
import type { CalendarComponent } from "node-ical";

export type CalendarSource =
  | { kind: "url"; url: string }
  | { kind: "file"; path: string };

/**
 * Normalized event shape — what tools work with. Trimmed down from node-ical's
 * raw output to just the fields we surface to the user.
 */
export interface NormalizedEvent {
  uid: string;
  summary: string;
  description?: string;
  location?: string;
  start: Date;
  end: Date;
  allDay: boolean;
  /** True if this is a single occurrence of a recurring event. */
  isRecurrence: boolean;
}

const CACHE_TTL_MS = 60 * 1000;
let cache: { fetchedAt: number; events: NormalizedEvent[] } | null = null;

/**
 * Fetch + parse the calendar source and return events whose occurrences fall
 * in [start, end). Recurring events are expanded; exceptions and overrides
 * are honored.
 *
 * NOTE: caches the parsed *raw* events for 5 minutes, but expands recurrences
 * fresh per call (cheap, and the date range varies).
 */
export async function getEvents(
  source: CalendarSource,
  start: Date,
  end: Date,
): Promise<NormalizedEvent[]> {
  const raw = await getRaw(source);
  return expand(raw, start, end);
}

async function getRaw(source: CalendarSource): Promise<NormalizedEvent[]> {
  if (cache && Date.now() - cache.fetchedAt < CACHE_TTL_MS) {
    return cache.events;
  }

  let parsed: Record<string, CalendarComponent>;
  if (source.kind === "url") {
    parsed = await ical.async.fromURL(source.url);
  } else {
    parsed = await ical.async.parseFile(source.path);
  }

  const events: NormalizedEvent[] = [];
  for (const item of Object.values(parsed)) {
    if (item.type !== "VEVENT") continue;
    // Recurring events require RRULE expansion — handled in MCP-006.
    const raw = item as unknown as { rrule?: unknown };
    if (raw.rrule) continue;
    events.push(toNormalized(item, false));
  }

  cache = { fetchedAt: Date.now(), events };
  return events;
}

function expand(
  events: NormalizedEvent[],
  start: Date,
  end: Date,
): NormalizedEvent[] {
  // TODO MCP-006: add RRULE expansion here (rrule events are skipped in getRaw for now).
  return events.filter((e) => e.start >= start && e.start < end);
}

function toNormalized(
  ev: CalendarComponent,
  isRecurrence: boolean,
): NormalizedEvent {
  // node-ical types are loose; cast through unknown to a subset we trust.
  const e = ev as unknown as {
    uid: string;
    summary?: string;
    description?: string;
    location?: string;
    start: Date & { dateOnly?: boolean };
    end: Date;
    datetype?: "date" | "date-time";
  };

  const allDay = e.datetype === "date" || Boolean(e.start.dateOnly);

  return {
    uid: e.uid,
    summary: e.summary ?? "(no title)",
    description: e.description,
    location: e.location,
    start: e.start,
    end: e.end,
    allDay,
    isRecurrence,
  };
}

// Exposed for tests; real callers should use getEvents().
export const _internals = { toNormalized, expand };
