/**
 * `ping` tool — proof-of-life. Useful for verifying your Claude Desktop config
 * is wired up correctly before you trust any real tools.
 *
 * Try in Claude Desktop:
 *   "Use the ping tool from the calendar server."
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export function registerPing(server: McpServer) {
  server.registerTool(
    "ping",
    {
      description:
        "Health check for the mcp-calendar server. Returns 'pong' plus a timestamp. " +
        "Use this to verify the server is reachable.",
      inputSchema: {
        message: z
          .string()
          .optional()
          .describe("Optional message to echo back."),
      },
    },
    async ({ message }) => {
      const reply = message ? `pong: ${message}` : "pong";
      return {
        content: [
          {
            type: "text",
            text: `${reply} (at ${new Date().toISOString()})`,
          },
        ],
      };
    },
  );
}
