# Bitácora

CLI de incidencias y servidor MCP de ejemplo del curso **Aprende Cursor y Claude Code**.
Node.js 22.18+ con TypeScript nativo: **sin dependencias externas, sin build y sin red**.

## Requisitos

- Node.js 22.18 o superior (`node --version`).

## Uso de la CLI

```bash
node src/cli.ts add "Corregir parser" --priority high --tag cli --notes "Revisar argumentos"
node src/cli.ts list --status open
node src/cli.ts show 1
node src/cli.ts start 1
node src/cli.ts close 1
node src/cli.ts reopen 1
node src/cli.ts stats
node src/cli.ts list --priority high --tag cli --search parser
```

Por defecto guarda en `data/bitacora.json`; usa `--data <ruta>` para cambiar el archivo:

```bash
node src/cli.ts --data .tmp/bitacora.json list
```

Comandos: `add`, `list`, `show`, `start`, `close`, `reopen`, `stats`, `help`.
Transiciones permitidas: `open → in_progress | closed`, `in_progress → open | closed`, `closed → open`.

## Servidor MCP

```bash
node src/mcp-server.ts --data data/bitacora.json
```

Habla JSON-RPC 2.0 por `stdio`, un mensaje por línea (revisión de referencia de MCP
`2026-07-28`). Implementa `initialize`, `ping`, `tools/list` y `tools/call` sin SDK:

| Herramienta | Argumentos | Resultado |
|---|---|---|
| `list_issues` | `status`, `priority`, `tag`, `query` (opcionales) | `{ issues: [...] }` |
| `create_issue` | `title` (obligatorio), `priority`, `tags`, `notes` | `{ issue: {...} }` |
| `issue_stats` | ninguno | `{ total, byStatus, byPriority }` |

Los errores de protocolo son errores JSON-RPC (`-32601`, `-32602`); los errores de una
herramienta vuelven como resultado con `isError: true` y un mensaje en español.

Configuración incluida en el repo:

- Claude Code: `.mcp.json` (ámbito de proyecto).
- Cursor: `.cursor/mcp.json` (con `${workspaceFolder}`).

## Tests

```bash
node --test test/domain.test.ts test/cli.test.ts test/mcp.test.ts
```

- `domain.test.ts`: reglas de negocio (ids, etiquetas, filtros, transiciones, estadísticas).
- `cli.test.ts`: proceso real de la CLI sobre un archivo temporal.
- `mcp.test.ts`: proceso real del servidor MCP por stdio.

## Kit de equipo incluido

| Archivo | Para qué sirve |
|---|---|
| `AGENTS.md` | Reglas comunes del repositorio. |
| `CLAUDE.md` | Reglas de Claude Code; importa `@AGENTS.md` y añade lo específico. |
| `.claude/settings.json` | Permisos allow/deny y hook `PreToolUse` sobre Bash. |
| `.claude/hooks/guard-bash.mjs` | Hook compartido que bloquea `rm -rf`, `git push --force` y `git reset --hard`. |
| `.claude/agents/code-reviewer.md` | Subagente de revisión (solo lectura). |
| `.claude/commands/revisar.md` | Slash command `/revisar`. |
| `.claude/skills/issue-triage/SKILL.md` | Skill de triage de incidencias. |
| `.mcp.json` | Servidor MCP de Bitácora para Claude Code. |
| `.cursor/rules/00-proyecto.mdc` | Regla base (`alwaysApply: true`). |
| `.cursor/rules/10-tests.mdc` | Regla de tests por `globs`. |
| `.cursor/mcp.json` | Servidor MCP de Bitácora para Cursor. |
| `.cursor/hooks.json` | Hook `beforeShellExecution` con el mismo guard. |
| `.cursorignore` | `.env`, `data/`, artefactos y logs fuera del contexto. |

## Estructura

```text
src/
  domain.ts        reglas de negocio puras
  store.ts         persistencia JSON
  cli.ts           interfaz de línea de comandos
  mcp-server.ts    servidor MCP por stdio
test/
  domain.test.ts
  cli.test.ts
  mcp.test.ts
```

> Proyecto didáctico del curso. Para producción, valora el SDK oficial de MCP, un
> `tsconfig.json` con comprobación de tipos y un almacén con concurrencia segura.
