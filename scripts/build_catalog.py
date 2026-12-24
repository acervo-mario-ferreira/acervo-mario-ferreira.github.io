#!/usr/bin/env python3
"""
Script de extração e construção dos catálogos canônicos do Acervo Mário Ferreira dos Santos.
Gera os arquivos data/obras.json e data/audios.json a partir do repositório remoto.
"""

from __future__ import annotations

import json
import re
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

BUCKET_NAME = "marioferreiradossantos"
API_BASE = f"https://storage.googleapis.com/storage/v1/b/{BUCKET_NAME}/o"
STORAGE_BASE = f"https://storage.googleapis.com/{BUCKET_NAME}"

DATA_DIR = Path(__file__).resolve().parent.parent / "data"


def fetch_all_bucket_objects() -> list[dict[str, Any]]:
    """Recupera todos os objetos do bucket via API JSON."""
    items: list[dict[str, Any]] = []
    url: str | None = API_BASE
    while url:
        with urllib.request.urlopen(url) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            items.extend(data.get("items", []))
            page_token = data.get("nextPageToken")
            if page_token:
                url = f"{API_BASE}?pageToken={page_token}"
            else:
                url = None
    return items


def sanitize_title(filename: str) -> str:
    """Limpa e formata o título a partir do nome do arquivo."""
    name = Path(filename).stem
    # Remove prefixos numéricos e identificadores como "01. [MFS]", "[MFS]", "MFS -"
    name = re.sub(r"^\d+[\.\s\-]+", "", name)
    name = re.sub(r"^\[MFS(?:\s+e\s+\w+)?\]\s*", "", name, flags=re.IGNORECASE)
    name = re.sub(r"^MFS\s*[-–]\s*", "", name, flags=re.IGNORECASE)
    name = re.sub(r"^Mario Ferreira dos Santos\s*[-–]\s*", "", name, flags=re.IGNORECASE)
    name = re.sub(r"^Mário Ferreira dos Santos\s*[-–]\s*", "", name, flags=re.IGNORECASE)
    name = re.sub(r"^Mário_Ferreira_dos_Santos[_-]", "", name, flags=re.IGNORECASE)
    name = re.sub(r"[-_]+", " ", name)
    name = re.sub(r"\s+", " ", name)
    name = name.replace("Ã©", "é").replace("Ã³", "ó").replace("Ã¡", "á")
    name = re.sub(r"\s*\(?[A-Fa-f0-9]{8}\)?\s*", " ", name)
    name = re.sub(r"\blivro completo\b", "", name, flags=re.IGNORECASE)
    name = re.sub(r"\s+", " ", name)
    return name.strip(" -")


def determine_category_obra(title: str, path: str) -> str:
    """Categoriza a obra por disciplina filosófica."""
    lower = f"{title} {path}".lower()
    if any(k in lower for k in ["filosofia concreta", "valores", "tensões", "ontologia"]):
        return "filosofia-concreta"
    if any(
        k in lower
        for k in ["lógica", "logica", "dialética", "dialetica", "decadialetica", "métodos"]
    ):
        return "logica-dialetica"
    if any(
        k in lower
        for k in [
            "sabedoria dos princípios",
            "leis eternas",
            "pitágoras",
            "sabedoria da unidade",
            "ser e do nada",
            "matese",
        ]
    ):
        return "mathesis-megiste"
    if any(k in lower for k in ["psicologia", "noologia", "conhecimento", "simbólica"]):
        return "teoria-mente"
    if any(
        k in lower
        for k in [
            "social",
            "marxismo",
            "economia",
            "bárbaros",
            "crise",
            "ética",
            "discursos",
            "oratoria",
            "retórica",
        ]
    ):
        return "cultura-sociedade"
    if any(
        k in lower
        for k in [
            "aristóteles",
            "protágoras",
            "platão",
            "porfírio",
            "zaratustra",
            "além do bem",
            "nietzsche",
        ]
    ):
        return "traducoes-comentadas"
    if any(k in lower for k in ["cristianismo", "apocalipse", "infinito", "deus"]):
        return "teologia-religiao"
    return "ensaios-gerais"


def determine_tomo_enciclopedia(title: str) -> int | None:
    """Mapeia tomos canônicos da Enciclopédia de Ciências Filosóficas quando identificável."""
    lower = title.lower()
    mapping: dict[str, int] = {
        "filosofia e cosmovisão": 1,
        "lógica e dialética": 2,
        "teoria do conhecimento": 3,
        "ontologia e cosmologia": 4,
        "psicologia": 5,
        "sociologia fundamental e ética": 6,
        "filosofia da crise": 7,
        "tratado de economia": 8,
        "o homem perante o infinito": 9,
        "filosofia concreta": 10,
    }
    for key, tomo in mapping.items():
        if key in lower:
            return tomo
    return None


def generate_slug(text: str) -> str:
    """Gera um slug amigável."""
    text = text.lower()
    text = re.sub(r"[áàãâä]", "a", text)
    text = re.sub(r"[éèêë]", "e", text)
    text = re.sub(r"[íìîï]", "i", text)
    text = re.sub(r"[óòõôö]", "o", text)
    text = re.sub(r"[úùûü]", "u", text)
    text = re.sub(r"[ç]", "c", text)
    text = re.sub(r"[^a-z0-9]+", "-", text)
    return text.strip("-")


