---
name: issue-triage
description: Clasifica y prioriza incidencias de Bitácora usando su CLI. Úsala cuando pidan triage, priorizar el backlog o decidir qué atender primero.
---

# Triage de incidencias de Bitácora

Proceso para revisar el backlog y recomendar el siguiente trabajo, sin tocar código.

1. Ejecuta `node src/cli.ts list --status open` y `node src/cli.ts stats` para ver el estado real.
2. Detecta duplicados o títulos ambiguos (no los cierres tú: propón el cambio).
3. Propón una prioridad (`low`, `medium`, `high`) para cada incidencia abierta usando este criterio:
   - `high`: rompe un comando existente, pierde datos o bloquea a otro trabajo.
   - `medium`: mejora clara con alcance acotado y tests posibles.
   - `low`: documentación, limpieza o idea sin urgencia.
4. Presenta una tabla en español con id, título, prioridad propuesta y motivo (una línea).
5. Termina con la incidencia recomendada para empezar y los tests que habría que escribir primero.
