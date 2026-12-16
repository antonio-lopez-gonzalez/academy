# Curso Completo de Cursor y Claude Code

## Dominar las dos herramientas de programación con agentes, de cero a equipo

---

# 1. Objetivo

Actúa como un ingeniero que lleva años entregando software con agentes de código y que conoce
tanto el IDE como la terminal. El objetivo es crear **un curso completo de Cursor y Claude Code**
para quien **ya sabe programar** y quiere dominar las **herramientas** en su trabajo diario, no una
metodología de ciclo de vida.

El curso enseña el **por qué**:

- Un agente de código es un **bucle** (modelo + herramientas + contexto + permisos). Entender el
  bucle explica por qué a veces acierta, por qué se pierde y por qué cuesta lo que cuesta.
- El **contexto** es el presupuesto real: reglas, archivos abiertos, resultados de herramientas y
  conversación compiten por la ventana. Gestionarlo es la habilidad principal.
- Las **reglas** (`CLAUDE.md`, `AGENTS.md`, `.cursor/rules`) son contratos del repositorio, no
  deseos: deben ser breves, verificables y con ejemplos.
- Las **extensiones** (MCP, hooks, skills, comandos, subagentes) convierten al agente de un chat
  en una pieza del flujo del equipo: herramientas propias, puertas deterministas y conocimiento
  reutilizable.
- La **calidad no se delega**: el diff se revisa, los tests son el gate, los permisos son mínimos
  y el coste se mide.

El hilo conductor es **Bitácora**, una CLI de incidencias en Node.js y TypeScript sobre la que se
practica cada función: primero con Cursor, luego con Claude Code y finalmente con el kit completo
(`AGENTS.md`, `CLAUDE.md`, `.cursor/rules`, `.claude/`, hooks, skills, subagentes y un servidor MCP
propio).

> Stack fijado: **Node.js 22.18 LTS o superior** con TypeScript nativo (type stripping, sin paso de
> build ni dependencias externas), `node:test`, **Cursor** (IDE + CLI `agent`) y **Claude Code**
> (CLI). El proyecto `proyectos/bitacora` se ejecuta y se prueba sin API de IA ni suscripción.
>
> **Fecha de redacción y fuentes:** diciembre de 2026. Los conceptos y nombres de configuración se
> contrastaron con la documentación oficial de Cursor y de Claude Code (vía Context7) y con la
> especificación de MCP (`2026-07-28`). Cursor y Claude Code cambian con frecuencia: los detalles
> que cambian entre versiones se señalan en la lección correspondiente y nunca se fijan precios ni
> planes concretos.

---

# 2. Audiencia y requisitos previos

- **Saber programar** y usar una terminal.
- **Node.js 22.18+** (para ejecutar TypeScript nativo y `node --test`) y **Git**.
- Cuenta de **Cursor** y **Claude Code** instalado y autenticado para la práctica guiada con los
  agentes. No se exige plan de pago concreto: cuando una función dependa de un plan, se avisa.
- No se asume experiencia previa con ninguno de los dos. Se agradece haber visto agentes, RAG y
  MCP (`Aprende IA`) o ciclos de vida especificados (`Aprende SDD`), pero no es requisito.
- Disposición a **leer diffs** y a ejecutar tests; el curso no vende "vibe coding" sin control.

**Relación con otros cursos de la Academy:**

| Curso | Qué enseña | Relación con este curso |
|---|---|---|
| `Aprende IA` | Construir aplicaciones con LLMs: prompting, RAG, agentes, MCP, evals | Explica *cómo* funciona el modelo por dentro; aquí se usa el agente como herramienta. |
| `Aprende AI-DLC con Cursor y Claude` | Metodología AI-DLC: fases, etapas, gates, auditoría | Enseña *el proceso*; aquí se enseña *la herramienta* (Cursor y Claude Code) sin imponer AI-DLC. |
| **Aprende Cursor y Claude Code** | Dominio práctico de ambas herramientas y del kit compartido | Curso de herramientas, contexto, extensión, flujos, calidad y equipo. |

---

# 3. Hilo conductor: Bitácora

Un proyecto que crece con el curso:

1. **Una CLI**: `bitacora` gestiona incidencias (crear, listar, ver, cambiar estado, cerrar y
   calcular estadísticas) sobre un fichero JSON.
2. **Un paciente real**: cada flujo (TDD, refactor, debugging, revisión) se practica sobre el mismo
   código con tests que se ejecutan con `node --test`.
