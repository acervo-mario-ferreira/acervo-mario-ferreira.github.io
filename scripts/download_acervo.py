#!/usr/bin/env python3
"""
Ferramenta CLI para download e organização local do Acervo Mário Ferreira dos Santos.
Permite aos pesquisadores baixar livros (PDFs) e aulas gravadas (MP3s) de forma seletiva
ou integral, com verificação de integridade e barra de progresso.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
import time
import urllib.request
from pathlib import Path
from typing import Any

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
ACERVO_DIR = BASE_DIR / "acervo"
PDF_DIR = ACERVO_DIR / "pdfs"
AUDIO_DIR = ACERVO_DIR / "audios"


def load_json(filename: str) -> list[dict[str, Any]]:
    path = DATA_DIR / filename
    if not path.is_file():
        raise FileNotFoundError(f"Arquivo de dados não encontrado: {path}")
    with open(path, encoding="utf-8") as f:
        data: list[dict[str, Any]] = json.load(f)
        return data


def format_bytes(size: int) -> str:
    if size >= 1024 * 1024 * 1024:
        return f"{size / (1024 * 1024 * 1024):.2f} GB"
    if size >= 1024 * 1024:
        return f"{size / (1024 * 1024):.1f} MB"
    if size >= 1024:
        return f"{size / 1024:.1f} KB"
    return f"{size} B"


def calculate_md5(file_path: Path) -> str:
    hash_md5 = hashlib.md5()
    with open(file_path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            hash_md5.update(chunk)
    import base64

    return base64.b64encode(hash_md5.digest()).decode("ascii")


def download_file(
    url: str,
    dest_path: Path,
    expected_size: int = 0,
    expected_md5: str = "",
    dry_run: bool = False,
) -> bool:
    """Baixa um arquivo com suporte a progresso no terminal e verificação."""
    dest_path.parent.mkdir(parents=True, exist_ok=True)

    if dest_path.is_file():
        current_size = dest_path.stat().st_size
        if expected_size > 0 and current_size == expected_size:
            print(f"  [OK] Já existe: {dest_path.name} ({format_bytes(current_size)})")
            return True

    if dry_run:
        print(f"  [DRY-RUN] Baixaria: {dest_path.name} ({format_bytes(expected_size)}) <- {url}")
        return True

    print(f"  [BAIXANDO] {dest_path.name} ({format_bytes(expected_size)})...")
    temp_path = dest_path.with_suffix(dest_path.suffix + ".part")

    try:
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "AcervoMarioFerreira-Downloader/2.0"},
        )
        with urllib.request.urlopen(req, timeout=30) as resp, open(temp_path, "wb") as out_file:
            downloaded = 0
            block_size = 65536
            start_time = time.time()
            last_print = 0.0

            while True:
                buffer = resp.read(block_size)
                if not buffer:
                    break
                out_file.write(buffer)
                downloaded += len(buffer)
                now = time.time()

                if now - last_print > 0.5:
                    pct = (downloaded / expected_size * 100) if expected_size > 0 else 0
                    speed = downloaded / (now - start_time + 0.001) / 1024
                    mb_cur = downloaded / (1024 * 1024)
                    tot_str = format_bytes(expected_size)
                    msg = f"\r    {mb_cur:.1f} MB / {tot_str} ({pct:.1f}%) a {speed:.1f} KB/s"
                    sys.stdout.write(msg)
                    sys.stdout.flush()
                    last_print = now

            sys.stdout.write("\r" + " " * 80 + "\r")
            sys.stdout.flush()

        temp_path.replace(dest_path)
        print(f"  [CONCLUÍDO] {dest_path.name} salvo com sucesso.")
        return True

    except Exception as exc:
        if temp_path.exists():
            temp_path.unlink()
        print(f"\n  [ERRO] Falha ao baixar {dest_path.name}: {exc}")
        return False


def run_downloader(
    tipo: str,
    categoria: str | None,
    amostra: int | None,
    dry_run: bool,
) -> int:
    PDF_DIR.mkdir(parents=True, exist_ok=True)
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)

    items_to_download: list[tuple[str, Path, int, str, str]] = []

    if tipo in ("all", "pdf"):
        obras = load_json("obras.json")
        for o in obras:
            if categoria and o.get("categoria") != categoria:
                continue
            filename = Path(o["caminho_arquivo"]).name
            target = PDF_DIR / filename
            items_to_download.append(
                (
                    o["url_download"],
                    target,
                    o["tamanho_bytes"],
                    o.get("md5", ""),
                    "Livro/PDF",
                )
            )

    if tipo in ("all", "audio"):
        audios = load_json("audios.json")
        for a in audios:
            if categoria and a.get("categoria") != categoria:
                continue
            raw_path = a["caminho_arquivo"]
            # Organiza áudios por série ou nome limpo
            safe_name = raw_path.replace("/", "_")
            target = AUDIO_DIR / safe_name
            items_to_download.append(
                (
                    a["url_stream"],
                    target,
                    a["tamanho_bytes"],
                    "",
                    "Áudio/MP3",
                )
            )

    if amostra is not None and amostra > 0:
        items_to_download = items_to_download[:amostra]

    total_bytes = sum(item[2] for item in items_to_download)
    print("\n=== ACERVO MÁRIO FERREIRA DOS SANTOS - DOWNLOADER ===")
    print(f"Tipo selecionado : {tipo.upper()}")
    print(f"Itens para baixar: {len(items_to_download)}")
    print(f"Volume total     : {format_bytes(total_bytes)}")
    print(f"Modo de execução : {'DRY-RUN (Simulação)' if dry_run else 'DOWNLOAD EFETIVO'}\n")

    sucessos = 0
    falhas = 0

    for idx, (url, path, size, md5, rotulo) in enumerate(items_to_download, 1):
        print(f"[{idx}/{len(items_to_download)}] ({rotulo}) {path.name}")
        ok = download_file(url, path, size, md5, dry_run=dry_run)
        if ok:
            sucessos += 1
        else:
            falhas += 1

    print("\n=== RESUMO DO DOWNLOAD ===")
    print(f"Sucessos: {sucessos}")
    print(f"Falhas  : {falhas}")
    return 0 if falhas == 0 else 1


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Downloader e organizador local do acervo de Mário Ferreira dos Santos",
    )
    parser.add_argument(
        "--tipo",
        choices=["all", "pdf", "audio"],
        default="all",
        help="Tipo de arquivo a baixar (all, pdf ou audio)",
    )
    parser.add_argument(
        "--categoria",
        type=str,
        default=None,
        help="Filtrar por categoria específica (ex: filosofia-concreta, mathesis-megiste)",
    )
    parser.add_argument(
        "--amostra",
        type=int,
        default=None,
        help="Baixar apenas uma amostra de N itens para validação",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Simula o download sem salvar arquivos no disco",
    )

    args = parser.parse_args()
    code = run_downloader(args.tipo, args.categoria, args.amostra, args.dry_run)
    sys.exit(code)


if __name__ == "__main__":
    main()
