#!/usr/bin/env python3
"""
Verificador de integridade e disponibilidade de links HTTP remotos do Acervo.
Realiza requisições HEAD assíncronas/rápidas para certificar que os servidores de CDN
e Cloud Storage estão respondendo com status 200 OK.
"""

from __future__ import annotations

import argparse
import json
import sys
import urllib.request
from pathlib import Path
from typing import Any

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"


def check_url(url: str, timeout: int = 10) -> tuple[bool, int, str]:
    try:
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "AcervoMarioFerreira-LinkChecker/2.0"},
            method="HEAD",
        )
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return True, resp.status, "OK"
    except urllib.error.HTTPError as he:
        return False, he.code, str(he.reason)
    except Exception as exc:
        return False, 0, str(exc)


def main() -> None:
    parser = argparse.ArgumentParser(description="Verifica se os links remotos estão ativos")
    parser.add_argument(
        "--sample", type=int, default=5, help="Número de links de cada tipo a checar"
    )
    args = parser.parse_args()

    with open(DATA_DIR / "obras.json", encoding="utf-8") as f:
        obras: list[dict[str, Any]] = json.load(f)

    with open(DATA_DIR / "audios.json", encoding="utf-8") as f:
        audios: list[dict[str, Any]] = json.load(f)

    sample_obras = obras[: args.sample]
    sample_audios = audios[: args.sample]

    print("=== VERIFICAÇÃO DE DISPONIBILIDADE DAS MÍDIAS REMOTAS ===")
    print(
        f"Testando {len(sample_obras)} links de livros e {len(sample_audios)} links de áudio...\n"
    )

    erros = 0

    print("[LIVROS / PDFs]")
    for item in sample_obras:
        ok, code, msg = check_url(item["url_download"])
        status_str = f"HTTP {code}" if code > 0 else msg
        if ok:
            print(f"  [ONLINE] {item['titulo'][:40]:<40} -> {status_str}")
        else:
            print(f"  [FALHA]  {item['titulo'][:40]:<40} -> {status_str}")
            erros += 1

    print("\n[ÁUDIOS / MP3s]")
    for item in sample_audios:
        ok, code, msg = check_url(item["url_stream"])
        status_str = f"HTTP {code}" if code > 0 else msg
        if ok:
            print(f"  [ONLINE] {item['titulo'][:40]:<40} -> {status_str}")
        else:
            print(f"  [FALHA]  {item['titulo'][:40]:<40} -> {status_str}")
            erros += 1

    print(f"\nResultado final: {erros} falhas encontradas.")
    sys.exit(0 if erros == 0 else 1)


if __name__ == "__main__":
    main()