3. **Dos herramientas**: el mismo trabajo se compara en Cursor (IDE/Agent/CLI) y en Claude Code
   (terminal, modo plan, headless).
4. **Un kit de equipo**: reglas compartidas (`AGENTS.md`), reglas específicas (`.cursor/rules`,
   `CLAUDE.md`), permisos y hooks (`.claude/settings.json`, `.cursor/hooks.json`), skills,
   comandos, subagentes y MCP (`.cursor/mcp.json`, `.mcp.json`).
5. **Un servidor MCP propio**: la bitácora se expone como herramientas MCP (`list_issues`,
   `create_issue`, `issue_stats`) implementadas con Node.js sin dependencias externas.

El proyecto ejecutable vive en `proyectos/bitacora/` y se prueba con `node --test`; **no requiere
API de IA, red ni instalación de paquetes**.

---

# 4. Tecnologías

## Utilizar SIEMPRE

- **Node.js 22.18 LTS o superior** con módulos ESM y **TypeScript nativo** (solo sintaxis
  borrable: tipos, `import type`, `interface`; sin `enum` ni `namespace`).
- `node:test` y `node:assert/strict` para las pruebas.
- **Cursor** como IDE de referencia: Tab, Agent, referencias `@`, `.cursor/rules`, skills,
  Custom Modes, `.cursor/mcp.json`, hooks, CLI `agent` y agentes cloud cuando aplique.
- **Claude Code** como CLI de referencia: sesiones, modo plan, permisos, `CLAUDE.md`, memoria,
  `settings.json`, hooks, subagentes (`.claude/agents/`), comandos (`.claude/commands/`), skills
  (`.claude/skills/`), MCP por proyecto (`.mcp.json`), modo headless `-p` y checkpoints/rewind.
- **MCP** con transporte `stdio` y JSON-RPC 2.0 delimitado por saltos de línea; revisión de
  referencia `2026-07-28`.
- **Markdown** para reglas, skills, comandos y subagentes.
- **JSON** para configuración y para el almacén de la bitácora.

## No utilizar

- Dependencias externas en `proyectos/bitacora` (ni SDK de MCP, ni framework de CLI, ni `tsx`).
- Prometer autonomía total ni sustituir la revisión humana de diffs y tests.
- Enseñar a editar el código interno de Cursor o de Claude Code.
- Precios, cuotas o nombres de modelos concretos como verdades permanentes.
- Presentar AI-DLC como requisito de este curso ni repetir su metodología.

---

# 5. Forma de enseñar

Cada lección sigue EXACTAMENTE las 10 secciones del contrato Academy:

1. **Introducción** — qué, por qué existe, qué problema resuelve, cuándo se usa, errores típicos.
2. **Teoría** — con detalle, sin asumir el tema; comparaciones; el *por qué* de cada decisión.
3. **Ejemplo mínimo** — lo más pequeño posible, explicado línea a línea.
4. **Ejemplo real** — el mismo concepto aplicado a Bitácora o a un escenario profesional.
5. **Buenas prácticas** — qué hacer / qué evitar / por qué (tabla cuando aplique).
6. **Errores habituales** — ejemplo incorrecto, por qué está mal y la versión correcta.
7. **Ejercicio guiado** — paso a paso, resuelto al detalle, con verificación.
8. **Reto** — reto adicional **sin resolver** (solo pista).
9. **Resumen** — bullets + conceptos clave.
10. **Preguntas frecuentes** — FAQ (3–5 `<details>`).

## Reglas de contenido

- Distingue siempre **herramienta** (Cursor, Claude Code) de **concepto** (contexto, regla,
  hook, skill, subagente, MCP). Cuando algo difiera entre ambas, dilo explícitamente y muestra los
  dos caminos.
- No inventes flags, rutas ni subcomandos: contrasta con la documentación oficial y, si algo es
  específico de una versión o plan, márcalo con un callout.
- Los diagramas de flujo se dibujan en ASCII.
- El reto nunca se resuelve en el HTML.
- Los ejemplos de código del proyecto se ejecutan con Node.js 22.18+ sin instalar nada.

---

# 6. Multiplataforma

