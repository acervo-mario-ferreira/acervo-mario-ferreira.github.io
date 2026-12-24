#!/usr/bin/env python3
"""Normaliza títulos, agrupa edições e completa metadados dos catálogos JSON."""

from __future__ import annotations

import json
import unicodedata
from pathlib import Path
from typing import Any

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
DURATIONS_PATH = DATA_DIR / "audio_durations.json"

# id -> (titulo canônico, grupo, edição, preferida, categoria, tomo)
OBRA_META: dict[str, tuple[str, str, str, bool, str, int | None]] = {
    "filosofia-e-cosmovisao-pdf": (
        "Filosofia e Cosmovisão",
        "filosofia-e-cosmovisao",
        "PDF",
        True,
        "ensaios-gerais",
        1,
    ),
    "filosofia-e-cosmovisa-o-pdf": (
        "Filosofia e Cosmovisão",
        "filosofia-e-cosmovisao",
        "PDF (cópia)",
        False,
        "ensaios-gerais",
        1,
    ),
    "logica-e-dialetica-livro-completo-pdf": (
        "Lógica e Dialética",
        "logica-e-dialetica",
        "Livro completo",
        True,
        "logica-dialetica",
        2,
    ),
    "logica-e-dialetica-808abe83-pdf": (
        "Lógica e Dialética",
        "logica-e-dialetica",
        "Fragmento digital",
        False,
        "logica-dialetica",
        2,
    ),
    "mfs-vol-02-logica-e-dialetica-enciclopedia-pdf": (
        "Lógica e Dialética",
        "logica-e-dialetica",
        "Enciclopédia, vol. 2",
        False,
        "logica-dialetica",
        2,
    ),
    "logica-e-dialetica-pdf": (
        "Lógica e Dialética",
        "logica-e-dialetica",
        "PDF",
        False,
        "logica-dialetica",
        2,
    ),
    "logica-e-dialetica-pdf-2": (
        "Lógica e Dialética",
        "logica-e-dialetica",
        "PDF (cópia)",
        False,
        "logica-dialetica",
        2,
    ),
    "logica-dialetica-e-decadialetica-pdf": (
        "Lógica e Dialética",
        "logica-e-dialetica",
        "Lógica, Dialética e Decadialética",
        False,
        "logica-dialetica",
        2,
    ),
    "logica-e-dialetica-mario-ferreira-dos-santos-epub": (
        "Lógica e Dialética",
        "logica-e-dialetica",
        "EPUB",
        False,
        "logica-dialetica",
        2,
    ),
    "logica-e-dialetica-mario-ferreira-dos-santos-mobi": (
        "Lógica e Dialética",
        "logica-e-dialetica",
        "MOBI",
        False,
        "logica-dialetica",
        2,
    ),
    "teoria-do-conhecimento-livro-completo-pdf": (
        "Teoria do Conhecimento",
        "teoria-do-conhecimento",
        "Livro completo",
        True,
        "teoria-mente",
        3,
    ),
    "ontologia-e-cosmologia-2-ed-de-4-pdf": (
        "Ontologia e Cosmologia",
        "ontologia-e-cosmologia",
        "2ª edição",
        True,
        "filosofia-concreta",
        4,
    ),
    "ontologia-e-cosmologia-pdf": (
        "Ontologia e Cosmologia",
        "ontologia-e-cosmologia",
        "PDF",
        False,
        "filosofia-concreta",
        4,
    ),
    "convite-a-psicologia-pratica-pdf": (
        "Convite à Psicologia Prática",
        "convite-a-psicologia-pratica",
        "PDF",
        True,
        "teoria-mente",
        None,
    ),
    "psicologia-pdf": ("Psicologia", "psicologia", "PDF", True, "teoria-mente", 5),
    "psicologia-3-pdf": ("Psicologia", "psicologia", "PDF (cópia)", False, "teoria-mente", 5),
    "sociologia-fundamental-e-etica-fundamental-livro-completo-pdf": (
        "Sociologia Fundamental e Ética Fundamental",
        "sociologia-fundamental-e-etica-fundamental",
        "Livro completo",
        True,
        "cultura-sociedade",
        6,
    ),
    "filosofia-da-crise-pdf": (
        "Filosofia da Crise",
        "filosofia-da-crise",
        "PDF",
        True,
        "cultura-sociedade",
        7,
    ),
    "filosofia-da-crise-pdf-2": (
        "Filosofia da Crise",
        "filosofia-da-crise",
        "PDF (cópia)",
        False,
        "cultura-sociedade",
        7,
    ),
    "tratado-de-economia-vol-i-pdf": (
        "Tratado de Economia, vol. I",
        "tratado-de-economia-vol-i",
        "PDF",
        True,
        "cultura-sociedade",
        8,
    ),
    "tratado-de-economia-volume-i-pdf": (
        "Tratado de Economia, vol. I",
        "tratado-de-economia-vol-i",
        "PDF (cópia)",
        False,
        "cultura-sociedade",
        8,
    ),
    "tratado-de-economia-vol-ii-pdf": (
        "Tratado de Economia, vol. II",
        "tratado-de-economia-vol-ii",
        "PDF",
        True,
        "cultura-sociedade",
        8,
    ),
    "tratado-de-economia-2-livro-completo-pdf": (
        "Tratado de Economia, vol. II",
        "tratado-de-economia-vol-ii",
        "Livro completo",
        False,
        "cultura-sociedade",
        8,
    ),
    "o-homem-perante-o-infinito-pdf": (
        "O Homem perante o Infinito",
        "o-homem-perante-o-infinito",
        "PDF",
        True,
        "teologia-religiao",
        9,
    ),
    "o-homem-perante-o-infinito-teologia-livro-completo-pdf": (
        "O Homem perante o Infinito",
        "o-homem-perante-o-infinito",
        "Teologia, livro completo",
        False,
        "teologia-religiao",
        9,
    ),
    "filosofia-concreta-vol-1-logos-pdf": (
        "Filosofia Concreta, vol. 1",
        "filosofia-concreta-vol-1",
        "Logos",
        True,
        "filosofia-concreta",
        10,
    ),
    "filosofia-concreta-tomo-1-pdf": (
        "Filosofia Concreta, vol. 1",
        "filosofia-concreta-vol-1",
        "Tomo 1",
        False,
        "filosofia-concreta",
        10,
    ),
    "filosofia-concreta-vol-2-logos-pdf": (
        "Filosofia Concreta, vol. 2",
        "filosofia-concreta-vol-2",
        "Logos",
        True,
        "filosofia-concreta",
        10,
    ),
    "filosofia-concreta-tomo-ii-pdf": (
        "Filosofia Concreta, vol. 2",
        "filosofia-concreta-vol-2",
        "Tomo II",
        False,
        "filosofia-concreta",
        10,
    ),
    "filosofia-concreta-vol-3-logos-pdf": (
        "Filosofia Concreta, vol. 3",
        "filosofia-concreta-vol-3",
        "Logos",
        True,
        "filosofia-concreta",
        10,
    ),
    "filosofia-concreta-tomo-3-pdf": (
        "Filosofia Concreta, vol. 3",
        "filosofia-concreta-vol-3",
        "Tomo 3",
        False,
        "filosofia-concreta",
        10,
    ),
    "filosofia-concreta-dos-valores-pdf": (
        "Filosofia Concreta dos Valores",
        "filosofia-concreta-dos-valores",
        "PDF",
        True,
        "filosofia-concreta",
        None,
    ),
    "a-casa-das-paredes-geladas-logos-pdf": (
        "A Casa das Paredes Geladas",
        "a-casa-das-paredes-geladas",
        "Logos",
        True,
        "ensaios-gerais",
        None,
    ),
    "a-sabedoria-da-unidade-pdf": (
        "A Sabedoria da Unidade",
        "a-sabedoria-da-unidade",
        "PDF",
        True,
        "mathesis-megiste",
        None,
    ),
    "a-sabedoria-das-leis-eternas-pdf": (
        "A Sabedoria das Leis Eternas",
        "a-sabedoria-das-leis-eternas",
        "PDF",
        True,
        "mathesis-megiste",
        None,
    ),
    "a-sabedoria-do-ser-e-do-nada-v-i-pdf": (
        "A Sabedoria do Ser e do Nada, vol. I",
        "a-sabedoria-do-ser-e-do-nada-vol-i",
        "PDF",
        True,
        "mathesis-megiste",
        None,
    ),
    "a-sabedoria-do-ser-e-do-nada-v-ii-pdf": (
        "A Sabedoria do Ser e do Nada, vol. II",
        "a-sabedoria-do-ser-e-do-nada-vol-ii",
        "PDF",
        True,
        "mathesis-megiste",
        None,
    ),
    "a-sabedoria-do-ser-e-do-nada-volumes-i-ii-pdf": (
        "A Sabedoria do Ser e do Nada, vols. I e II",
        "a-sabedoria-do-ser-e-do-nada-vols-i-ii",
        "Volumes reunidos",
        True,
        "mathesis-megiste",
        None,
    ),
    "a-sabedoria-dos-principios-pdf": (
        "A Sabedoria dos Princípios",
        "a-sabedoria-dos-principios",
        "PDF",
        True,
        "mathesis-megiste",
        None,
    ),
    "ale-m-do-bem-e-do-mal-prelu-dio-de-uma-filosofia-do-futuro-pdf": (
        "Além do Bem e do Mal",
        "alem-do-bem-e-do-mal",
        "Prelúdio de uma filosofia do futuro",
        True,
        "traducoes-comentadas",
        None,
    ),
    "antologia-de-famosos-discursos-brasileiros-pdf": (
        "Antologia de Famosos Discursos Brasileiros",
        "antologia-de-famosos-discursos-brasileiros",
        "PDF",
        True,
        "cultura-sociedade",
        None,
    ),
    "analise-dialetica-do-marxismo-pdf": (
        "Análise Dialética do Marxismo",
        "analise-dialetica-do-marxismo",
        "PDF",
        True,
        "logica-dialetica",
        None,
    ),
    "analise-de-temas-sociais-vol-i-pdf": (
        "Análise de Temas Sociais, vol. I",
        "analise-de-temas-sociais-vol-i",
        "PDF",
        True,
        "ensaios-gerais",
        None,
    ),
    "analise-de-temas-sociais-vol-ii-pdf": (
        "Análise de Temas Sociais, vol. II",
        "analise-de-temas-sociais-vol-ii",
        "PDF",
        True,
        "ensaios-gerais",
        None,
    ),
    "analise-de-temas-sociais-02-pdf": (
        "Análise de Temas Sociais, vol. II",
        "analise-de-temas-sociais-vol-ii",
        "PDF (cópia)",
        False,
        "ensaios-gerais",
        None,
    ),
    "analise-de-temas-sociais-vol-iii-pdf": (
        "Análise de Temas Sociais, vol. III",
        "analise-de-temas-sociais-vol-iii",
        "PDF",
        True,
        "ensaios-gerais",
        None,
    ),
    "analise-de-temas-sociais-03-pdf": (
        "Análise de Temas Sociais, vol. III",
        "analise-de-temas-sociais-vol-iii",
        "PDF (cópia)",
        False,
        "ensaios-gerais",
        None,
    ),
    "aristoteles-e-as-mutacoes-pdf-2": (
        "Aristóteles e as Mutações",
        "aristoteles-e-as-mutacoes",
        "PDF",
        True,
        "traducoes-comentadas",
        None,
    ),
    "aristoteles-e-as-mutacoes-pdf": (
        "Aristóteles e as Mutações",
        "aristoteles-e-as-mutacoes",
        "Digitalização em alta resolução",
        False,
        "traducoes-comentadas",
        None,
    ),
    "aristoteles-das-categorias-traducao-notas-e-comentarios-de-mfs-2ed-pdf": (
        "Das Categorias, de Aristóteles",
        "das-categorias-de-aristoteles",
        "Tradução, notas e comentários, 2ª ed.",
        True,
        "traducoes-comentadas",
        None,
    ),
    "das-categorias-de-aristoteles-pdf": (
        "Das Categorias, de Aristóteles",
        "das-categorias-de-aristoteles",
        "PDF",
        False,
        "traducoes-comentadas",
        None,
    ),
    "das-categorias-pdf": (
        "Das Categorias, de Aristóteles",
        "das-categorias-de-aristoteles",
        "PDF (cópia)",
        False,
        "traducoes-comentadas",
        None,
    ),
    "aspectos-dos-ciclos-culturais-pdf": (
        "Aspectos dos Ciclos Culturais",
        "aspectos-dos-ciclos-culturais",
        "PDF",
        True,
        "ensaios-gerais",
        None,
    ),
    "assim-deus-falou-aos-homens-e-apologos-pdf": (
        "Assim Deus falou aos Homens e Apólogos",
        "assim-deus-falou-aos-homens-e-apologos",
        "PDF",
        True,
        "teologia-religiao",
        None,
    ),
    "brasil-um-pais-sem-esperanca-pdf": (
        "Brasil, Um País sem Esperança",
        "brasil-um-pais-sem-esperanca",
        "PDF",
        True,
        "ensaios-gerais",
        None,
    ),
    "certas-subtilezas-humanas-aforismos-e-pensamentos-pdf": (
        "Certas Subtilezas Humanas",
        "certas-subtilezas-humanas",
        "Aforismos e pensamentos",
        True,
        "ensaios-gerais",
        None,
    ),
    "certas-subtilezas-humanas-pdf": (
        "Certas Subtilezas Humanas",
        "certas-subtilezas-humanas",
        "PDF",
        False,
        "ensaios-gerais",
        None,
    ),
    "convite-a-filosofia-e-a-historia-da-filosofia-pdf": (
        "Convite à Filosofia e à História da Filosofia",
        "convite-a-filosofia-e-a-historia-da-filosofia",
        "PDF",
        True,
        "ensaios-gerais",
        None,
    ),
    "convite-a-historia-vol-1-pdf": (
        "Convite à História, vol. 1",
        "convite-a-historia-vol-1",
        "PDF",
        True,
        "ensaios-gerais",
        None,
    ),
    "convite-a-historia-vol-2-pdf": (
        "Convite à História, vol. 2",
        "convite-a-historia-vol-2",
        "PDF",
        True,
        "ensaios-gerais",
        None,
    ),
    "cristianismo-a-religiao-do-homem-pdf": (
        "Cristianismo, a Religião do Homem",
        "cristianismo-a-religiao-do-homem",
        "PDF",
        True,
        "teologia-religiao",
        None,
    ),
    "curso-de-oratoria-e-retorica-9-ed-pdf": (
        "Curso de Oratória e Retórica",
        "curso-de-oratoria-e-retorica",
        "9ª edição",
        True,
        "cultura-sociedade",
        None,
    ),
    "curso-de-oratoria-e-retorica-pdf": (
        "Curso de Oratória e Retórica",
        "curso-de-oratoria-e-retorica",
        "PDF",
        False,
        "cultura-sociedade",
        None,
    ),
    "curso-de-oratoria-e-retorica-pdf-2": (
        "Curso de Oratória e Retórica",
        "curso-de-oratoria-e-retorica",
        "PDF (cópia)",
        False,
        "cultura-sociedade",
        None,
    ),
    "curso-de-oratoria-e-retorica-pdf-3": (
        "Curso de Oratória e Retórica",
        "curso-de-oratoria-e-retorica",
        "PDF (outra cópia)",
        False,
        "cultura-sociedade",
        None,
    ),
    "praticas-de-oratoria-pdf": (
        "Curso de Oratória e Retórica",
        "curso-de-oratoria-e-retorica",
        "Práticas de Oratória",
        False,
        "cultura-sociedade",
        None,
    ),
    "curso-de-integracao-pessoal-pdf": (
        "Curso de Integração Pessoal",
        "curso-de-integracao-pessoal",
        "PDF",
        True,
        "ensaios-gerais",
        None,
    ),
    "curso-de-integracao-social-pdf": (
        "Curso de Integração Social",
        "curso-de-integracao-social",
        "PDF",
        True,
        "cultura-sociedade",
        None,
    ),
    "dialetica-concreta-pdf": (
        "Dialética Concreta",
        "dialetica-concreta",
        "PDF",
        True,
        "logica-dialetica",
        None,
    ),
    "enciclopedia-1-pdf": (
        "Enciclopédia, volume 1",
        "enciclopedia-volume-1",
        "Fragmento digital",
        True,
        "ensaios-gerais",
        None,
    ),
    "erros-na-filosofia-da-natureza-pdf": (
        "Erros na Filosofia da Natureza",
        "erros-na-filosofia-da-natureza",
        "PDF",
        True,
        "ensaios-gerais",
        None,
    ),
    "erros-na-filosofia-da-natureza-pdf-2": (
        "Erros na Filosofia da Natureza",
        "erros-na-filosofia-da-natureza",
        "PDF (cópia)",
        False,
        "ensaios-gerais",
        None,
    ),
    "filosofia-e-historia-da-cultura-vol-i-pdf": (
        "Filosofia e História da Cultura, vol. I",
        "filosofia-e-historia-da-cultura-vol-i",
        "PDF",
        True,
        "ensaios-gerais",
        None,
    ),
    "filosofia-e-historia-da-cultura-1-livro-completo-pdf": (
        "Filosofia e História da Cultura, vol. I",
        "filosofia-e-historia-da-cultura-vol-i",
        "Livro completo",
        False,
        "ensaios-gerais",
        None,
    ),
    "filosofia-e-histo-ria-da-cultura-vol-i-pdf": (
        "Filosofia e História da Cultura, vol. I",
        "filosofia-e-historia-da-cultura-vol-i",
        "PDF (cópia)",
        False,
        "ensaios-gerais",
        None,
    ),
    "filosofia-e-hista-ria-da-cultura-01-pdf": (
        "Filosofia e História da Cultura, vol. I",
        "filosofia-e-historia-da-cultura-vol-i",
        "PDF (outra cópia)",
        False,
        "ensaios-gerais",
        None,
    ),
    "filosofia-e-historia-da-cultura-vol-ii-pdf": (
        "Filosofia e História da Cultura, vol. II",
        "filosofia-e-historia-da-cultura-vol-ii",
        "PDF",
        True,
        "ensaios-gerais",
        None,
    ),
    "filosofia-e-historia-da-cultura-2-livro-completo-pdf": (
        "Filosofia e História da Cultura, vol. II",
        "filosofia-e-historia-da-cultura-vol-ii",
        "Livro completo",
        False,
        "ensaios-gerais",
        None,
    ),
    "mario-ferreira-dos-santos-filosofia-e-histria-da-cultura-02-pdf": (
        "Filosofia e História da Cultura, vol. II",
        "filosofia-e-historia-da-cultura-vol-ii",
        "PDF (cópia)",
        False,
        "ensaios-gerais",
        None,
    ),
    "filosofia-e-historia-da-cultura-vol-iii-pdf": (
        "Filosofia e História da Cultura, vol. III",
        "filosofia-e-historia-da-cultura-vol-iii",
        "PDF",
        True,
        "ensaios-gerais",
        None,
    ),
    "filosofia-e-historia-da-cultura-3-livro-completo-pdf": (
        "Filosofia e História da Cultura, vol. III",
        "filosofia-e-historia-da-cultura-vol-iii",
        "Livro completo",
        False,
        "ensaios-gerais",
        None,
    ),
    "filosofias-da-afirmacao-e-da-negacao-pdf": (
        "Filosofias da Afirmação e da Negação",
        "filosofias-da-afirmacao-e-da-negacao",
        "PDF",
        True,
        "ensaios-gerais",
        None,
    ),
    "filosofias-da-afirmac-a-o-e-da-negac-a-o-pdf": (
        "Filosofias da Afirmação e da Negação",
        "filosofias-da-afirmacao-e-da-negacao",
        "PDF (cópia)",
        False,
        "ensaios-gerais",
        None,
    ),
    "grandezas-e-miserias-da-logistica-pdf": (
        "Grandezas e Misérias da Logística",
        "grandezas-e-miserias-da-logistica",
        "PDF",
        True,
        "ensaios-gerais",
        None,
    ),
    "invasao-vertical-dos-barbaros-pdf": (
        "Invasão Vertical dos Bárbaros",
        "invasao-vertical-dos-barbaros",
        "PDF",
        True,
        "cultura-sociedade",
        None,
    ),
    "invasao-vertical-dos-barbaros-pdf-2": (
        "Invasão Vertical dos Bárbaros",
        "invasao-vertical-dos-barbaros",
        "PDF (cópia)",
        False,
        "cultura-sociedade",
        None,
    ),
    (
        "porfirio-isagoge-traducao-notas-e-comentarios-de-mario-ferreira-dos-santos-"
        "edicao-contra-os-academicos-pdf"
    ): (
        "Isagoge, de Porfírio",
        "isagoge-de-porfirio",
        "Tradução, notas e comentários",
        True,
        "traducoes-comentadas",
        None,
    ),
    "porfirio-isagoge-pdf": (
        "Isagoge, de Porfírio",
        "isagoge-de-porfirio",
        "PDF",
        False,
        "traducoes-comentadas",
        None,
    ),
    "isagoge-de-porfirio-pdf": (
        "Isagoge, de Porfírio",
        "isagoge-de-porfirio",
        "PDF (cópia)",
        False,
        "traducoes-comentadas",
        None,
    ),
    "porfirio-isagoge-doc": (
        "Isagoge, de Porfírio",
        "isagoge-de-porfirio",
        "DOC",
        False,
        "traducoes-comentadas",
        None,
    ),
    "livro-sobre-deus-doc": (
        "Livro sobre Deus",
        "livro-sobre-deus",
        "DOC",
        True,
        "teologia-religiao",
        None,
    ),
    "mfs-demonstracao-do-principio-de-odt": (
        "Demonstração do princípio",
        "demonstracao-do-principio",
        "ODT, título incompleto no arquivo",
        True,
        "ensaios-gerais",
        None,
    ),
    "metodos-logicos-e-dialeticos-vol-i-pdf": (
        "Métodos Lógicos e Dialéticos, vol. I",
        "metodos-logicos-e-dialeticos-vol-i",
        "PDF",
        True,
        "logica-dialetica",
        None,
    ),
    "metodos-logicos-e-dialecticos-i-pdf": (
        "Métodos Lógicos e Dialéticos, vol. I",
        "metodos-logicos-e-dialeticos-vol-i",
        "Dialécticos I",
        False,
        "logica-dialetica",
        None,
    ),
    "metodos-logicos-e-dialeticos-vol-i-pdf-2": (
        "Métodos Lógicos e Dialéticos, vol. I",
        "metodos-logicos-e-dialeticos-vol-i",
        "PDF (cópia)",
        False,
        "logica-dialetica",
        None,
    ),
    "metodos-logicos-e-dialeticos-i-pdf": (
        "Métodos Lógicos e Dialéticos, vol. I",
        "metodos-logicos-e-dialeticos-vol-i",
        "PDF (outra cópia)",
        False,
        "logica-dialetica",
        None,
    ),
    "metodos-logicos-e-dialeticos-vol-ii-pdf": (
        "Métodos Lógicos e Dialéticos, vol. II",
        "metodos-logicos-e-dialeticos-vol-ii",
        "PDF",
        True,
        "logica-dialetica",
        None,
    ),
    "metodos-logicos-e-dialecticos-ii-pdf": (
        "Métodos Lógicos e Dialéticos, vol. II",
        "metodos-logicos-e-dialeticos-vol-ii",
        "Dialécticos II",
        False,
        "logica-dialetica",
        None,
    ),
    "metodos-logicos-e-dialeticos-vol-ii-pdf-2": (
        "Métodos Lógicos e Dialéticos, vol. II",
        "metodos-logicos-e-dialeticos-vol-ii",
        "PDF (cópia)",
        False,
        "logica-dialetica",
        None,
    ),
    "metodos-logicos-e-dialeticos-vol-iii-pdf": (
        "Métodos Lógicos e Dialéticos, vol. III",
        "metodos-logicos-e-dialeticos-vol-iii",
        "PDF",
        True,
        "logica-dialetica",
        None,
    ),
    "ma-todos-la-gicos-e-diala-cticos-iii-pdf": (
        "Métodos Lógicos e Dialéticos, vol. III",
        "metodos-logicos-e-dialeticos-vol-iii",
        "Dialécticos III",
        False,
        "logica-dialetica",
        None,
    ),
    "metodos-logicos-e-dialeticos-vol-iii-pdf-2": (
        "Métodos Lógicos e Dialéticos, vol. III",
        "metodos-logicos-e-dialeticos-vol-iii",
        "PDF (cópia)",
        False,
        "logica-dialetica",
        None,
    ),
    "noologia-geral-pdf": (
        "Noologia Geral",
        "noologia-geral",
        "PDF",
        True,
        "teoria-mente",
        None,
    ),
    "noologia-pdf": (
        "Noologia Geral",
        "noologia-geral",
        "PDF (cópia)",
        False,
        "teoria-mente",
        None,
    ),
    "noologia-geral-livro-completo-pdf": (
        "Noologia Geral",
        "noologia-geral",
        "Livro completo",
        False,
        "teoria-mente",
        None,
    ),
    "o-apocalipse-de-sao-joao-pdf": (
        "O Apocalipse de São João",
        "o-apocalipse-de-sao-joao",
        "PDF",
        True,
        "teologia-religiao",
        None,
    ),
    "o-homem-que-nasceu-postumo-pdf": (
        "O Homem que Nasceu Póstumo",
        "o-homem-que-nasceu-postumo",
        "PDF",
        True,
        "ensaios-gerais",
        None,
    ),
    "o-homem-que-nasceu-postumo-pdf-2": (
        "O Homem que Nasceu Póstumo",
        "o-homem-que-nasceu-postumo",
        "PDF (cópia)",
        False,
        "ensaios-gerais",
        None,
    ),
    "o-problema-social-pdf": (
        "O Problema Social",
        "o-problema-social",
        "PDF",
        True,
        "cultura-sociedade",
        None,
    ),
    "mario-ferreira-dos-santos-o-problema-social-vol-ix-pdf": (
        "O Problema Social",
        "o-problema-social",
        "Vol. IX",
        False,
        "cultura-sociedade",
        None,
    ),
    "o-um-e-o-multiplo-em-platao-pdf": (
        "O Um e o Múltiplo em Platão",
        "o-um-e-o-multiplo-em-platao",
        "PDF",
        True,
        "traducoes-comentadas",
        None,
    ),
    "origem-dos-grandes-erros-filosoficos-pdf-2": (
        "Origem dos Grandes Erros Filosóficos",
        "origem-dos-grandes-erros-filosoficos",
        "PDF",
        True,
        "ensaios-gerais",
        None,
    ),
    "origem-dos-grandes-erros-filosoficos-pdf-3": (
        "Origem dos Grandes Erros Filosóficos",
        "origem-dos-grandes-erros-filosoficos",
        "PDF (cópia)",
        False,
        "ensaios-gerais",
        None,
    ),
    "origem-dos-grandes-erros-filosoficos-pdf": (
        "Origem dos Grandes Erros Filosóficos",
        "origem-dos-grandes-erros-filosoficos",
        "Fragmento digital",
        False,
        "ensaios-gerais",
        None,
    ),
    "pitagoras-e-o-tema-do-numero-pdf": (
        "Pitágoras e o Tema do Número",
        "pitagoras-e-o-tema-do-numero",
        "PDF",
        True,
        "mathesis-megiste",
        None,
    ),
    "pitagoras-e-o-tema-do-numero-pdf-2": (
        "Pitágoras e o Tema do Número",
        "pitagoras-e-o-tema-do-numero",
        "PDF (cópia)",
        False,
        "mathesis-megiste",
        None,
    ),
    "pitagoras-e-o-tema-do-numero-pdf-3": (
        "Pitágoras e o Tema do Número",
        "pitagoras-e-o-tema-do-numero",
        "Digitalização em alta resolução",
        False,
        "mathesis-megiste",
        None,
    ),
    "platao-protagoras-pdf": (
        "Protágoras, de Platão",
        "protagoras-de-platao",
        "PDF",
        True,
        "traducoes-comentadas",
        None,
    ),
    "platao-protagoras-pdf-2": (
        "Protágoras, de Platão",
        "protagoras-de-platao",
        "PDF (cópia)",
        False,
        "traducoes-comentadas",
        None,
    ),
    "protagoras-pdf": (
        "Protágoras, de Platão",
        "protagoras-de-platao",
        "Digitalização em alta resolução",
        False,
        "traducoes-comentadas",
        None,
    ),
    "paginas-varias-pdf": ("Páginas Várias", "paginas-varias", "PDF", True, "ensaios-gerais", None),
    "teoria-geral-das-tensoes-pdf": (
        "Teoria Geral das Tensões",
        "teoria-geral-das-tensoes",
        "PDF",
        True,
        "filosofia-concreta",
        None,
    ),
    "tratado-de-simbolica-pdf": (
        "Tratado de Simbólica",
        "tratado-de-simbolica",
        "PDF",
        True,
        "teoria-mente",
        None,
    ),
    "tecnica-do-discurso-moderno-pdf": (
        "Técnica do Discurso Moderno",
        "tecnica-do-discurso-moderno",
        "PDF",
        True,
        "ensaios-gerais",
        None,
    ),
    "tecnica-do-discurso-moderno-livro-completo-pdf": (
        "Técnica do Discurso Moderno",
        "tecnica-do-discurso-moderno",
        "Livro completo",
        False,
        "ensaios-gerais",
        None,
    ),
    "verdade-uma-investigacao-contra-os-academicos-pdf": (
        "Verdade, Uma Investigação (Contra os Acadêmicos)",
        "verdade-uma-investigacao",
        "PDF",
        True,
        "ensaios-gerais",
        None,
    ),
    "versos-aureos-de-pitagoras-pdf": (
        "Versos Áureos de Pitágoras",
        "versos-aureos-de-pitagoras",
        "PDF",
        True,
        "mathesis-megiste",
        None,
    ),
    "vida-nao-e-argumento-pdf": (
        "Vida não é Argumento",
        "vida-nao-e-argumento",
        "PDF",
        True,
        "ensaios-gerais",
        None,
    ),
    "mario-ferreira-dos-santos-docx": (
        "Texto avulso sobre Mário Ferreira dos Santos",
        "texto-avulso-mario-ferreira-dos-santos",
        "DOCX",
        True,
        "ensaios-gerais",
        None,
    ),
    "sentido-da-filosofia-pdf": (
        "Sentido da Filosofia",
        "sentido-da-filosofia",
        "Fragmento digital",
        True,
        "ensaios-gerais",
        None,
    ),
    "valores-filosofia-pdf": (
        "Valores",
        "valores-filosofia",
        "Fragmento digital",
        True,
        "filosofia-concreta",
        None,
    ),
}

