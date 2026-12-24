# Acervo Mário Ferreira dos Santos

> *"Podes perder até a tua última esperança, mas nunca deves perder a tua dignidade."*  
> — **Mário Ferreira dos Santos (1907 – 1968)**

Portal de pesquisa, preservação cultural e centro de estudos dedicado à vida e à obra de **Mário Ferreira dos Santos**, criador da **Filosofia Concreta**, da **Decadialética** e da **Mathesis Megiste**.

---

## 🏛️ Estrutura do Portal (Nuxt 4 + `nuxt-lite`)

O site é desenvolvido com **Nuxt 4 + Bun + TypeScript estrito** e compilado para HTML estático ultraleve com **[`nuxt-lite`](https://github.com/HelenoSalgado/nuxt-lite)** (runtime SPA de ~6 KB, CSS crítico inline e SEO otimizado), com deploy automático via **GitHub Actions** para o **GitHub Pages**:

- **`/` (Home Editorial):** Apresentação, pilares filosóficos, acesso rápido por módulo e obras/conferências em destaque.
- **`/biblioteca/` (74 obras, 131 arquivos):** Busca instantânea sem acentos, filtros por categoria e formato, ordenação, paginação progressiva e leitor de PDF em `<dialog>` nativo.
- **`/busca/`:** Pesquisa única em livros, aulas, dissertações e registros de imprensa.
- **`/fonoteca/` (90 Aulas):** Player histórico com controle de velocidade (`0.75x`–`2.0x`), volume, persistência em `localStorage` e **mini-player global contínuo** que permanece tocando durante a navegação entre páginas.
- **`/fortuna-critica/`:** Teses, dissertações, imprensa histórica e o ensaio completo *Mário Ferreira dos Santos e o Nosso Futuro* (`/mario-ferreira-dos-santos-e-o-nosso-futuro/`).
- **`/guia-estudos/`:** Roteiro pedagógico interativo em 4 níveis com abertura direta de PDFs e aulas.
- **`/cronologia/`:** Linha do tempo biográfica e intelectual (1907–1968).

---

## 💻 Desenvolvimento Web (`bun`)

```bash
# Instalar dependências
bun install

# Ambiente de desenvolvimento
bun run dev

# Checagem estrita de tipos, lint e testes Vitest
bun run typecheck
bun run lint
bun run test

# Gerar site estático otimizado em dist/ (Nuxt + nuxt-lite)
bun run generate
```

---

## 🛠️ Ferramental de Download & Gestão do Acervo (`uv`)

Os catálogos em `data/*.json` são a fonte única de verdade tanto para o site Nuxt quanto para a CLI Python de download offline (~3.5 GB):

```bash
# Sincronizar dependências Python
uv sync --extra dev

# Baixar amostra ou acervo completo
uv run python scripts/download_acervo.py --amostra 3
uv run python scripts/download_acervo.py --tipo all

# Validação de catálogos, testes, lint e tipagem estrita
uv run python scripts/validate_catalog.py
uv run pytest tests/ -v
uv run ruff check .
uv run mypy scripts/ tests/
```

---

## 🤝 Manutenção e Contato

- **Mantido por:** [heleno.dev](https://heleno.dev)
- **E-mail de Contato:** [contato@heleno.dev](mailto:contato@heleno.dev)
- **Licença:** Código sob licença [MIT](LICENSE). Os textos, conferências e obras intelectuais pertencem ao patrimônio cultural e intelectual de Mário Ferreira dos Santos e destinam-se ao livre estudo acadêmico e cultural.
