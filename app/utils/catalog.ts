/**
 * Fonte única de dados tipados do Acervo Mário Ferreira dos Santos (importada em build-time).
 */

import artigosRaw from '../../data/artigos_teses.json';
import audiosRaw from '../../data/audios.json';
import cronologiaRaw from '../../data/cronologia.json';
import guiaRaw from '../../data/guia_estudos.json';
import jornaisRaw from '../../data/jornais.json';
import obrasRaw from '../../data/obras.json';
import {
  AUDIO_CATEGORY_LABELS,
  BOOK_CATEGORY_LABELS,
  isHashTitle,
  normalizeText,
} from './text';

export interface Obra {
  id: string;
  titulo: string;
  formato: 'PDF' | 'EPUB' | 'MOBI' | 'DOCX' | 'DOC' | 'ODT';
  categoria: string;
  tomo_enciclopedia: number | null;
  caminho_arquivo: string;
  url_download: string;
  tamanho_bytes: number;
  tamanho_formatado: string;
  md5: string;
  tags: string[];
}

export interface AudioRaw {
  id: string;
  codigo: string;
  titulo: string;
  serie: string;
  categoria: string;
  caminho_arquivo: string;
  url_stream: string;
  tamanho_bytes: number;
  tamanho_formatado: string;
  tags: string[];
}

export interface AudioItem extends AudioRaw {
  isUntitledHash: boolean;
  displayCode: string;
  displayTitle: string;
}

export interface ArtigoAcademico {
  id: string;
  titulo: string;
  autor: string;
  ano: number;
  tipo: string;
  instituicao: string;
  publicacao: string;
  resumo: string;
  palavras_chave: string[];
  link: string;
}

export interface JornalHistorico {
  id: string;
  titulo: string;
  periodico: string;
  data: string;
  autor: string;
  descricao: string;
  topicos: string[];
}

export interface ObraRecomendada {
  titulo: string;
  motivo: string;
}

export interface NivelEstudo {
  nivel: number;
  titulo: string;
  publico: string;
  obras_recomendadas: ObraRecomendada[];
  audios_recomendados: string[];
}

export interface MarcoCronologia {
  ano: string;
  evento: string;
}

export interface CategoryChipSummary {
  slug: string;
  label: string;
  count: number;
}

const AUDIO_CATEGORY_ORDER: Record<string, number> = {
  conferencias: 1,
  matese: 2,
  dialetica: 3,
  psicologia: 4,
  economia: 5,
  geral: 6,
};

export const OBRAS: Obra[] = [...(obrasRaw as Obra[])].sort((a, b) => {
  const ta = a.tomo_enciclopedia ?? Number.MAX_SAFE_INTEGER;
  const tb = b.tomo_enciclopedia ?? Number.MAX_SAFE_INTEGER;
  if (ta !== tb) return ta - tb;
  return a.titulo.localeCompare(b.titulo, 'pt-BR');
});

export const AUDIOS: AudioItem[] = (() => {
  let untitledCounter = 0;
  const enriched: AudioItem[] = (audiosRaw as AudioRaw[]).map((item) => {
    const untitled = isHashTitle(item.titulo);
    if (untitled) untitledCounter += 1;
    return {
      ...item,
      isUntitledHash: untitled,
      displayCode: untitled ? `REG-${String(untitledCounter).padStart(2, '0')}` : item.codigo,
      displayTitle: untitled
        ? `Gravação Histórica #${String(untitledCounter).padStart(2, '0')} (sem título catalogado)`
        : item.titulo,
    };
  });

  return enriched.sort((a, b) => {
    if (a.isUntitledHash !== b.isUntitledHash) {
      return a.isUntitledHash ? 1 : -1;
    }
    const orderA = AUDIO_CATEGORY_ORDER[a.categoria] ?? 99;
    const orderB = AUDIO_CATEGORY_ORDER[b.categoria] ?? 99;
    if (orderA !== orderB) return orderA - orderB;
    return a.displayCode.localeCompare(b.displayCode, 'pt-BR', { numeric: true });
  });
})();

export const ARTIGOS: ArtigoAcademico[] = artigosRaw as ArtigoAcademico[];
export const JORNAIS: JornalHistorico[] = jornaisRaw as JornalHistorico[];
export const GUIA_ESTUDOS: NivelEstudo[] = guiaRaw as NivelEstudo[];
export const CRONOLOGIA: MarcoCronologia[] = cronologiaRaw as MarcoCronologia[];

export const CATALOG_COUNTS = {
  books: OBRAS.length,
  audios: AUDIOS.length,
  critica: ARTIGOS.length + JORNAIS.length,
  artigos: ARTIGOS.length,
  jornais: JORNAIS.length,
  niveis: GUIA_ESTUDOS.length,
  marcos: CRONOLOGIA.length,
};

export const BOOK_CATEGORIES: CategoryChipSummary[] = Object.entries(BOOK_CATEGORY_LABELS).map(
  ([slug, label]) => ({
    slug,
    label,
    count:
      slug === 'todas'
        ? OBRAS.length
        : OBRAS.filter((obra) => obra.categoria === slug).length,
  })
);

export const AUDIO_CATEGORIES: CategoryChipSummary[] = Object.entries(AUDIO_CATEGORY_LABELS).map(
  ([slug, label]) => ({
    slug,
    label,
    count:
      slug === 'todas'
        ? AUDIOS.length
        : AUDIOS.filter((audio) => audio.categoria === slug).length,
  })
);

export function findBookForGuide(titleQuery: string): Obra | undefined {
  const clean = normalizeText(titleQuery.split('(')[0]?.split('/')[0] ?? titleQuery);
  return (
    OBRAS.find((o) => o.formato === 'PDF' && normalizeText(o.titulo).includes(clean)) ??
    OBRAS.find((o) => normalizeText(o.titulo).includes(clean))
  );
}

export function findAudioForGuide(audioLabel: string): AudioItem | undefined {
  const code = normalizeText(audioLabel.split(' - ')[0] ?? audioLabel);
  const full = normalizeText(audioLabel);
  return AUDIOS.find(
    (a) =>
      normalizeText(a.codigo) === code ||
      normalizeText(a.titulo).includes(code) ||
      normalizeText(a.titulo).includes(full)
  );
}
