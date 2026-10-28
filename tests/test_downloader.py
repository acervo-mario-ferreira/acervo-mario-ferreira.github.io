"""
Testes para o módulo downloader (formatação, dry-run e integridade).
"""

from __future__ import annotations

import tempfile
from pathlib import Path

from scripts.download_acervo import download_file, format_bytes, run_downloader


def test_format_bytes() -> None:
    assert format_bytes(500) == "500 B"
    assert format_bytes(2048) == "2.0 KB"
    assert format_bytes(1048576 * 5) == "5.0 MB"
    assert format_bytes(1073741824 * 3) == "3.00 GB"


def test_downloader_dry_run() -> None:
    # Executa com amostra de 2 itens e dry_run=True, não deve falhar
    code = run_downloader(tipo="all", categoria=None, amostra=2, dry_run=True)
    assert code == 0


def test_download_file_skip_existing() -> None:
    with tempfile.TemporaryDirectory() as tmp_dir:
        dummy_file = Path(tmp_dir) / "teste.pdf"
        dummy_content = b"Conteudo de teste do Mario Ferreira"
        dummy_file.write_bytes(dummy_content)

        # Se o arquivo já existe e o tamanho bate, deve pular sem requisitar rede
        success = download_file(
            url="https://invalid.local/dummy.pdf",
            dest_path=dummy_file,
            expected_size=len(dummy_content),
            dry_run=False,
        )
        assert success is True
        assert dummy_file.read_bytes() == dummy_content
