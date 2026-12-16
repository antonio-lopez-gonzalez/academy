import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function startServer(dataFile: string) {
  const child = spawn(process.execPath, ["src/mcp-server.ts", "--data", dataFile], {
    cwd: projectRoot,
    stdio: ["pipe", "pipe", "pipe"],
  });
  const rl = readline.createInterface({ input: child.stdout });
  const lines = rl[Symbol.asyncIterator]();

  async function request(message: unknown) {
    child.stdin.write(JSON.stringify(message) + "\n");
    const next = await lines.next();
    if (next.done) throw new Error("El servidor MCP cerró stdout antes de responder");
    return JSON.parse(next.value);
  }

  async function close() {
    rl.close();
    child.stdin.end();
    await new Promise<void>((resolve) => {
      child.once("exit", () => resolve());
      child.kill();
    });
  }

  return { child, request, close };
}

test("MCP: initialize, tools/list y tools/call crean y listan incidencias", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bitacora-mcp-"));
  const dataFile = path.join(dir, "data", "bitacora.json");
  const server = startServer(dataFile);

  try {
    const init = await server.request({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2026-07-28",
        capabilities: {},
        clientInfo: { name: "test", version: "1.0.0" },
      },
    });
    assert.equal(init.jsonrpc, "2.0");
    assert.equal(init.result.protocolVersion, "2026-07-28");
    assert.equal(init.result.serverInfo.name, "bitacora");
    assert.deepEqual(init.result.capabilities, { tools: {} });

    // Notificación: no debe generar respuesta; el siguiente mensaje es la del list.
    server.child.stdin.write(
      JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n",
    );

    const list = await server.request({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} });
    assert.deepEqual(
      list.result.tools.map((tool: { name: string }) => tool.name),
      ["list_issues", "create_issue", "issue_stats"],
    );

    const created = await server.request({
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: {
        name: "create_issue",
        arguments: { title: "Probar MCP", priority: "high", tags: ["mcp"] },
      },
    });
    assert.equal(created.result.isError, undefined);
    const createdPayload = JSON.parse(created.result.content[0].text);
    assert.equal(createdPayload.issue.id, 1);
    assert.equal(createdPayload.issue.title, "Probar MCP");
    assert.ok(fs.existsSync(dataFile));

    const listed = await server.request({
      jsonrpc: "2.0",
      id: 4,
      method: "tools/call",
      params: { name: "list_issues", arguments: { tag: "mcp" } },
    });
    const listedPayload = JSON.parse(listed.result.content[0].text);
    assert.equal(listedPayload.issues.length, 1);
    assert.equal(listedPayload.issues[0].id, 1);

    const stats = await server.request({
      jsonrpc: "2.0",
      id: 5,
      method: "tools/call",
      params: { name: "issue_stats", arguments: {} },
    });
    const statsPayload = JSON.parse(stats.result.content[0].text);
    assert.equal(statsPayload.total, 1);
    assert.equal(statsPayload.byPriority.high, 1);
  } finally {
    await server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("MCP: errores de protocolo y errores de herramienta se distinguen", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bitacora-mcp-"));
  const dataFile = path.join(dir, "bitacora.json");
  const server = startServer(dataFile);

  try {
    const unknownMethod = await server.request({
      jsonrpc: "2.0",
      id: 10,
      method: "no/existe",
      params: {},
    });
    assert.equal(unknownMethod.error.code, -32601);

    const unknownTool = await server.request({
      jsonrpc: "2.0",
      id: 11,
      method: "tools/call",
      params: { name: "delete_everything", arguments: {} },
    });
    assert.equal(unknownTool.error.code, -32602);

    const invalidArgs = await server.request({
      jsonrpc: "2.0",
      id: 12,
      method: "tools/call",
      params: { name: "create_issue", arguments: { title: "   " } },
    });
    assert.equal(invalidArgs.result.isError, true);
    assert.match(invalidArgs.result.content[0].text, /Error: El título es obligatorio/);
  } finally {
    await server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
