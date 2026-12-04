import type { IncomingMessage, ServerResponse } from "node:http";

import type { Plugin } from "vite";

import {
  studioPaletteSchemeInputSchema,
} from "../src/color-pipeline/studio-palette-scheme.ts";
import {
  deleteScheme,
  listHistory,
  listSchemes,
  saveScheme,
} from "./studio-palette-db.ts";

const API_PREFIX = "/api/studio-palettes";
type RequestChunk = string | Uint8Array;

async function readJson(request: IncomingMessage): Promise<unknown> {
  const chunks: Uint8Array[] = [];
  let total = 0;
  const stream = request as AsyncIterable<RequestChunk>;
  for await (const chunk of stream) {
    const buffer =
      typeof chunk === "string"
        ? new TextEncoder().encode(chunk)
        : new Uint8Array(chunk);
    total += buffer.length;
    if (total > 1_000_000) {
      throw new Error("请求体超过 1MB 限制");
    }
    chunks.push(buffer);
  }
  if (chunks.length === 0) {
    return null;
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function sendJson(response: ServerResponse, status: number, body: unknown) {
  response.statusCode = status;
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");
  response.end(JSON.stringify(body));
}

async function handle(
  request: IncomingMessage,
  response: ServerResponse,
) {
  const url = new URL(request.url ?? "/", "http://127.0.0.1");
  if (!url.pathname.startsWith(API_PREFIX)) {
    return false;
  }
  try {
    if (request.method === "GET" && url.pathname === API_PREFIX) {
      const [schemes, history] = await Promise.all([
        listSchemes(),
        listHistory(),
      ]);
      sendJson(response, 200, { schemes, history });
      return true;
    }
    if (request.method === "POST" && url.pathname === API_PREFIX) {
      const scheme = await saveScheme(
        studioPaletteSchemeInputSchema.parse(await readJson(request)),
      );
      sendJson(response, 201, { scheme });
      return true;
    }
    const match = /^\/api\/studio-palettes\/([^/]+)$/.exec(url.pathname);
    if (match) {
      const id = decodeURIComponent(match[1]);
      if (request.method === "PUT") {
        const scheme = await saveScheme(
          studioPaletteSchemeInputSchema.parse(await readJson(request)),
          id,
        );
        sendJson(response, 200, {
          scheme,
        });
        return true;
      }
      if (request.method === "DELETE") {
        const deleted = await deleteScheme(id);
        sendJson(
          response,
          deleted ? 200 : 404,
          deleted ? { deleted: true } : { error: "方案不存在" },
        );
        return true;
      }
    }
    sendJson(response, 405, { error: "不支持的方案库操作" });
    return true;
  } catch (error) {
    sendJson(response, 400, {
      error: error instanceof Error ? error.message : "方案库操作失败",
    });
    return true;
  }
}

export function studioPaletteApiPlugin(): Plugin {
  const middleware = (
    request: IncomingMessage,
    response: ServerResponse,
    next: () => void,
  ) => {
    void handle(request, response).then((handled) => {
      if (!handled) {
        next();
      }
    });
  };
  return {
    name: "studio-palette-api",
    configureServer(server) {
      void listSchemes();
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      void listSchemes();
      server.middlewares.use(middleware);
    },
  };
}
