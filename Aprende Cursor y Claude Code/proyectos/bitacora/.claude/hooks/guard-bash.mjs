#!/usr/bin/env node
/**
 * guard-bash.mjs — Hook compartido para Claude Code (PreToolUse/Bash) y
 * Cursor (beforeShellExecution). Lee el JSON de stdin, bloquea comandos
 * destructivos con código de salida 2 y deja pasar el resto con 0.
 */
import fs from "node:fs";

function readStdin() {
  try {
    return fs.readFileSync(0, "utf8");
  } catch {
    return "";
  }
}

const raw = readStdin();
let input = {};
try {
  input = raw ? JSON.parse(raw) : {};
} catch {
  process.exit(0);
}

const command = String(input?.command ?? input?.tool_input?.command ?? "");
const BLOCKED = [
  { pattern: /\brm\s+-rf\b/i, reason: "rm -rf está bloqueado por el hook de seguridad" },
  { pattern: /\bgit\s+push\b.*--force\b/i, reason: "git push --force está bloqueado; usa --force-with-lease con permiso" },
  { pattern: /\bgit\s+reset\s+--hard\b/i, reason: "git reset --hard está bloqueado; pregunta antes de descartar cambios" },
];

for (const rule of BLOCKED) {
  if (rule.pattern.test(command)) {
    process.stderr.write(`Bloqueado: ${rule.reason}\n`);
    process.exit(2);
  }
}

process.exit(0);