AUDIO_META: dict[str, tuple[str, str]] = {
    "audio-as-leis-as-leis": ("As Leis", "As Leis"),
    "audio-cibernetica-cibernetica": ("Cibernética", "Cibernética"),
    "audio-concepcaodel-concepcaodeliberdade-em-sao-tomas-de-aqui": (
        "Concepção de Liberdade em São Tomás de Aquino",
        "São Tomás",
    ),
    "audio-conferencia-conferencia-sobre-chardin": ("Conferência sobre Chardin", "Chardin"),
    "audio-da-finalidad-da-finalidade": ("Da Finalidade", "Finalidade"),
    "audio-das-ideias-e-das-ideias-eternas": ("Das Ideias Eternas", "Ideias Eternas"),
    "audio-encontros-fi-encontros-filosoficos-4": ("Encontros Filosóficos 4", "Encontros 4"),
    "audio-encontros-fi-encontros-filosoficos-3": ("Encontros Filosóficos 3", "Encontros 3"),
    "audio-juventude-tr-juventude-transviada": ("Juventude Transviada", "Juventude"),
    "audio-mfs-1-mfs-1": ("MFS 1", "MFS-A1"),
    "audio-mfs-2-mfs-2": ("MFS 2", "MFS-A2"),
    "audio-mfs-4-mfs-4": ("MFS 4", "MFS-A4"),
    "audio-mfs02-palestra-no-centro-convivium-1964-parte-1": (
        "Palestra no Centro Convivium, 1964 — Parte 1",
        "MFS02-1",
    ),
    "audio-mfs02-palestra-no-centro-convivium-1964-parte-2": (
        "Palestra no Centro Convivium, 1964 — Parte 2",
        "MFS02-2",
    ),
    "audio-mfs02-palestra-no-centro-convivium-1964-parte-3": (
        "Palestra no Centro Convivium, 1964 — Parte 3",
        "MFS02-3",
    ),
    "audio-mfs04-da-abstracao-e-da-metafisica": ("Da Abstração e da Metafísica", "MFS04"),
    "audio-mfs07-simbolica-e-ordem-religiosa-hinduismo-budismo-sa": (
        "Simbólica e Ordem Religiosa: Hinduísmo, Budismo, Santo Inácio",
        "MFS07",
    ),
    "audio-mfs08-exemplos-de-filosofias-nos-diversos-periodos-da-": (
        "Exemplos de Filosofias nos diversos períodos da História",
        "MFS08",
    ),
    "audio-mfs09-sobre-a-eternidade": ("Sobre a Eternidade", "MFS09"),
    "audio-mfs11-filosofia-especulativa-e-filosofia-pratica": (
        "Filosofia Especulativa e Filosofia Prática",
        "MFS11",
    ),
    "audio-mfs15-a-luta-pelo-poder": ("A Luta pelo Poder", "MFS15"),
    "audio-mfs17-palestras-sobre-literatura-indu": ("Palestras sobre Literatura Hindu", "MFS17"),
    "audio-mfs24-palestras-sobre-a-analogia-do-ser": ("Palestras sobre a Analogia do Ser", "MFS24"),
    "audio-mfs26-repostas-e-perguntas-diversos": ("Respostas e Perguntas Diversas", "MFS26"),
    "audio-mfs27-sobre-a-incredubilidade": ("Sobre a Incredulidade", "MFS27"),
    "audio-mfs28-sobre-a-matematica": ("Sobre a Matemática", "MFS28"),
    "audio-mfs29-sobre-a-verdade": ("Sobre a Verdade", "MFS29"),
    "audio-mfs31-sobre-o-ceticismo": ("Sobre o Ceticismo", "MFS31"),
    "audio-mfs32-prof-dr-pe": (
        "Inquérito Filosófico com o Pe. Stanislavs Ladusãns",
        "MFS32",
    ),
    "audio-11-aulaeconomiamoderna-curso-de-economia-moderna-11-au": (
        "11ª aula",
        "ECO-11",
    ),
    "audio-12-aulaeconomiamoderna-curso-de-economia-moderna-12-au": (
        "12ª aula",
        "ECO-12",
    ),
    "audio-1-aulaeconomiamoderna-curso-de-economia-moderna-1-aula": (
        "1ª aula",
        "ECO-01",
    ),
    "audio-2-aulaeconomiamoderna-curso-de-economia-moderna-2-aula": (
        "2ª aula",
        "ECO-02",
    ),
    "audio-4-aulaeconomiamoderna-curso-de-economia-moderna-4-aula": (
        "4ª aula",
        "ECO-04",
    ),
    "audio-10-aula-psicologia-curso-de-psicologia-10-aula-psicolo": (
        "10ª aula",
        "PSI-10",
    ),
    "audio-10-aula-psicologiafita45-curso-de-psicologia-10-aula-p": (
        "10ª aula, fita 45",
        "PSI-10b",
    ),
    "audio-11-aulapsicologia-curso-de-psicologia-11-aulapsicologi": (
        "11ª aula",
        "PSI-11",
    ),
    "audio-12-aulapsicologia-curso-de-psicologia-12-aulapsicologi": (
        "12ª aula",
        "PSI-12",
    ),
    "audio-12-aulapsicologiaa3-curso-de-psicologia-12-aulapsicolo": (
        "12ª aula, lado A3",
        "PSI-12b",
    ),
    "audio-1-aula-de-dialetica-concreta-da-sociologia-aulas-de-di": (
        "1ª aula de dialética concreta da sociologia",
        "DIA-01",
    ),
    "audio-2-aula-de-dialetica-concreta-da-sociologia-aulas-de-di": (
        "2ª aula de dialética concreta da sociologia",
        "DIA-02",
    ),
    "audio-aula-de-dialetica-continuacao-aulas-de-dialetica-concr": (
        "Aula de dialética (continuação)",
        "DIA-03",
    ),
    "audio-dialetica-concreta-sao-bento-aulas-de-dialetica-concre": (
        "Dialética concreta (São Bento)",
        "DIA-04",
    ),
    "audio-dialetica-da-sociologia-aulas-de-dialetica-concreta-di": (
        "Dialética da Sociologia",
        "DIA-05",
    ),
    "audio-dialetica-da-sociologia-2-aulas-de-dialetica-concreta-": (
        "Dialética da Sociologia 2",
        "DIA-06",
    ),
    "audio-aula-de-dialetica-faculdade-n-s-medianeira-aulas-de-di": (
        "Aula de dialética, Faculdade N. S. Medianeira",
        "DIA-07",
    ),
}


