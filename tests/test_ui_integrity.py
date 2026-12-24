"""
Testes automatizados de integridade entre os catálogos JSON e a aplicação Nuxt + nuxt-lite.
Garante que não existam categorias órfãs, assets ausentes ou regressões estruturais.
"""

from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT_DIR / "data"
APP_DIR = ROOT_DIR / "app"
PUBLIC_DIR = ROOT_DIR / "public"


def _normalize(text: str) -> str:
    return "".join(
        c for c in unicodedata.normalize("NFD", text.lower()) if unicodedata.category(c) != "Mn"
    ).strip()


def _load_json(name: str) -> list[dict[str, Any]]:
    with open(DATA_DIR / name, encoding="utf-8") as f:
        data: list[dict[str, Any]] = json.load(f)
    return data


def test_all_catalog_categories_registered_in_ui_labels() -> None:
    text_ts = (APP_DIR / "utils" / "text.ts").read_text(encoding="utf-8")
    obras = _load_json("obras.json")
    audios = _load_json("audios.json")

    book_block = re.search(r"BOOK_CATEGORY_LABELS[^=]*=\s*\{(.*?)\};", text_ts, re.DOTALL)
    assert book_block is not None, "BOOK_CATEGORY_LABELS ausente em app/utils/text.ts"
    for cat in {o["categoria"] for o in obras}:
        assert cat in book_block.group(1), f"Categoria de obra sem rótulo na UI: {cat}"

    audio_block = re.search(r"AUDIO_CATEGORY_LABELS[^=]*=\s*\{(.*?)\};", text_ts, re.DOTALL)
    assert audio_block is not None, "AUDIO_CATEGORY_LABELS ausente em app/utils/text.ts"
    for cat in {a["categoria"] for a in audios}:
        assert cat in audio_block.group(1), f"Categoria de áudio sem rótulo na UI: {cat}"


def test_study_guide_recommendations_resolve_in_catalogs() -> None:
    obras = _load_json("obras.json")
    audios = _load_json("audios.json")
    guia = _load_json("guia_estudos.json")

    norm_obras = [_normalize(o["titulo"]) for o in obras]
    norm_audios = [(_normalize(a["codigo"]), _normalize(a["titulo"])) for a in audios]

    for nivel in guia:
        obra_ids = {o["id"] for o in obras}
        for book in nivel["obras_recomendadas"]:
            obra_id = book.get("obra_id")
            if obra_id:
                assert obra_id in obra_ids, (
                    f"obra_id do guia ausente em obras.json: {obra_id}"
                )
                continue
            query = _normalize(book["titulo"].split("(")[0].split("/")[0])
            assert any(query in t for t in norm_obras), (
                f"Obra recomendada no guia não encontrada em obras.json: {book['titulo']}"
            )
        for audio_label in nivel["audios_recomendados"]:
            code_query = _normalize(audio_label.split(" - ")[0])
            full_query = _normalize(audio_label)
            assert any(
                code_query == c or code_query in t or full_query in t for c, t in norm_audios
            ), f"Áudio recomendado no guia não encontrado em audios.json: {audio_label}"


def test_nuxt_pages_assets_and_workflow_exist() -> None:
    expected_pages = [
        "index.vue",
        "biblioteca.vue",
        "fonoteca.vue",
        "fortuna-critica.vue",
        "guia-estudos.vue",
        "cronologia.vue",
        "mario-ferreira-dos-santos-e-o-nosso-futuro.vue",
        "busca.vue",
        "404.vue",
    ]
    assert (APP_DIR / "error.vue").is_file(), "Página de erro 404 ausente: app/error.vue"
    for page in expected_pages:
        assert (APP_DIR / "pages" / page).is_file(), f"Página Nuxt ausente: {page}"

    assert (PUBLIC_DIR / "imagens" / "mario-ferreira.jpg").is_file()
    assert (PUBLIC_DIR / "imagens" / "Mário-Ferreira-dos-Santos.jpg").is_file()
    assert (ROOT_DIR / "nuxt.config.ts").is_file()
    assert (ROOT_DIR / ".github" / "workflows" / "deploy.yml").is_file()

    nuxt_cfg = (ROOT_DIR / "nuxt.config.ts").read_text(encoding="utf-8")
    assert "'nuxt-lite'" in nuxt_cfg
    assert "color-scheme" in nuxt_cfg
    assert "tag === 'search'" in nuxt_cfg, (
        "Vue 3.5 descarta <search> no SSR se a tag não for tratada como elemento nativo"
    )


def test_catalog_search_fields_exist_in_page_sources() -> None:
    expected = {
        "biblioteca.vue": "searchBooksInput",
        "fonoteca.vue": "searchAudioInput",
        "busca.vue": "searchGlobalInput",
    }
    for page, field_id in expected.items():
        text = (APP_DIR / "pages" / page).read_text(encoding="utf-8")
        assert f'id="{field_id}"' in text, f"Campo de busca ausente em {page}"
        assert "<search" in text, f"Landmark <search> ausente em {page}"
