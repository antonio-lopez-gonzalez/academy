@AGENTS.md

# Claude Code — reglas específicas de Bitácora

- Empieza en **modo plan** si la tarea toca más de un archivo o no está claro el alcance.
- Usa el subagente `code-reviewer` antes de dar por terminada una tarea que toque `src/`.
- Ejecuta los tests con `node --test test/domain.test.ts test/cli.test.ts test/mcp.test.ts`
  y pega la salida real; no afirmes que pasan sin ejecutarlos.
- No edites archivos de `data/` ni `.env`; están fuera del trabajo del agente.
- Los hooks de `.claude/settings.json` bloquean comandos destructivos: no intentes rodearlos.
- Cuando cambies la salida de la CLI, actualiza `README.md` y los tests en la misma tarea.
- Para triage de incidencias usa la skill `issue-triage` (`.claude/skills/issue-triage/SKILL.md`).
