# AGENTS.md — Bitácora

Reglas comunes para cualquier agente que trabaje en este repositorio (Cursor, Claude Code u otros).

## Comandos

- Tests: `node --test test/domain.test.ts test/cli.test.ts test/mcp.test.ts`
- CLI: `node src/cli.ts <comando>` (`add`, `list`, `show`, `start`, `close`, `reopen`, `stats`, `help`)
- Servidor MCP: `node src/mcp-server.ts --data data/bitacora.json`

## Mapa del proyecto

- `src/domain.ts`: reglas de negocio puras (incidencias, filtros, transiciones, estadísticas).
- `src/store.ts`: lectura y escritura del JSON en disco.
- `src/cli.ts`: parser de argumentos y salida por stdout/stderr.
- `src/mcp-server.ts`: servidor MCP por stdio (JSON-RPC 2.0, un mensaje por línea).
- `test/*.test.ts`: pruebas con `node:test` y `node:assert/strict`.

## Convenciones

- Node.js 22.18+ y TypeScript nativo (type stripping): **sin dependencias externas**, sin paso de build.
- Usa solo sintaxis borrable: tipos, `interface` e `import type`. Nada de `enum`, `namespace` ni parameter properties.
- Textos de cara al usuario (CLI, errores, README) en **español**; identificadores y comandos en **inglés**.
- Los errores de dominio se lanzan con `Error` y mensajes claros; la CLI los escribe en `stderr` y sale con código 1.
- No edites `data/*.json` a mano: es estado generado por la CLI o por MCP.
- No cambies los nombres ni el esquema de las herramientas MCP (`list_issues`, `create_issue`, `issue_stats`).
- No añadas dependencias a `package.json`. Si un test falla, arréglalo antes de terminar.
