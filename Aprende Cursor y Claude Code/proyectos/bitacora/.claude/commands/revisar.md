---
description: Revisa los cambios actuales de Bitácora y propone mejoras priorizadas
---

Revisa los cambios sin commitear de este repositorio como si fueras un revisor senior.

Alcance: $ARGUMENTS

Pasos:

1. Lee `AGENTS.md` y ejecuta `git status --short` y `git diff` (sin modificar nada).
2. Si hay archivos nuevos sin trackear, léelos con Read.
3. Comprueba lógica, errores no controlados, contratos de la CLI y de MCP, y tests ausentes.
4. Ejecuta los tests con `node --test test/domain.test.ts test/cli.test.ts test/mcp.test.ts`
   y resume el resultado real.
5. Devuelve los hallazgos en español agrupados en **Bloqueante**, **Importante** y
   **Sugerencia**, citando archivo y línea. No edites archivos en este comando.
