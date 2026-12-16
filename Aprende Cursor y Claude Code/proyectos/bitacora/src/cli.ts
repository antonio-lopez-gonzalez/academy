#!/usr/bin/env node
/**
 * cli.ts — Interfaz de línea de comandos de Bitácora.
 *
 * Uso:
 *   node src/cli.ts [--data <ruta>] <comando> [opciones]
 */
import {
  addIssue,
  closeIssue,
  findIssue,
  issueStats,
  listIssues,
  reopenIssue,
  startIssue,
} from "./domain.ts";
import type { IssueFilter, Priority, Status } from "./domain.ts";
import { loadBoard, saveBoard } from "./store.ts";

const DEFAULT_DATA = "data/bitacora.json";
const USAGE = `Bitácora — gestión de incidencias

Uso:
  node src/cli.ts [--data <ruta>] <comando> [opciones]

Comandos:
  add "<título>" [--priority low|medium|high] [--tag <tag>]... [--notes <texto>]
  list [--status open|in_progress|closed] [--priority low|medium|high] [--tag <tag>] [--search <texto>]
  show <id>
  start <id>
  close <id>
  reopen <id>
  stats`;

interface ParsedArgs {
  positional: string[];
  data: string;
  priority?: string;
  status?: string;
  tag?: string;
  tags: string[];
  notes?: string;
  search?: string;
}

function parseArgs(argv: string[]): ParsedArgs {
  const parsed: ParsedArgs = { positional: [], data: DEFAULT_DATA, tags: [] };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith("--")) {
      parsed.positional.push(token);
      continue;
    }
    const known = new Set([
      "--data",
      "--priority",
      "--status",
      "--tag",
      "--notes",
      "--search",
    ]);
    if (!known.has(token)) {
      throw new Error(`Opción desconocida: ${token}`);
    }
    const value = argv[++i];
    if (value === undefined) {
      throw new Error(`Falta el valor de ${token}`);
    }
    switch (token) {
      case "--data":
        parsed.data = value;
        break;
      case "--priority":
        parsed.priority = value;
        break;
      case "--status":
        parsed.status = value;
        break;
      case "--tag":
        parsed.tags.push(value);
        break;
      case "--notes":
        parsed.notes = value;
        break;
      case "--search":
        parsed.search = value;
        break;
      default:
        throw new Error(`Opción desconocida: ${token}`);
    }
  }
  return parsed;
}

function parseId(raw: string | undefined): number {
  if (!raw) throw new Error("Falta el id de la incidencia");
  if (!/^\d+$/.test(raw)) throw new Error(`Id no válido: ${raw}`);
  const id = Number(raw);
  if (!Number.isSafeInteger(id) || id < 1) throw new Error(`Id no válido: ${raw}`);
  return id;
}

function run(argv: string[]): string {
  const parsed = parseArgs(argv);
  const [command, ...rest] = parsed.positional;
  if (!command || command === "help" || command === "--help") return USAGE;

  const board = loadBoard(parsed.data);

  switch (command) {
    case "add": {
      const title = rest.join(" ");
      if (!title) {
        throw new Error('Uso: add "<título>" [--priority ...] [--tag ...] [--notes ...]');
      }
      const issue = addIssue(board, {
        title,
        priority: parsed.priority as Priority | undefined,
        tags: parsed.tags,
        notes: parsed.notes,
      });
      saveBoard(parsed.data, board);
      return `#${issue.id} creada [${issue.priority}] ${issue.title}`;
    }
    case "list": {
      const filter: IssueFilter = {
        status: parsed.status as Status | undefined,
        priority: parsed.priority as Priority | undefined,
        tag: parsed.tags[0],
        query: parsed.search,
      };
      const issues = listIssues(board, filter);
      if (issues.length === 0) return "Sin incidencias.";
      return issues
        .map((issue) => {
          const tags = issue.tags.length
            ? " · " + issue.tags.map((tag) => `#${tag}`).join(" ")
            : "";
          return `#${issue.id} [${issue.status}] (${issue.priority}) ${issue.title}${tags}`;
        })
        .join("\n");
    }
    case "show": {
      const issue = findIssue(board, parseId(rest[0]));
      return [
        `#${issue.id} ${issue.title}`,
        `Estado: ${issue.status}`,
        `Prioridad: ${issue.priority}`,
        `Etiquetas: ${issue.tags.length ? issue.tags.join(", ") : "—"}`,
        `Notas: ${issue.notes || "—"}`,
        `Creada: ${issue.createdAt}`,
        `Actualizada: ${issue.updatedAt}`,
      ].join("\n");
    }
    case "start": {
      const issue = startIssue(board, parseId(rest[0]));
      saveBoard(parsed.data, board);
      return `#${issue.id} → ${issue.status}`;
    }
    case "close": {
      const issue = closeIssue(board, parseId(rest[0]));
      saveBoard(parsed.data, board);
      return `#${issue.id} → ${issue.status}`;
    }
    case "reopen": {
      const issue = reopenIssue(board, parseId(rest[0]));
      saveBoard(parsed.data, board);
      return `#${issue.id} → ${issue.status}`;
    }
    case "stats": {
      const stats = issueStats(board);
      return [
        `Total: ${stats.total}`,
        `Por estado: open=${stats.byStatus.open} in_progress=${stats.byStatus.in_progress} closed=${stats.byStatus.closed}`,
        `Por prioridad: low=${stats.byPriority.low} medium=${stats.byPriority.medium} high=${stats.byPriority.high}`,
      ].join("\n");
    }
    default:
      throw new Error(`Comando desconocido: ${command}. Prueba con help`);
  }
}

try {
  console.log(run(process.argv.slice(2)));
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Error: ${message}`);
  process.exitCode = 1;
}
