"""
Testes automatizados de integridade entre os catálogos JSON e a interface web (HTML/CSS/JS).
Garante que não existam categorias órfãs, links internos quebrados ou regressões de acessibilidade.
"""

from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT_DIR / "data"


def _normalize(text: str) -> str:
    return "".join(
        c for c in unicodedata.normalize("NFD", text.lower()) if unicodedata.category(c) != "Mn"
    ).strip()


def _load_json(name: str) -> list[dict[str, Any]]:
    with open(DATA_DIR / name, encoding="utf-8") as f:
        data: list[dict[str, Any]] = json.load(f)
    return data


def test_all_book_categories_have_filter_chips() -> None:
    html = (ROOT_DIR / "index.html").read_text(encoding="utf-8")
    obras = _load_json("obras.json")

    match = re.search(r'id="booksCategories"[^>]*>(.*?)</div>', html, re.DOTALL)
    assert match is not None, "Contêiner #booksCategories ausente em index.html"

    chip_categories = set(re.findall(r'data-category="([^"]+)"', match.group(1)))
    data_categories = {o["categoria"] for o in obras}

    missing = data_categories - chip_categories
    assert not missing, f"Categorias de obras sem filtro na UI: {sorted(missing)}"


def test_all_audio_categories_have_filter_chips() -> None:
    html = (ROOT_DIR / "index.html").read_text(encoding="utf-8")
    audios = _load_json("audios.json")

    match = re.search(r'id="audioCategories"[^>]*>(.*?)</div>', html, re.DOTALL)
    assert match is not None, "Contêiner #audioCategories ausente em index.html"

    chip_categories = set(re.findall(r'data-category="([^"]+)"', match.group(1)))
    data_categories = {a["categoria"] for a in audios}

    missing = data_categories - chip_categories
    assert not missing, f"Categorias de áudios sem filtro na UI: {sorted(missing)}"


def test_study_guide_recommendations_resolve_in_catalogs() -> None:
    obras = _load_json("obras.json")
    audios = _load_json("audios.json")
    guia = _load_json("guia_estudos.json")

    norm_obras = [_normalize(o["titulo"]) for o in obras]
    norm_audios = [(_normalize(a["codigo"]), _normalize(a["titulo"])) for a in audios]

    for nivel in guia:
        for book in nivel["obras_recomendadas"]:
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


def test_local_assets_and_modern_html_semantics() -> None:
    pages = [
        ROOT_DIR / "index.html",
        ROOT_DIR / "enviado.html",
        ROOT_DIR / "mario-ferreira-dos-santos-e-o-nosso-futuro" / "index.html",
    ]
    for page in pages:
        content = page.read_text(encoding="utf-8")
        assert '<meta name="color-scheme" content="light dark">' in content, (
            f"Meta color-scheme ausente em {page.name}"
        )

        # Verifica caminhos locais de src/href para assets e imagens
        for attr_val in re.findall(r'(?:src|href)="([^"]+)"', content):
            if attr_val.startswith(("http://", "https://", "mailto:", "#")):
                continue
            clean_path = attr_val.split("#")[0].split("?")[0]
            if not clean_path or clean_path.endswith("/"):
                continue
            target = (page.parent / clean_path).resolve()
            assert target.exists(), f"Asset local ausente referenciado em {page}: {attr_val}"

    index_html = (ROOT_DIR / "index.html").read_text(encoding="utf-8")
    assert '<dialog id="pdfModal"' in index_html
    assert '<dialog id="mobileNavDrawer"' in index_html
    assert 'id="miniPlayer"' in index_html
    assert "https://github.com/HelenoSalgado/acervo-mario-ferreira" in index_html
