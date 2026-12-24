"""
Testes automatizados para validação dos schemas e integridade dos catálogos de dados.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

DATA_DIR = Path(__file__).resolve().parent.parent / "data"


def load(name: str) -> list[dict[str, Any]]:
    path = DATA_DIR / name
    assert path.is_file(), f"Arquivo não encontrado: {path}"
    with open(path, encoding="utf-8") as f:
        data: list[dict[str, Any]] = json.load(f)
    return data


def test_obras_catalog_structure() -> None:
    obras = load("obras.json")
    assert len(obras) > 50, "Deve haver mais de 50 obras catalogadas"

    seen_ids: set[str] = set()
    for o in obras:
        # Unicidade
        assert o["id"] not in seen_ids, f"ID duplicado: {o['id']}"
        seen_ids.add(o["id"])

        # Campos obrigatórios
        assert o["titulo"], "Título não pode ser vazio"
        assert o["formato"] in ("PDF", "EPUB", "MOBI", "DOCX", "DOC", "ODT")
        assert o["categoria"] in (
            "filosofia-concreta",
            "logica-dialetica",
            "mathesis-megiste",
            "teoria-mente",
            "cultura-sociedade",
            "traducoes-comentadas",
            "teologia-religiao",
            "ensaios-gerais",
        )
        assert o["url_download"].startswith("https://")
        assert isinstance(o["tamanho_bytes"], int)
        assert o["tamanho_bytes"] > 0
        assert o["grupo"]
        assert o["edicao"]
        assert isinstance(o["preferida"], bool)
        assert "Ã" not in o["titulo"]


def test_audios_catalog_structure() -> None:
    audios = load("audios.json")
    assert len(audios) >= 80, "Deve haver ao menos 80 gravações históricas de áudio"

    seen_ids: set[str] = set()
    for a in audios:
        assert a["id"] not in seen_ids, f"ID duplicado: {a['id']}"
        seen_ids.add(a["id"])

        assert a["titulo"], "Título do áudio não pode ser vazio"
        assert a["codigo"], "Código do áudio não pode ser vazio"
        assert a["serie"], "Série do áudio não pode ser vazia"
        assert a["url_stream"].startswith("https://")
        assert isinstance(a["tamanho_bytes"], int)
        assert a["tamanho_bytes"] > 0
        assert isinstance(a["duracao_segundos"], int)
        assert a["duracao_segundos"] > 0


def test_artigos_and_jornais_structure() -> None:
    artigos = load("artigos_teses.json")
    assert len(artigos) >= 4
    for art in artigos:
        assert art["titulo"]
        assert art["autor"]
        assert art["instituicao"]
        assert art["resumo"]
        assert art["link"]

    jornais = load("jornais.json")
    assert len(jornais) >= 3
    for j in jornais:
        assert j["titulo"]
        assert j["periodico"]
        assert j["descricao"]
        assert j["link"]
        assert j["link_rotulo"]


def test_guia_estudos_structure() -> None:
    guia = load("guia_estudos.json")
    assert len(guia) == 4, "Guia deve ter os 4 níveis de estudo estruturados"
    for idx, nivel in enumerate(guia, 1):
        assert nivel["nivel"] == idx
        assert nivel["titulo"]
        assert len(nivel["obras_recomendadas"]) > 0
        assert len(nivel["audios_recomendados"]) > 0
        for obra in nivel["obras_recomendadas"]:
            assert obra["obra_id"]
