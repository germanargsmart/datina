# De dónde sale cada skill

Instaladas el 24 de diciembre de 2026 a pedido del autor, para guiones, placas y textos de redes. Cada carpeta es una copia sin cambios del repositorio de origen, con su licencia (MIT). Para actualizar una, se vuelve a copiar la carpeta del repositorio.

| Skill | Repositorio | Versión copiada |
|---|---|---|
| better-colors | jakubkrehel/skills | 2c72762 |
| content-strategy | coreyhaines31/marketingskills | 52e78c7 |
| copywriting | coreyhaines31/marketingskills | 52e78c7 |
| find-skills | vercel-labs/skills | cf40f6e |
| writing-for-agents | mattpocock/skills | 688f28b |
| using-superpowers y las otras 14 de su colección (brainstorming, systematic-debugging, writing-plans, executing-plans, test-driven-development, verification-before-completion, writing-skills, subagent-driven-development, dispatching-parallel-agents, requesting-code-review, receiving-code-review, using-git-worktrees, finishing-a-development-branch, diagnosing-superpowers) | obra/superpowers | 522986d |
| marca-datina | propia, armada el 24 de diciembre de 2026 desde `scripts/datina.css` y las reglas de diseño | |

- `writing-for-agents` es el nombre actual de `writing-great-skills` (el autor de la skill la renombró).
- De `content-strategy` y `copywriting` no se copió la carpeta `evals/`, que son las pruebas de la propia skill.
- `brand-guidelines` de anthropics/skills no se instaló: son los colores y las letras de la marca Anthropic (naranja, Poppins, Lora), no los de Datina.
- La colección de obra/superpowers está entera (pedido del autor). Varias proponen su propia forma de trabajar con ramas, pruebas y PR: donde chocan con `CLAUDE.md` o con `.claude/rules/`, se le consulta al autor con las dos opciones y cuál conviene (pedido suyo del 24 de diciembre de 2026). No se resuelve solo.
- `brainstorming` trae un servidor local opcional para mostrar bocetos en el navegador (`scripts/server.cjs`). Si se abre, su página pide un logo a primeradiant.com, que así se entera de que se usó. No se pide con la variable `SUPERPOWERS_DISABLE_TELEMETRY=1`. Nada de eso corre solo.
- `brand-guidelines` quedó reemplazada por `marca-datina`.
- El contexto de Datina que leen `copywriting` y `content-strategy` antes de escribir está en `.claude/product-marketing.md`.
