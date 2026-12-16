import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function tempDataFile() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bitacora-cli-"));
  return {
    file: path.join(dir, "data", "bitacora.json"),
    cleanup: () => fs.rmSync(dir, { recursive: true, force: true }),
  };
}

function runCli(dataFile: string, args: string[]) {
  return spawnSync(process.execPath, ["src/cli.ts", "--data", dataFile, ...args], {
    cwd: projectRoot,
    encoding: "utf8",
  });
}

test("CLI: add, list, start, close y stats sobre un archivo temporal", () => {
  const temp = tempDataFile();
  try {
    const add = runCli(temp.file, [
      "add",
      "Corregir",
      "parser",
      "--priority",
      "high",
      "--tag",
      "CLI",
      "--notes",
      "Revisar argumentos",
    ]);
    assert.equal(add.status, 0, add.stderr);
    assert.match(add.stdout, /#1 creada \[high\] Corregir parser/);
    assert.ok(fs.existsSync(temp.file));

    const addSecond = runCli(temp.file, ["add", "Documentar MCP", "--tag", "docs"]);
    assert.equal(addSecond.status, 0, addSecond.stderr);

    const list = runCli(temp.file, ["list", "--status", "open"]);
    assert.equal(list.status, 0, list.stderr);
    assert.match(list.stdout, /#1 \[open\] \(high\) Corregir parser · #cli/);
    assert.match(list.stdout, /#2 \[open\] \(medium\) Documentar MCP · #docs/);

    const start = runCli(temp.file, ["start", "1"]);
    assert.equal(start.status, 0, start.stderr);
    assert.equal(start.stdout.trim(), "#1 → in_progress");

    const show = runCli(temp.file, ["show", "1"]);
    assert.equal(show.status, 0, show.stderr);
    assert.match(show.stdout, /Estado: in_progress/);
    assert.match(show.stdout, /Notas: Revisar argumentos/);

    const close = runCli(temp.file, ["close", "1"]);
    assert.equal(close.status, 0, close.stderr);

    const stats = runCli(temp.file, ["stats"]);
    assert.equal(stats.status, 0, stats.stderr);
    assert.match(stats.stdout, /Total: 2/);
    assert.match(stats.stdout, /open=1 in_progress=0 closed=1/);
    assert.match(stats.stdout, /low=0 medium=1 high=1/);

    const persisted = JSON.parse(fs.readFileSync(temp.file, "utf8"));
    assert.equal(persisted.issues[0].status, "closed");
    assert.equal(persisted.nextId, 3);
  } finally {
    temp.cleanup();
  }
});

test("CLI: los errores salen por stderr con código 1", () => {
  const temp = tempDataFile();
  try {
    const missing = runCli(temp.file, ["show", "99"]);
    assert.equal(missing.status, 1);
    assert.match(missing.stderr, /Incidencia no encontrada: 99/);

    const badOption = runCli(temp.file, ["list", "--nope"]);
    assert.equal(badOption.status, 1);
    assert.match(badOption.stderr, /Opción desconocida: --nope/);

    const badId = runCli(temp.file, ["close", "abc"]);
    assert.equal(badId.status, 1);
    assert.match(badId.stderr, /Id no válido: abc/);
  } finally {
    temp.cleanup();
  }
});
