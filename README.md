# Acervo Mário Ferreira dos Santos

> *"Podes perder até a tua última esperança, mas nunca deves perder a tua dignidade."*  
> — **Mário Ferreira dos Santos (1907 – 1968)**

Portal de pesquisa, preservação cultural e centro de estudos dedicado à vida e à obra de **Mário Ferreira dos Santos**, um dos maiores e mais fecundos filósofos das Américas, criador da **Filosofia Concreta**, da **Decadialética** e da **Mathesis Megiste**.

---

## 🏛️ O que compõe o Acervo

- **📚 Mais de 130 Volumes Escritos (PDFs & E-books):**
  - A monumental *Enciclopédia de Ciências Filosóficas e Sociais* (composta por mais de 50 tomos);
  - Tratados de Alta Metafísica: *A Sabedoria dos Princípios*, *A Sabedoria das Leis Eternas*, *Filosofia Concreta*, *Tratado de Simbólica*, *Pitágoras e o Tema do Número*;
  - Tratados de Lógica e Dialética: *Métodos Lógicos e Dialéticos* (Vols. I a III), *Lógica e Dialética*, *Teoria Geral das Tensões*;
  - Ensaios Sociopolíticos, Teológicos e Culturais: *Invasão Vertical dos Bárbaros*, *Filosofia da Crise*, *O Homem perante o Infinito*;
  - Traduções e Comentários Clássicos: Aristóteles (*Das Categorias*), Porfírio (*Isagoge*), Platão (*Protágoras*), Pitágoras e Friedrich Nietzsche (*Zaratustra*, *Além do Bem e do Mal*).
- **🎙️ Fonoteca Histórica (90 Aulas & Palestras Gravadas):**
  - Mais de 90 fitas gravadas da voz autêntica do filósofo ministrando aulas em sua residência na Vila Olímpia (SP) e em centros de estudos (décadas de 1950/60);
  - As 32 *Conferências Temáticas Numeradas* (`MFS01` a `MFS32`), incluindo temas como Abstração e Metafísica, Infinito, Filosofia Especulativa e a histórica entrevista ao Pe. Stanislavs Ladusãns;
  - Cursos completos de *Mathesis Megiste* (aulas 72 a 112), *Dialética Concreta*, *Psicologia* e *Economia Moderna*.
- **🎓 Fortuna Crítica & Hemeroteca:**
  - Teses de doutorado e dissertações de mestrado universitárias (USP, Mackenzie, PUC-SP, UFSC, UFPB, UFPE);
  - Artigos históricos de periódicos de época (*Folha da Manhã*, *Diário de Notícias*);
  - Ensaio crítico de Olavo de Carvalho (*Mário Ferreira dos Santos e o Nosso Futuro*, revista *Dicta & Contradicta*, 2009).
- **🧭 Roteiro Formativo de Estudos:**
  - Guia pedagógico estruturado em quatro níveis graduais de aprendizagem, desde a introdução propedêutica até a contemplação metafísica do ser.

---

## 💻 Recursos da Interface Web

- **Busca Instantânea & Filtros Temáticos:** Localize qualquer livro por título, tomo ou categoria em tempo real.
- **Player de Áudio Contínuo:** Ouça as conferências históricas diretamente no navegador com controle de velocidade ajustável (0.75x, 1x, 1.25x, 1.5x e 2.0x), barra de seek e persistência.
- **Leitor de Documentos Embutido:** Leia qualquer obra no navegador sem sair do portal, com botão para download direto.
- **Modo Escuro / Modo Claro:** Alternância suave com preservação de preferência no `localStorage`.
- **100% Compatível com GitHub Pages:** Desenvolvido em Vanilla JS modular e CSS clássico com caminhos relativos robustos.

---

## 🛠️ Ferramental de Download & Gestão (`uv`)

