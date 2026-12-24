#!/usr/bin/env python3
"""
Validador de integridade e consistência dos catálogos JSON do Acervo Mário Ferreira dos Santos.
Verifica unicidade de IDs, integridade de campos obrigatórios, formato de URLs e tipos de dados.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"


def validate_obras(data: list[dict[str, Any]]) -> list[str]:
    errors: list[str] = []
    seen_ids: set[str] = set()
    required_fields = [
        "id",
        "titulo",
        "formato",
        "categoria",
        "url_download",
        "tamanho_bytes",
        "grupo",
        "edicao",
        "preferida",
    ]

    for idx, item in enumerate(data):
        item_id = item.get("id")
        if not item_id:
            errors.append(f"Obras[{idx}]: campo 'id' ausente ou vazio.")
            continue
        if item_id in seen_ids:
            errors.append(f"Obras[{idx}]: ID duplicado '{item_id}'.")
        seen_ids.add(item_id)

        for field in required_fields:
            if field not in item:
                errors.append(f"Obras[{item_id}]: campo obrigatório '{field}' ausente.")

        if not isinstance(item.get("tamanho_bytes"), int) or item.get("tamanho_bytes", 0) <= 0:
            errors.append(f"Obras[{item_id}]: 'tamanho_bytes' deve ser inteiro positivo.")

        url = item.get("url_download", "")
        if not url.startswith("https://"):
            errors.append(f"Obras[{item_id}]: 'url_download' deve iniciar com https://")

        if not isinstance(item.get("preferida"), bool):
            errors.append(f"Obras[{item_id}]: 'preferida' deve ser booleano.")

    return errors


def validate_audios(data: list[dict[str, Any]]) -> list[str]:
    errors: list[str] = []
    seen_ids: set[str] = set()
    required_fields = [
        "id",
        "codigo",
        "titulo",
        "serie",
        "categoria",
        "url_stream",
        "tamanho_bytes",
        "duracao_segundos",
    ]

    for idx, item in enumerate(data):
        item_id = item.get("id")
        if not item_id:
            errors.append(f"Áudios[{idx}]: campo 'id' ausente ou vazio.")
            continue
        if item_id in seen_ids:
            errors.append(f"Áudios[{idx}]: ID duplicado '{item_id}'.")
        seen_ids.add(item_id)

        for field in required_fields:
            if field not in item:
                errors.append(f"Áudios[{item_id}]: campo obrigatório '{field}' ausente.")

        if not isinstance(item.get("tamanho_bytes"), int) or item.get("tamanho_bytes", 0) <= 0:
            errors.append(f"Áudios[{item_id}]: 'tamanho_bytes' deve ser inteiro positivo.")

        url = item.get("url_stream", "")
        if not url.startswith("https://"):
            errors.append(f"Áudios[{item_id}]: 'url_stream' deve iniciar com https://")

        duration = item.get("duracao_segundos")
        if not isinstance(duration, int) or duration <= 0:
            errors.append(f"Áudios[{item_id}]: 'duracao_segundos' deve ser inteiro positivo.")

    return errors


def validate_artigos(data: list[dict[str, Any]]) -> list[str]:
    errors: list[str] = []
    required_fields = ["id", "titulo", "autor", "ano", "tipo", "instituicao", "resumo"]
    for idx, item in enumerate(data):
        for field in required_fields:
            if not item.get(field):
                errors.append(f"Artigos[{idx}]: campo obrigatório '{field}' ausente.")
    return errors


def validate_jornais(data: list[dict[str, Any]]) -> list[str]:
    errors: list[str] = []
    required_fields = ["id", "titulo", "periodico", "descricao", "link", "link_rotulo"]
    for idx, item in enumerate(data):
        for field in required_fields:
            if not item.get(field):
                errors.append(f"Jornais[{idx}]: campo obrigatório '{field}' ausente.")
    return errors


def main() -> None:
    print("Iniciando validação estrita dos catálogos de dados...")
    all_errors: list[str] = []

    files_and_validators = [
        ("obras.json", validate_obras),
        ("audios.json", validate_audios),
        ("artigos_teses.json", validate_artigos),
        ("jornais.json", validate_jornais),
    ]

    for filename, validator in files_and_validators:
        file_path = DATA_DIR / filename
        if not file_path.exists():
            all_errors.append(f"Arquivo essencial ausente: {file_path}")
            continue
        try:
            with open(file_path, encoding="utf-8") as f:
                content = json.load(f)
            errs = validator(content)
            all_errors.extend(errs)
            print(f"  [OK] {filename} verificado ({len(content)} registros, {len(errs)} erros)")
        except Exception as exc:
            all_errors.append(f"Erro de sintaxe JSON em {filename}: {exc}")

    if all_errors:
        print("\nErros encontrados na validação dos dados:")
        for e in all_errors:
            print(f"  - {e}")
        sys.exit(1)

    print("\nTodos os catálogos foram validados com sucesso! Zero inconsistências.")
    sys.exit(0)


if __name__ == "__main__":
    main()
