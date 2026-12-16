/**
 * store.ts — Persistencia en disco de Bitácora (JSON legible).
 */
import fs from "node:fs";
import path from "node:path";
import { emptyBoard, isPriority, isStatus } from "./domain.ts";
import type { Board, Issue } from "./domain.ts";

export function loadBoard(filePath: string): Board {
  if (!fs.existsSync(filePath)) return emptyBoard();

  const raw = fs.readFileSync(filePath, "utf8");
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(`El archivo de bitácora no es JSON válido: ${filePath}`);
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error(`El archivo de bitácora no tiene el formato esperado: ${filePath}`);
  }
  const candidate = parsed as Partial<Board>;
  if (
    typeof candidate.nextId !== "number" ||
    !Number.isInteger(candidate.nextId) ||
    candidate.nextId < 1 ||
    !Array.isArray(candidate.issues)
  ) {
    throw new Error(`El archivo de bitácora no tiene el formato esperado: ${filePath}`);
  }

  const issues: Issue[] = candidate.issues.map((issue, index) => {
    const item = issue as Partial<Issue>;
    const valid =
      item &&
      typeof item === "object" &&
      typeof item.id === "number" &&
      typeof item.title === "string" &&
      typeof item.notes === "string" &&
      typeof item.priority === "string" &&
      isPriority(item.priority) &&
      typeof item.status === "string" &&
      isStatus(item.status) &&
      Array.isArray(item.tags) &&
      item.tags.every((tag) => typeof tag === "string") &&
      typeof item.createdAt === "string" &&
      typeof item.updatedAt === "string";
    if (!valid) {
      throw new Error(`Incidencia inválida en ${filePath} (posición ${index})`);
    }
    return item as Issue;
  });

  const maxId = issues.reduce((max, issue) => Math.max(max, issue.id), 0);
  return { nextId: Math.max(candidate.nextId, maxId + 1), issues };
}

export function saveBoard(filePath: string, board: Board): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(board, null, 2) + "\n", "utf8");
}
