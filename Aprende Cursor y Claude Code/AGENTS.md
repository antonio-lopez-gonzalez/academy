# Aprende Cursor y Claude Code — instrucciones para agentes

Este `AGENTS.md` es un **puntero corto**. La fuente de verdad del curso es **`spec.md`** (mismo directorio). Léelo entero antes de tocar nada.

Las skills están **centralizadas en la raíz de la Academy** (`Academy/.agents/skills/`). Desde este directorio: `../.agents/skills/`.

## Orden de lectura obligatorio

1. `spec.md` — spec del curso (herramientas, temario, proyecto Bitácora, diseño).
2. `../.agents/skills/academy-course/SKILL.md` — mecánica de la web.
3. `../.agents/skills/academy-verify/SKILL.md` — verificación.
4. `../.agents/skills/documentation/SKILL.md` — contrastar Cursor, Claude Code y MCP vía Context7 antes de afirmar flags, rutas o versiones.
5. `../.agents/skills/frontend-design/SKILL.md` — identidad visual propia.

Referencia de chrome (estilos/scripts): `Aprende MinIO/`, `Aprende AI-DLC con Cursor y Claude/`.

## Reglas

- No contradigas `spec.md`. Si choca con una skill, gana la spec.
- Lecciones en HTML hecho a mano. `course-data.js` es la única fuente de navegación.
- Contenido y UI en español; comandos e identificadores en inglés.
- Diferencia siempre **herramienta** (Cursor, Claude Code) de **concepto** (contexto, regla, hook, skill, MCP).
- No inventes flags, rutas ni subcomandos; marca lo dependiente de versión o plan con un callout.
- El reto nunca se resuelve en el HTML.
- Claves de localStorage: `curcc-theme`, `curcc-progress`. Puerto: `3095`.
- El proyecto `proyectos/bitacora/` se ejecuta y prueba con Node.js 22.18+ y `node --test`, sin dependencias externas ni red.
- Verifica: `node .agents/skills/academy-verify/scripts/verify.mjs "Aprende Cursor y Claude Code"`, `node --check`, HTTP 200, tests del proyecto y tarjeta en `Academy/index.html`.
