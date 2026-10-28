"""
Testes específicos para os metadados de áudio e séries históricas.
"""

from __future__ import annotations

import json
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent.parent / "data"


def test_conferencias_mfs_numeradas() -> None:
    with open(DATA_DIR / "audios.json", encoding="utf-8") as f:
        audios = json.load(f)

    # Verifica se as conferências MFS01 a MFS32 estão devidamente mapeadas
    mfs_audios = [a for a in audios if a["codigo"].startswith("MFS")]
    assert len(mfs_audios) >= 30, "Deve haver ao menos 30 conferências da série MFS"

    # Confere presença das conferências clássicas
    codigos = {a["codigo"] for a in mfs_audios}
    assert "MFS04" in codigos, "MFS04 (Abstração e Metafísica) deve existir"
    assert "MFS10" in codigos, "MFS10 (Filosofia Concreta) deve existir"
    assert "MFS11" in codigos, "MFS11 (Filosofia Especulativa) deve existir"
    assert "MFS13" in codigos, "MFS13 (Infinito) deve existir"
    assert "MFS32" in codigos, "MFS32 (Pe. Stanislavs Ladusãns) deve existir"


def test_curso_matese_presente() -> None:
    with open(DATA_DIR / "audios.json", encoding="utf-8") as f:
        audios = json.load(f)

    matese_audios = [a for a in audios if a["categoria"] == "matese"]
    assert len(matese_audios) >= 15, "Deve haver ao menos 15 aulas da série Mathesis Megiste"