def nfc(value: str) -> str:
    return unicodedata.normalize("NFC", value)


def format_duration(seconds: int) -> str:
    hours, rem = divmod(seconds, 3600)
    mins, secs = divmod(rem, 60)
    if hours:
        return f"{hours}:{mins:02d}:{secs:02d}"
    return f"{mins:02d}:{secs:02d}"


def clean_obras(obras: list[dict[str, Any]]) -> list[dict[str, Any]]:
    missing = [item["id"] for item in obras if item["id"] not in OBRA_META]
    if missing:
        raise SystemExit(f"Obras sem metadados de limpeza: {missing}")

    cleaned: list[dict[str, Any]] = []
    for item in obras:
        titulo, grupo, edicao, preferida, categoria, tomo = OBRA_META[item["id"]]
        updated = dict(item)
        updated["titulo"] = nfc(titulo)
        updated["grupo"] = grupo
        updated["edicao"] = nfc(edicao)
        updated["preferida"] = preferida
        updated["categoria"] = categoria
        updated["tomo_enciclopedia"] = tomo
        updated["tags"] = [categoria, item["formato"].lower(), grupo]
        cleaned.append(updated)

    groups: dict[str, list[dict[str, Any]]] = {}
    for item in cleaned:
        groups.setdefault(item["grupo"], []).append(item)
    for grupo, items in groups.items():
        preferred = [item for item in items if item["preferida"]]
        if len(preferred) != 1:
            raise SystemExit(f"Grupo {grupo} precisa de exatamente uma edição preferida.")
    return cleaned