O acervo totaliza mais de **3.5 GB** de materiais digitalizados. Para respeitar os limites do Git sem abrir mão de permitir o estudo offline, disponibilizamos ferramentas de linha de comando desenvolvidas em Python (com tipagem estrita) e gerenciadas via `uv`.

### 1. Pré-requisitos
Certifique-se de ter o [uv](https://github.com/astral-sh/uv) instalado no seu sistema (no Arch Linux: `pacman -S uv` ou `curl -LsSf https://astral.sh/uv/install.sh | sh`).

```bash
# Sincronizar o ambiente virtual e dependências de desenvolvimento
uv sync --extra dev
```

### 2. Download do Acervo Local

Você pode baixar os livros e áudios de forma seletiva para as pastas `acervo/pdfs/` e `acervo/audios/`:

```bash
# Baixar uma amostra rápida para teste (ex: 3 itens)
uv run python scripts/download_acervo.py --amostra 3

# Baixar apenas os Livros e Textos em PDF
uv run python scripts/download_acervo.py --tipo pdf

# Baixar apenas os Áudios das Aulas em MP3
uv run python scripts/download_acervo.py --tipo audio

# Filtrar por categoria específica (ex: mathesis-megiste, filosofia-concreta)
uv run python scripts/download_acervo.py --categoria mathesis-megiste

# Baixar todo o acervo completo (3.5 GB)
uv run python scripts/download_acervo.py --tipo all
```

### 3. Validação de Integridade e Testes Automatizados

O projeto conta com suíte de testes unitários (`pytest`), validação estrita de tipos (`mypy`) e formatação/linting (`ruff`):

```bash
# Executar a validação dos catálogos JSON
uv run python scripts/validate_catalog.py

# Verificar disponibilidade das URLs remotas (amostra de 5 links)
uv run python scripts/check_media_links.py --sample 5

# Executar a suíte de testes com pytest
uv run pytest tests/ -v

# Verificar conformidade com o linter ruff
uv run ruff check .

# Checagem de tipagem estrita com mypy
uv run mypy scripts/
```

---

## 📂 Arquitetura do Repositório

```
acervo-mario-ferreira/
├── pyproject.toml              # Configuração uv e dependências
├── data/                       # Camada de Dados (JSONs tipados)
│   ├── obras.json              # 131 livros catalogados com metadados
│   ├── audios.json             # 90 conferências históricas catalogadas
│   ├── artigos_teses.json      # Teses universitárias e fortuna crítica
│   ├── jornais.json            # Imprensa histórica e debates
│   ├── cronologia.json         # Linha do tempo biográfica
│   └── guia_estudos.json       # Trilha de aprendizagem em 4 níveis
├── scripts/                    # Utilitários de automação em Python
│   ├── download_acervo.py      # CLI profissional para download local
│   ├── build_catalog.py        # Gerador dos catálogos canônicos
│   ├── validate_catalog.py     # Validador de consistência dos dados
│   └── check_media_links.py    # Testador de saúde das URLs remotas
├── tests/                      # Suíte de testes automatizados (pytest)
│   ├── test_catalog_schema.py
│   ├── test_downloader.py
│   └── test_audio_metadata.py
├── acervo/                     # Destino dos downloads locais (ignorado no git)
│   ├── pdfs/
│   └── audios/
├── assets/                     # Estilos, scripts modulares e imagens
│   ├── css/                    # Design System clássico (variables.css, main.css)
│   └── js/                     # JS modular (app.js, library.js, player.js, data-service.js)
├── index.html                  # Portal Web Principal
└── README.md                   # Documentação do projeto
```

---

## 🤝 Manutenção e Contato

- **Mantido por:** [heleno.dev](https://heleno.dev)
- **E-mail de Contato:** [contato@heleno.dev](mailto:contato@heleno.dev)
- **Licença:** Código sob licença [MIT](LICENSE). Os textos, conferências e obras intelectuais pertencem ao patrimônio cultural e intelectual de Mário Ferreira dos Santos e destinam-se ao livre estudo acadêmico e cultural.
