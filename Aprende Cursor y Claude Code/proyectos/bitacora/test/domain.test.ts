import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addIssue,
  closeIssue,
  emptyBoard,
  findIssue,
  issueStats,
  listIssues,
  reopenIssue,
  startIssue,
} from "../src/domain.ts";

const T0 = "2026-01-01T10:00:00.000Z";
const T1 = "2026-01-01T11:00:00.000Z";

function boardWithSamples() {
  const board = emptyBoard();
  addIssue(board, { title: "Corregir parser", priority: "high", tags: ["CLI", "cli", " parser "] }, T0);
  addIssue(board, { title: "Documentar MCP", tags: ["docs"], notes: "Incluir ejemplo stdio" }, T0);
  const third = addIssue(board, { title: "Limpiar salida", priority: "low" }, T0);
  startIssue(board, third.id, T1);
  return board;
}

test("addIssue asigna ids, normaliza etiquetas y usa medium por defecto", () => {
  const board = emptyBoard();
  const first = addIssue(board, { title: "  Corregir parser  ", tags: ["CLI", "cli", " parser "] }, T0);
  const second = addIssue(board, { title: "Documentar MCP" }, T0);

  assert.equal(first.id, 1);
  assert.equal(first.title, "Corregir parser");
  assert.equal(first.priority, "medium");
  assert.equal(first.status, "open");
  assert.deepEqual(first.tags, ["cli", "parser"]);
  assert.equal(first.createdAt, T0);
  assert.equal(first.updatedAt, T0);
  assert.equal(second.id, 2);
  assert.equal(board.nextId, 3);
  assert.equal(board.issues.length, 2);
});

test("addIssue rechaza título vacío y prioridad desconocida", () => {
  const board = emptyBoard();
  assert.throws(() => addIssue(board, { title: "   " }), /título es obligatorio/i);
  assert.throws(
    () => addIssue(board, { title: "Algo", priority: "urgent" as never }),
    /Prioridad no válida: urgent/,
  );
  assert.equal(board.issues.length, 0);
});

test("listIssues filtra por estado, prioridad, etiqueta y texto", () => {
  const board = boardWithSamples();

  assert.deepEqual(listIssues(board).map((issue) => issue.id), [1, 2, 3]);
  assert.deepEqual(listIssues(board, { status: "in_progress" }).map((issue) => issue.id), [3]);
  assert.deepEqual(listIssues(board, { priority: "high" }).map((issue) => issue.id), [1]);
  assert.deepEqual(listIssues(board, { tag: "CLI" }).map((issue) => issue.id), [1]);
  assert.deepEqual(listIssues(board, { query: "stdio" }).map((issue) => issue.id), [2]);
  assert.deepEqual(listIssues(board, { query: "no-existe" }), []);
});

test("listIssues rechaza filtros con valores no válidos", () => {
  const board = boardWithSamples();
  assert.throws(() => listIssues(board, { status: "done" as never }), /Estado no válido/);
  assert.throws(() => listIssues(board, { priority: "urgent" as never }), /Prioridad no válida/);
});

test("el flujo open → in_progress → closed → open actualiza updatedAt", () => {
  const board = boardWithSamples();
  const started = startIssue(board, 1, T1);
  assert.equal(started.status, "in_progress");
  assert.equal(started.updatedAt, T1);

  const closed = closeIssue(board, 1, "2026-01-01T12:00:00.000Z");
  assert.equal(closed.status, "closed");

  const reopened = reopenIssue(board, 1, "2026-01-01T13:00:00.000Z");
  assert.equal(reopened.status, "open");
  assert.equal(reopened.createdAt, T0);
  assert.equal(reopened.updatedAt, "2026-01-01T13:00:00.000Z");
});

test("las transiciones inválidas y los ids inexistentes lanzan error", () => {
  const board = boardWithSamples();
  closeIssue(board, 2, T1);
  assert.throws(() => startIssue(board, 2, T1), /Transición no permitida: closed → in_progress/);
  assert.throws(() => closeIssue(board, 2, T1), /ya está en estado closed/);
  assert.throws(() => findIssue(board, 99), /Incidencia no encontrada: 99/);
});

test("issueStats cuenta por estado y prioridad", () => {
  const board = boardWithSamples();
  assert.deepEqual(issueStats(board), {
    total: 3,
    byStatus: { open: 2, in_progress: 1, closed: 0 },
    byPriority: { low: 1, medium: 1, high: 1 },
  });
});