def clean_audios(audios: list[dict[str, Any]], durations: dict[str, int]) -> list[dict[str, Any]]:
    cleaned: list[dict[str, Any]] = []
    untitled = 0
    for item in audios:
        updated = dict(item)
        audio_id = item["id"]
        title = nfc(item["titulo"])
        codigo = item["codigo"].strip()
        if audio_id in AUDIO_META:
            title, codigo = AUDIO_META[audio_id]
        elif title.lower().startswith("curso de matese - "):
            title = title.split(" - ", 1)[1]
        if len(title) >= 24 and all(ch in "0123456789abcdef" for ch in title.lower()):
            untitled += 1
            codigo = f"REG-{untitled:02d}"
        seconds = durations.get(audio_id)
        if not isinstance(seconds, int) or seconds <= 0:
            raise SystemExit(f"Duração ausente para {audio_id}")
        updated["titulo"] = nfc(title)
        updated["codigo"] = codigo
        updated["duracao_segundos"] = seconds
        updated["duracao_formatada"] = format_duration(seconds)
        cleaned.append(updated)
    return cleaned


def main() -> None:
    obras = json.loads((DATA_DIR / "obras.json").read_text(encoding="utf-8"))
    audios = json.loads((DATA_DIR / "audios.json").read_text(encoding="utf-8"))
    durations = json.loads(DURATIONS_PATH.read_text(encoding="utf-8"))

    obras = clean_obras(obras)
    audios = clean_audios(audios, durations)

    (DATA_DIR / "obras.json").write_text(
        json.dumps(obras, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    (DATA_DIR / "audios.json").write_text(
        json.dumps(audios, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    grupos = {item["grupo"] for item in obras}
    print(f"Obras: {len(obras)} arquivos, {len(grupos)} obras")
    print(f"Áudios: {len(audios)} com duração")


if __name__ == "__main__":
    main()
