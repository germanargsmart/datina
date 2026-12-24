# De dónde sale cada skill

Instaladas el 24 de diciembre de 2026 a pedido del autor, para guiones, placas y textos de redes. Cada carpeta es una copia sin cambios del repositorio de origen, con su licencia (MIT). Para actualizar una, se vuelve a copiar la carpeta del repositorio.

| Skill | Repositorio | Versión copiada |
|---|---|---|
| better-colors | jakubkrehel/skills | 2c72762 |
| content-strategy | coreyhaines31/marketingskills | 52e78c7 |
| copywriting | coreyhaines31/marketingskills | 52e78c7 |
| find-skills | vercel-labs/skills | cf40f6e |
| writing-for-agents | mattpocock/skills | 688f28b |
| using-superpowers | obra/superpowers | 522986d |

- `writing-for-agents` es el nombre actual de `writing-great-skills` (el autor de la skill la renombró).
- De `content-strategy` y `copywriting` no se copió la carpeta `evals/`, que son las pruebas de la propia skill.
- `brand-guidelines` de anthropics/skills no se instaló: son los colores y las letras de la marca Anthropic (naranja, Poppins, Lora), no los de Datina. La marca de Datina está en `.claude/rules/visualizaciones.md` y en `:root` de `scripts/datina.css`.
- `using-superpowers` nombra otras skills de su colección (brainstorming, systematic-debugging) que no están instaladas. `CLAUDE.md` y las reglas de `.claude/rules/` van primero, como dice la propia skill.
- El contexto de Datina que leen `copywriting` y `content-strategy` antes de escribir está en `.claude/product-marketing.md`.