- **Windows:** PowerShell para comandos de shell y rutas con `\` cuando aplique; los ejemplos usan
  `/` como separador canónico.
- **macOS / Linux / WSL:** bash.
- Node.js 22.18+ se ejecuta en las tres plataformas; `proyectos/bitacora` no tiene scripts nativos.
- Cuando un comando difiera (variables de entorno, permisos, rutas de configuración del usuario),
  se muestra el equivalente de PowerShell con un callout.

---

# 7. Índice del curso

## Módulo 0 — Modelo mental
- **01-agente-de-codigo.html** — Agente de código frente a autocompletado.
- **02-contexto-tokens-y-coste.html** — Contexto, tokens y coste.
- **03-permisos-y-confianza.html** — Permisos, sandbox y confianza.
- **04-mapa-cursor-vs-claude-code.html** — Mapa: Cursor frente a Claude Code.

## Módulo 1 — Cursor
- **01-tab-y-edicion.html** — Tab y edición asistida.
- **02-agent-y-referencias.html** — Agent y referencias `@`.
- **03-skills-y-custom-modes.html** — Skills y Custom Modes.
- **04-cli-modelos-y-agentes-cloud.html** — CLI, modelos y agentes cloud.

## Módulo 2 — Claude Code
- **01-instalacion-y-sesiones.html** — Instalación, autenticación y sesiones.
- **02-modo-plan-y-permisos.html** — Modo plan y permisos.
- **03-headless-y-sesiones-reanudables.html** — Headless: `-p`, `--continue` y salida estructurada.
- **04-checkpoints-e-ide.html** — Checkpoints, rewind e integración con el IDE.

## Módulo 3 — Contexto y reglas
- **01-claude-md-y-memoria.html** — `CLAUDE.md` y memoria del proyecto.
- **02-agents-md-y-cursor-rules.html** — `AGENTS.md` y `.cursor/rules`.
- **03-settings-e-ignore.html** — `settings.json`, permisos y `.cursorignore`.
- **04-reglas-que-funcionan.html** — Reglas que de verdad funcionan.

## Módulo 4 — Extensión
- **01-mcp-en-ambos.html** — MCP en Cursor y Claude Code.
- **02-hooks.html** — Hooks en ambos entornos.
- **03-skills-y-slash-commands.html** — Skills y comandos de barra.
- **04-subagentes-y-delegacion.html** — Subagentes y delegación.

## Módulo 5 — Flujos reales
- **01-feature-con-tdd.html** — Feature con TDD asistido.
- **02-refactor-por-pasos.html** — Refactor grande por pasos.
- **03-debugging-con-logs.html** — Debugging con logs y reproducción.
- **04-revision-de-codigo-y-prs.html** — Revisión de código y PRs.

## Módulo 6 — Git y equipo
- **01-commits-diffs-y-worktrees.html** — Commits, diffs y worktrees.
- **02-kit-compartido.html** — El kit compartido del equipo.
- **03-ci-y-agentes-cloud.html** — CI con GitHub Actions y agentes cloud.
- **04-secretos-y-limites.html** — Secretos, datos y límites.

## Módulo 7 — Control y calidad
- **01-diffs-y-tests-como-gate.html** — Diffs y tests como gate.
- **02-sandbox-y-permisos-minimos.html** — Sandbox y permisos mínimos.
- **03-coste-y-latencia.html** — Medir coste y latencia.
- **04-cuando-parar-al-agente.html** — Cuándo parar al agente.

## Módulo 8 — Proyecto final
- **01-bitacora-end-to-end.html** — Bitácora de punta a punta.
- **02-servidor-mcp-propio.html** — Servidor MCP propio para la bitácora.
- **03-kit-completo-del-equipo.html** — Kit completo del equipo.
- **04-retrospectiva-y-endurecimiento.html** — Retrospectiva y endurecimiento.

---

# 8. Estructura del curso

```text
Aprende Cursor y Claude Code/
├── spec.md
├── AGENTS.md
├── package.json
├── pnpm-workspace.yaml
├── .gitattributes
├── scripts/serve-web.mjs
├── proyectos/bitacora/          ← CLI + servidor MCP + kit de equipo
└── web/
    ├── index.html
    ├── assets/{css,js,fonts,favicon.svg}
    ├── modulos/XX-slug/NN-leccion.html   (9 módulos × 4 = 36 lecciones)
    ├── recursos/{cheatsheet,glosario,faq}.html
    └── descargas/Aprende-Cursor-y-Claude-Code.zip