def build_obras_catalog(items: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Gera o catálogo de obras escritas (PDF, EPUB, MOBI)."""
    obras: list[dict[str, Any]] = []
    seen_slugs: set[str] = set()

    # Filtra arquivos de texto e remove arquivos temporários/duplicados óbvios
    text_extensions = {".pdf", ".epub", ".mobi", ".docx", ".doc", ".odt"}
    filtered = [
        it
        for it in items
        if Path(it["name"]).suffix.lower() in text_extensions
        and not it["name"].startswith("CD´s/Rubbish")
    ]

    for it in filtered:
        raw_name = it["name"]
        filename = Path(raw_name).name
        ext = Path(raw_name).suffix.lower().lstrip(".")
        title = sanitize_title(filename)
        size = int(it.get("size", 0))
        md5_hash = it.get("md5Hash", "")

        slug = generate_slug(f"{title}-{ext}")
        if slug in seen_slugs:
            counter = 2
            while f"{slug}-{counter}" in seen_slugs:
                counter += 1
            slug = f"{slug}-{counter}"
        seen_slugs.add(slug)

        category = determine_category_obra(title, raw_name)
        tomo = determine_tomo_enciclopedia(title)

        encoded_path = urllib.parse.quote(raw_name)
        url_cloud = f"{STORAGE_BASE}/{encoded_path}"

        obras.append(
            {
                "id": slug,
                "titulo": title,
                "formato": ext.upper(),
                "categoria": category,
                "tomo_enciclopedia": tomo,
                "caminho_arquivo": raw_name,
                "url_download": url_cloud,
                "tamanho_bytes": size,
                "tamanho_formatado": f"{size / (1024 * 1024):.1f} MB"
                if size >= 1024 * 1024
                else f"{size / 1024:.0f} KB",
                "md5": md5_hash,
                "tags": [category, ext],
            }
        )

    obras.sort(key=lambda x: (x["tomo_enciclopedia"] or 999, x["titulo"]))
    return obras


def build_audios_catalog(items: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Gera o catálogo de áudios (MP3)."""
    audios: list[dict[str, Any]] = []
    seen_ids: set[str] = set()

    mp3_items = [
        it
        for it in items
        if it["name"].lower().endswith(".mp3") and not it["name"].startswith("CD´s/Rubbish")
    ]

    for it in mp3_items:
        raw_name = it["name"]
        stem = Path(raw_name).stem
        size = int(it.get("size", 0))

        # Determina série e código
        mfs_match = re.match(r"^(MFS\d+)\s*[-–]\s*(.*)$", stem, re.IGNORECASE)
        if mfs_match:
            codigo = mfs_match.group(1).upper()
            titulo = sanitize_title(mfs_match.group(2))
            serie = "Conferências Temáticas (MFS01-32)"
            categoria = "conferencias"
        elif "Matese" in stem:
            codigo = stem
            titulo = f"Curso de Matese - {stem}"
            serie = "Curso de Mathesis Megiste"
            categoria = "matese"
        elif "Psicologia" in stem:
            codigo = stem
            titulo = f"Curso de Psicologia - {stem}"
            serie = "Curso de Psicologia"
            categoria = "psicologia"
        elif "economiamoderna" in stem.lower():
            codigo = stem
            titulo = f"Curso de Economia Moderna - {stem}"
            serie = "Curso de Economia Moderna"
            categoria = "economia"
        elif "dialética" in stem.lower() or "dialetica" in stem.lower():
            codigo = stem
            titulo = f"Aulas de Dialética Concreta - {stem}"
            serie = "Dialética Concreta"
            categoria = "dialetica"
        else:
            codigo = stem
            titulo = sanitize_title(stem)
            serie = "Aulas e Conferências Avulsas"
            categoria = "geral"

        slug = generate_slug(f"audio-{codigo}-{titulo}")[:60]
        if slug in seen_ids:
            counter = 2
            while f"{slug}-{counter}" in seen_ids:
                counter += 1
            slug = f"{slug}-{counter}"
        seen_ids.add(slug)

        encoded_path = urllib.parse.quote(raw_name)
        url_stream = f"{STORAGE_BASE}/{encoded_path}"

        audios.append(
            {
                "id": slug,
                "codigo": codigo,
                "titulo": titulo,
                "serie": serie,
                "categoria": categoria,
                "caminho_arquivo": raw_name,
                "url_stream": url_stream,
                "tamanho_bytes": size,
                "tamanho_formatado": f"{size / (1024 * 1024):.1f} MB",
                "tags": [categoria, "audio", "gravacao-historica"],
            }
        )

    audios.sort(key=lambda x: (x["serie"], x["codigo"]))
    return audios


def main() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    print("Recuperando lista de objetos do Google Cloud Storage...")
    items = fetch_all_bucket_objects()
    print(f"Total de objetos recuperados: {len(items)}")

    obras = build_obras_catalog(items)
    audios = build_audios_catalog(items)

    obras_path = DATA_DIR / "obras.json"
    audios_path = DATA_DIR / "audios.json"

    with open(obras_path, "w", encoding="utf-8") as f:
        json.dump(obras, f, indent=2, ensure_ascii=False)
    print(f"Salvo: {obras_path} ({len(obras)} obras)")

    with open(audios_path, "w", encoding="utf-8") as f:
        json.dump(audios, f, indent=2, ensure_ascii=False)
    print(f"Salvo: {audios_path} ({len(audios)} áudios)")


if __name__ == "__main__":
    main()
