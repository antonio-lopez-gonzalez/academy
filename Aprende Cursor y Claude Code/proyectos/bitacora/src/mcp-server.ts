#!/usr/bin/env node
/**
 * mcp-server.ts — Servidor MCP de Bitácora por stdio (JSON-RPC 2.0).
 *
 * - Transporte stdio: un mensaje JSON por línea en stdin/stdout.
 * - Nada que no sea una respuesta JSON-RPC se escribe en stdout.
 * - Implementa initialize, tools/list y tools/call con tres herramientas.
 * - Sin dependencias externas: enseña el protocolo por dentro.
 */
import readline from "node:readline";
import {
  addIssue,
  issueStats,
  listIssues,
} from "./domain.ts";
import type { IssueFilter, Priority, Status } from "./domain.ts";
import { loadBoard, saveBoard } from "./store.ts";

const PROTOCOL_VERSION = "2026-07-28";
const DEFAULT_DATA = "data/bitacora.json";

const TOOLS = [
  {
    name: "list_issues",
    description: "Lista las incidencias de Bitácora con filtros opcionales por estado, prioridad, etiqueta o texto.",
    inputSchema: {
      type: "object",
      properties: {
        status: { type: "string", enum: ["open", "in_progress", "closed"] },
        priority: { type: "string", enum: ["low", "medium", "high"] },
        tag: { type: "string" },
        query: { type: "string" },
      },
      additionalProperties: false,
    },
  },
  {
    name: "create_issue",
    description: "Crea una incidencia nueva en Bitácora y la guarda en disco.",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string", minLength: 1 },
        priority: { type: "string", enum: ["low", "medium", "high"], default: "medium" },
        tags: { type: "array", items: { type: "string" } },
        notes: { type: "string" },
      },
      required: ["title"],
      additionalProperties: false,
    },
  },
  {
    name: "issue_stats",
    description: "Devuelve el total de incidencias y su recuento por estado y prioridad.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
] as const;

class RpcError extends Error {
  code: number;
  constructor(code: number, message: string) {
    super(message);
    this.code = code;
  }
}

function dataPathFromArgs(argv: string[]): string {
  const index = argv.indexOf("--data");
  if (index >= 0 && argv[index + 1]) return argv[index + 1];
  return DEFAULT_DATA;
}

function send(message: unknown): void {
  process.stdout.write(JSON.stringify(message) + "\n");
}

function toolText(value: unknown, isError = false): unknown {
  return {
    content: [{ type: "text", text: isError ? String(value) : JSON.stringify(value, null, 2) }],
    ...(isError ? { isError: true } : {}),
  };
}

function callTool(name: unknown, rawArgs: unknown, dataPath: string): unknown {
  const args =
    rawArgs && typeof rawArgs === "object" && !Array.isArray(rawArgs)
      ? (rawArgs as Record<string, unknown>)
      : {};

  if (name !== "list_issues" && name !== "create_issue" && name !== "issue_stats") {
    throw new RpcError(-32602, `Herramienta desconocida: ${String(name)}`);
  }

  try {
    if (name === "list_issues") {
      const filter: IssueFilter = {};
      if (args.status !== undefined) filter.status = args.status as Status;
      if (args.priority !== undefined) filter.priority = args.priority as Priority;
      if (args.tag !== undefined) {
        if (typeof args.tag !== "string") throw new Error("tag debe ser texto");
        filter.tag = args.tag;
      }
      if (args.query !== undefined) {
        if (typeof args.query !== "string") throw new Error("query debe ser texto");
        filter.query = args.query;
      }
      const board = loadBoard(dataPath);
      return toolText({ issues: listIssues(board, filter) });
    }

    if (name === "create_issue") {
      if (typeof args.title !== "string") throw new Error("title es obligatorio y debe ser texto");
      if (args.tags !== undefined) {
        if (!Array.isArray(args.tags) || !args.tags.every((tag) => typeof tag === "string")) {
          throw new Error("tags debe ser una lista de textos");
        }
      }
      if (args.notes !== undefined && typeof args.notes !== "string") {
        throw new Error("notes debe ser texto");
      }
      const board = loadBoard(dataPath);
      const issue = addIssue(board, {
        title: args.title,
        priority: args.priority as Priority | undefined,
        tags: args.tags as string[] | undefined,
        notes: args.notes as string | undefined,
      });
      saveBoard(dataPath, board);
      return toolText({ issue });
    }

    const board = loadBoard(dataPath);
    return toolText(issueStats(board));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return toolText(`Error: ${message}`, true);
  }
}

function handleMessage(message: any, dataPath: string): unknown | undefined {
  if (!message || typeof message !== "object" || message.jsonrpc !== "2.0") {
    return {
      jsonrpc: "2.0",
      id: null,
      error: { code: -32600, message: "Solicitud JSON-RPC no válida" },
    };
  }
  const { id, method, params } = message;
  const isNotification = id === undefined;
  if (typeof method !== "string") {
    return { jsonrpc: "2.0", id: id ?? null, error: { code: -32600, message: "Falta method" } };
  }
  if (isNotification) return undefined;

  try {
    let result: unknown;
    if (method === "initialize") {
      result = {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: { name: "bitacora", version: "1.0.0" },
      };
    } else if (method === "ping") {
      result = {};
    } else if (method === "tools/list") {
      result = { tools: TOOLS };
    } else if (method === "tools/call") {
      result = callTool(params?.name, params?.arguments, dataPath);
    } else {
      throw new RpcError(-32601, `Método no encontrado: ${method}`);
    }
    return { jsonrpc: "2.0", id, result };
  } catch (error) {
    if (error instanceof RpcError) {
      return { jsonrpc: "2.0", id, error: { code: error.code, message: error.message } };
    }
    const message = error instanceof Error ? error.message : String(error);
    return { jsonrpc: "2.0", id, error: { code: -32603, message } };
  }
}

const dataPath = dataPathFromArgs(process.argv.slice(2));
const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });

rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let message: unknown;
  try {
    message = JSON.parse(trimmed);
  } catch {
    send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "JSON no válido" } });
    return;
  }
  const response = handleMessage(message, dataPath);
  if (response !== undefined) send(response);
});
