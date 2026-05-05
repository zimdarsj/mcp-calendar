# mcp-calendar

A [Model Context Protocol](https://modelcontextprotocol.io) server that connects Claude to your Google Calendar (or any ICS feed). Ask Claude about your schedule in plain language.

[![Demo](https://www.loom.com/share/18ec0989fda34d7eabaabf0f20717af5)](https://www.loom.com/share/18ec0989fda34d7eabaabf0f20717af5)

## What you can ask Claude

- "What do I have next?"
- "What's on my calendar this week?"
- "Do I have anything with Sarah on Friday?"

## Tools

| Tool | What it does |
|---|---|
| `next_event` | Returns the next upcoming event from now |
| `list_events(start, end, query?)` | Events in a date range, optionally filtered by keyword |
| `find_event` | Search the next 90 days by keyword — coming soon |

## Install

```bash
npm install -g @zimdarsj/mcp-calendar
```

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "mcp-calendar": {
      "command": "npx",
      "args": ["-y", "@zimdarsj/mcp-calendar"],
      "env": {
        "CALENDAR_ICS_URL": "https://calendar.google.com/calendar/ical/YOUR_SECRET/basic.ics"
      }
    }
  }
}
```

Or point at a local `.ics` export instead:

```json
"env": { "CALENDAR_ICS_FILE": "/path/to/calendar.ics" }
```

Then fully quit and relaunch Claude Desktop.

## Getting your Google Calendar iCal URL

Google Calendar → Settings → click your calendar in the left sidebar → scroll to **Integrate calendar** → copy **Secret address in iCal format**.

> Your iCal URL grants read access to your entire calendar. Treat it like a password. The `claude_desktop_config.json` file lives only on your machine — but never commit it to git.

## Known limitations

- **New events take a few minutes to appear.** Google's iCal feed is not a live API — it can take 5–15 minutes to reflect changes. This is a Google limitation, not a bug in this server.
- **Recurring events are not yet expanded.** Weekly standups and other repeating events will not show up in results until a future update.

## Run from source

```bash
git clone https://github.com/zimdarsj/ai-side-hustle
cd ai-side-hustle/projects/personal-mcp-suite
npm install
npm run build
```

Add to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "mcp-calendar": {
      "command": "node",
      "args": ["/absolute/path/to/personal-mcp-suite/dist/calendar/index.js"],
      "env": {
        "CALENDAR_ICS_URL": "https://calendar.google.com/calendar/ical/YOUR_SECRET/basic.ics"
      }
    }
  }
}
```

For interactive testing without Claude Desktop:

```bash
npm run inspect:calendar
```

## Contributing

Issues welcome. This is a personal learning project, so expect me to write things myself rather than merge large patches.
