/**
 * domain.ts — Reglas de negocio de Bitácora (sin E/S, sin dependencias).
 *
 * Node.js 22.18+ ejecuta este archivo .ts borrando los tipos (type stripping):
 * solo se usa sintaxis borrable (types, interfaces, `import type`; nada de enum).
 */

export type Priority = "low" | "medium" | "high";
export type Status = "open" | "in_progress" | "closed";

export interface Issue {
  id: number;
  title: string;
  notes: string;
  priority: Priority;
  status: Status;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Board {
  nextId: number;
  issues: Issue[];
}

export interface AddIssueInput {
  title: string;
  priority?: Priority;
  tags?: string[];
  notes?: string;
}

export interface IssueFilter {
  status?: Status;
  priority?: Priority;
  tag?: string;
  query?: string;
}

export const PRIORITIES: readonly Priority[] = ["low", "medium", "high"];
export const STATUSES: readonly Status[] = ["open", "in_progress", "closed"];

/** Transiciones permitidas del flujo de una incidencia. */
const TRANSITIONS: Record<Status, readonly Status[]> = {
  open: ["in_progress", "closed"],
  in_progress: ["open", "closed"],
  closed: ["open"],
};

export function emptyBoard(): Board {
  return { nextId: 1, issues: [] };
}

export function isPriority(value: string): value is Priority {
  return (PRIORITIES as readonly string[]).includes(value);
}

export function isStatus(value: string): value is Status {
  return (STATUSES as readonly string[]).includes(value);
}

function normalizeTags(tags: readonly string[]): string[] {
  const seen = new Set<string>();
  for (const raw of tags) {
    if (typeof raw !== "string") {
      throw new Error("Las etiquetas deben ser texto");
    }
    const tag = raw.trim().toLowerCase();
    if (tag) seen.add(tag);
  }
  return [...seen].sort();
}

export function addIssue(
  board: Board,
  input: AddIssueInput,
  now: string = new Date().toISOString(),
): Issue {
  const title = typeof input.title === "string" ? input.title.trim() : "";
  if (!title) {
    throw new Error("El título es obligatorio");
  }
  const priority = input.priority ?? "medium";
  if (!isPriority(priority)) {
    throw new Error(`Prioridad no válida: ${priority}. Usa low, medium o high`);
  }
  const notes = typeof input.notes === "string" ? input.notes.trim() : "";
  const issue: Issue = {
    id: board.nextId,
    title,
    notes,
    priority,
    status: "open",
    tags: normalizeTags(input.tags ?? []),
    createdAt: now,
    updatedAt: now,
  };
  board.nextId += 1;
  board.issues.push(issue);
  return issue;
}

export function findIssue(board: Board, id: number): Issue {
  const issue = board.issues.find((candidate) => candidate.id === id);
  if (!issue) {
    throw new Error(`Incidencia no encontrada: ${id}`);
  }
  return issue;
}

export function transitionIssue(
  board: Board,
  id: number,
  next: Status,
  now: string = new Date().toISOString(),
): Issue {
  const issue = findIssue(board, id);
  if (!isStatus(next)) {
    throw new Error(`Estado no válido: ${next}. Usa open, in_progress o closed`);
  }
  if (issue.status === next) {
    throw new Error(`La incidencia #${id} ya está en estado ${next}`);
  }
  if (!TRANSITIONS[issue.status].includes(next)) {
    throw new Error(`Transición no permitida: ${issue.status} → ${next}`);
  }
  issue.status = next;
  issue.updatedAt = now;
  return issue;
}

export function startIssue(board: Board, id: number, now?: string): Issue {
  return transitionIssue(board, id, "in_progress", now);
}

export function closeIssue(board: Board, id: number, now?: string): Issue {
  return transitionIssue(board, id, "closed", now);
}

export function reopenIssue(board: Board, id: number, now?: string): Issue {
  return transitionIssue(board, id, "open", now);
}

export function listIssues(board: Board, filter: IssueFilter = {}): Issue[] {
  if (filter.status !== undefined && !isStatus(filter.status)) {
    throw new Error(`Estado no válido: ${filter.status}. Usa open, in_progress o closed`);
  }
  if (filter.priority !== undefined && !isPriority(filter.priority)) {
    throw new Error(`Prioridad no válida: ${filter.priority}. Usa low, medium o high`);
  }
  const tag = filter.tag?.trim().toLowerCase();
  const query = filter.query?.trim().toLowerCase();

  return board.issues
    .filter((issue) => {
      if (filter.status && issue.status !== filter.status) return false;
      if (filter.priority && issue.priority !== filter.priority) return false;
      if (tag && !issue.tags.includes(tag)) return false;
      if (query) {
        const haystack = `${issue.title} ${issue.notes} ${issue.tags.join(" ")}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    })
    .slice()
    .sort((a, b) => a.id - b.id);
}

export interface IssueStats {
  total: number;
  byStatus: Record<Status, number>;
  byPriority: Record<Priority, number>;
}

export function issueStats(board: Board): IssueStats {
  const byStatus: Record<Status, number> = { open: 0, in_progress: 0, closed: 0 };
  const byPriority: Record<Priority, number> = { low: 0, medium: 0, high: 0 };
  for (const issue of board.issues) {
    byStatus[issue.status] += 1;
    byPriority[issue.priority] += 1;
  }
  return { total: board.issues.length, byStatus, byPriority };
}
