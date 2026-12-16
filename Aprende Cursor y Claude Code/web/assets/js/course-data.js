/**
 * course-data.js — MAPA COMPLETO DEL CURSO CURSOR Y CLAUDE CODE
 *
 * Única fuente de verdad para:
 *  - el sidebar (árbol de módulos y lecciones)
 *  - la navegación anterior / siguiente
 *  - el índice de la portada
 *  - el cálculo de progreso
 *
 * Cada lección apunta a un archivo HTML real dentro de web/modulos/.
 * Si añades o renombras una lección, edita SOLO este archivo.
 */
window.COURSE = {
  title: "Aprende Cursor y Claude Code",
  subtitle: "Dominar las dos herramientas de programación con agentes, de cero a equipo",

  resources: [
    { file: "recursos/cheatsheet.html", title: "Cheatsheet de Cursor y Claude Code" },
    { file: "recursos/glosario.html", title: "Glosario de términos" },
    { file: "recursos/faq.html", title: "FAQ general del curso" },
  ],

  modules: [
    /* ============================================================ MÓDULO 0 */
    {
      id: "00",
      dir: "modulos/00-fundamentos",
      title: "Modelo mental",
      description: "El bucle del agente, contexto, coste, permisos y el mapa de Cursor frente a Claude Code.",
      lessons: [
        { file: "01-agente-de-codigo.html", title: "Agente de código frente a autocompletado", minutes: 30 },
        { file: "02-contexto-tokens-y-coste.html", title: "Contexto, tokens y coste", minutes: 35 },
        { file: "03-permisos-y-confianza.html", title: "Permisos, sandbox y confianza", minutes: 30 },
        { file: "04-mapa-cursor-vs-claude-code.html", title: "Mapa: Cursor frente a Claude Code", minutes: 35 },
      ],
    },
    /* ============================================================ MÓDULO 1 */
    {
      id: "01",
      dir: "modulos/01-cursor",
      title: "Cursor",
      description: "Tab, Agent, referencias @, skills, Custom Modes, CLI y agentes cloud.",
      lessons: [
        { file: "01-tab-y-edicion.html", title: "Tab y edición asistida", minutes: 30 },
        { file: "02-agent-y-referencias.html", title: "Agent y referencias @", minutes: 35 },
        { file: "03-skills-y-custom-modes.html", title: "Skills y Custom Modes", minutes: 35 },
        { file: "04-cli-modelos-y-agentes-cloud.html", title: "CLI, modelos y agentes cloud", minutes: 35 },
      ],
    },
    /* ============================================================ MÓDULO 2 */
    {
      id: "02",
      dir: "modulos/02-claude-code",
      title: "Claude Code",
      description: "Instalación, sesiones, modo plan, permisos, headless, checkpoints e integración con el IDE.",
      lessons: [
        { file: "01-instalacion-y-sesiones.html", title: "Instalación, autenticación y sesiones", minutes: 30 },
        { file: "02-modo-plan-y-permisos.html", title: "Modo plan y permisos", minutes: 35 },
        { file: "03-headless-y-sesiones-reanudables.html", title: "Headless: -p, --continue y salida estructurada", minutes: 35 },
        { file: "04-checkpoints-e-ide.html", title: "Checkpoints, rewind e integración con el IDE", minutes: 35 },
      ],
    },
    /* ============================================================ MÓDULO 3 */
    {
      id: "03",
      dir: "modulos/03-contexto-y-reglas",
      title: "Contexto y reglas",
      description: "CLAUDE.md, memoria, AGENTS.md, .cursor/rules, settings, .cursorignore y reglas eficaces.",
      lessons: [
        { file: "01-claude-md-y-memoria.html", title: "CLAUDE.md y memoria del proyecto", minutes: 35 },
        { file: "02-agents-md-y-cursor-rules.html", title: "AGENTS.md y .cursor/rules", minutes: 35 },
        { file: "03-settings-e-ignore.html", title: "settings.json, permisos y .cursorignore", minutes: 35 },
        { file: "04-reglas-que-funcionan.html", title: "Reglas que de verdad funcionan", minutes: 35 },
      ],
    },
    /* ============================================================ MÓDULO 4 */
    {
      id: "04",
      dir: "modulos/04-extension",
      title: "Extensión",
      description: "MCP, hooks, skills, comandos de barra, subagentes y delegación en ambos entornos.",
      lessons: [
        { file: "01-mcp-en-ambos.html", title: "MCP en Cursor y Claude Code", minutes: 40 },
        { file: "02-hooks.html", title: "Hooks en ambos entornos", minutes: 40 },
        { file: "03-skills-y-slash-commands.html", title: "Skills y comandos de barra", minutes: 35 },
        { file: "04-subagentes-y-delegacion.html", title: "Subagentes y delegación", minutes: 35 },
      ],
    },
    /* ============================================================ MÓDULO 5 */
    {
      id: "05",
      dir: "modulos/05-flujos-reales",
      title: "Flujos reales",
      description: "TDD asistido, refactors grandes, debugging con logs y revisión de código y PRs.",
      lessons: [
        { file: "01-feature-con-tdd.html", title: "Feature con TDD asistido", minutes: 40 },
        { file: "02-refactor-por-pasos.html", title: "Refactor grande por pasos", minutes: 40 },
        { file: "03-debugging-con-logs.html", title: "Debugging con logs y reproducción", minutes: 40 },
        { file: "04-revision-de-codigo-y-prs.html", title: "Revisión de código y PRs", minutes: 35 },
      ],
    },
    /* ============================================================ MÓDULO 6 */
    {
      id: "06",
      dir: "modulos/06-git-y-equipo",
      title: "Git y equipo",
      description: "Commits, diffs, worktrees, kit compartido, CI con agentes cloud, secretos y límites.",
      lessons: [
        { file: "01-commits-diffs-y-worktrees.html", title: "Commits, diffs y worktrees", minutes: 35 },
        { file: "02-kit-compartido.html", title: "El kit compartido del equipo", minutes: 35 },
        { file: "03-ci-y-agentes-cloud.html", title: "CI con GitHub Actions y agentes cloud", minutes: 40 },
        { file: "04-secretos-y-limites.html", title: "Secretos, datos y límites", minutes: 35 },
      ],
    },
    /* ============================================================ MÓDULO 7 */
    {
      id: "07",
      dir: "modulos/07-control-y-calidad",
      title: "Control y calidad",
      description: "Diffs y tests como gate, sandbox, permisos mínimos, coste, latencia y cuándo parar.",
      lessons: [
        { file: "01-diffs-y-tests-como-gate.html", title: "Diffs y tests como gate", minutes: 35 },
        { file: "02-sandbox-y-permisos-minimos.html", title: "Sandbox y permisos mínimos", minutes: 35 },
        { file: "03-coste-y-latencia.html", title: "Medir coste y latencia", minutes: 30 },
        { file: "04-cuando-parar-al-agente.html", title: "Cuándo parar al agente", minutes: 30 },
      ],
    },
    /* ============================================================ MÓDULO 8 */
    {
      id: "08",
      dir: "modulos/08-proyecto-final",
      title: "Proyecto final",
      description: "Bitácora end-to-end, servidor MCP propio, kit completo del equipo y retrospectiva.",
      lessons: [
        { file: "01-bitacora-end-to-end.html", title: "Bitácora de punta a punta", minutes: 45, project: true },
        { file: "02-servidor-mcp-propio.html", title: "Servidor MCP propio para la bitácora", minutes: 45, project: true },
        { file: "03-kit-completo-del-equipo.html", title: "Kit completo del equipo", minutes: 40, project: true },
        { file: "04-retrospectiva-y-endurecimiento.html", title: "Retrospectiva y endurecimiento", minutes: 35, project: true },
      ],
    },
  ],
};