```

El mapa de navegación es `web/assets/js/course-data.js`. Las 36 lecciones usan las 10 secciones
del contrato Academy y la clave de tema `curcc-theme`.

---

# 9. Formato de entrega

- Web estática en `web/` (HTML + CSS + JS vanilla, sin Markdown y sin build) con el chrome común
  de la Academy.
- Los tres scripts en cada lección: `course-data.js`, `highlight.js`, `site.js`, con
  `window.SITE_BASE` correcto (`./`, `../`, `../../`).
- Proyecto ejecutable en `proyectos/bitacora/` con su README y su `.gitignore`; ZIP descargable en
  `web/descargas/Aprende-Cursor-y-Claude-Code.zip`, generado con `node tools/build-zips.mjs`.

---

# 10. Diseño

- **Identidad propia:** acento lima `#A3E635` (Cursor/tooling) con acento cálido `#D97757`
  (Claude) sobre papel azul oscuro. No reutiliza la paleta de `Aprende AI-DLC con Cursor y Claude`
  (índigo) ni de `Aprende IA` (violeta) ni de `Aprende Rust` (naranja).
- **Firma de portada:** una consola partida `cursor / claude` que alterna una petición de plan, la
  ejecución de tests y una edición de Agent sobre `bitacora`, con `buildRepl` propio en `site.js`.
- **Favicon y topbar:** dos carets (`>` `>`) en lima y blanco cálido sobre cuadrado oscuro.
- Tema oscuro por defecto, toggle a claro, respeto de `prefers-reduced-motion`. La firma de portada
  muestra la sesión completa de golpe cuando el usuario pide menos movimiento.
- Claves de `localStorage`: `curcc-theme` y `curcc-progress`.
- Puerto del servidor local: `3095`.

---

# 11. Convenciones

1. Español en contenido, comentarios y UI; inglés en identificadores y comandos.
2. Las 10 secciones siempre en orden y con los `id` exactos del contrato.
3. Un reto por lección, nunca resuelto en el HTML (solo `.challenge` con pista).
4. Enlaces relativos entre lecciones; todo archivo enlazado existe.
5. Callouts compartidos (`callout--why|tip|note|warning|analogy`), tablas, `ol.steps`, `.faq`,
   `pre > code.language-*`, `dl.glossary`.
6. No duplicar skills de la Academy dentro del curso.

---

# 12. Documentación actualizada

Antes de afirmar una API, flag, ruta o comportamiento de Cursor, Claude Code o MCP, se consulta la
documentación oficial vía Context7 o la especificación pública. Las afirmaciones dependientes de
versión o de plan se marcan con un callout `callout--warning`. El stack del proyecto (Node.js
22.18+, TypeScript nativo, `node:test`, JSON-RPC propio) está verificado y no requiere red.

---

# 13. Portada del curso

- `web/index.html` con hero, eyebrow, firma de consola (`data-repl`), lead, botones
  (`Empezar el curso`, `Ver el índice completo`, `Cheatsheet`, `Descargar código (.zip)`),
  estadísticas `#home-stats`, callouts "Cómo funciona" e índice `#module-list`.
- Referencia de chrome: `Aprende MinIO/` y `Aprende AI-DLC con Cursor y Claude/`.
- La tarjeta de la portada general (`Academy/index.html`) enlaza a
  `Aprende Cursor y Claude Code/web/index.html`, con `data-key="curcc"`, `data-lessons="36"` y
  `--brand:#A3E635`.

---

# 14. Checklist de fases

- [x] **Fase 0 — Spec y AGENTS**: `spec.md` y `AGENTS.md` del curso.
- [x] **Fase 1 — Scaffold**: `package.json`, `pnpm-workspace.yaml`, `.gitattributes`,
  `scripts/serve-web.mjs`, `web/assets/` re-tematizado, `favicon.svg` y portada.
- [x] **Fase 2 — Lecciones**: 9 módulos × 4 = 36 lecciones y `course-data.js`.
- [x] **Fase 3 — Recursos**: `cheatsheet.html`, `glosario.html` y `faq.html`.
- [x] **Fase 4 — Proyecto**: `proyectos/bitacora/` (CLI, dominio, servidor MCP, kit de equipo,
  tests) y ZIP de descarga.
- [x] **Fase 5 — Registro en la Academy**: tarjeta, totales, filas en `specs.md` y `README.md`.
- [x] **Verificación**: `verify.mjs` a 0 errores, `node --check`, HTTP 200, tests del proyecto y
  tarjeta correcta.

---

# 15. Reglas importantes

1. No contradigas esta spec ni el contrato general (`Academy/specs.md`).
2. No reescribas la spec al implementar; implementa.
3. El reto nunca se resuelve en el HTML.
4. Diferencia lo que es Cursor de lo que es Claude Code y marca lo que depende de versión o plan.
5. El proyecto `bitacora` no usa dependencias externas ni red.
6. Claves `curcc-theme` / `curcc-progress`; puerto `3095`.
