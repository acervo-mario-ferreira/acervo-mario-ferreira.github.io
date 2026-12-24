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
  formatTime,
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
  grupo: string;
  edicao: string;
  preferida: boolean;
}

export interface ObraGrupo {
  grupo: string;
  titulo: string;
  categoria: string;
  tomo_enciclopedia: number | null;
  preferida: Obra;
  edicoes: Obra[];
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
  duracao_segundos: number;
  duracao_formatada: string;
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
  link: string;
  link_rotulo: string;
  link_externo: boolean;
}

export interface ObraRecomendada {
  titulo: string;
  motivo: string;
  obra_id: string;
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

export interface SearchHit {
  id: string;
  kind: 'obra' | 'audio' | 'critica' | 'jornal';
  title: string;
  subtitle: string;
  href: string;
  search: string;
}

const AUDIO_CATEGORY_ORDER: Record<string, number> = {
  conferencias: 1,
  matese: 2,
  dialetica: 3,
  psicologia: 4,
  economia: 5,
  geral: 6,
};

function sortObras(a: Obra, b: Obra): number {
  const ta = a.tomo_enciclopedia ?? Number.MAX_SAFE_INTEGER;
  const tb = b.tomo_enciclopedia ?? Number.MAX_SAFE_INTEGER;
  if (ta !== tb) return ta - tb;
  return a.titulo.localeCompare(b.titulo, 'pt-BR');
}

export const OBRAS: Obra[] = [...(obrasRaw as Obra[])].sort(sortObras);

export const OBRAS_GRUPOS: ObraGrupo[] = (() => {
  const groups = new Map<string, Obra[]>();
  for (const obra of OBRAS) {
    const list = groups.get(obra.grupo) ?? [];
    list.push(obra);
    groups.set(obra.grupo, list);
  }

  return [...groups.values()]
    .map((edicoes) => {
      const preferida = edicoes.find((item) => item.preferida) ?? edicoes[0];
      if (!preferida) {
        throw new Error('Grupo de obra sem edição.');
      }
      return {
        grupo: preferida.grupo,
        titulo: preferida.titulo,
        categoria: preferida.categoria,
        tomo_enciclopedia: preferida.tomo_enciclopedia,
        preferida,
        edicoes: [...edicoes].sort((a, b) => Number(b.preferida) - Number(a.preferida)),
      };
    })
    .sort((a, b) => sortObras(a.preferida, b.preferida));
})();

export const AUDIOS: AudioItem[] = (() => {
  let untitledCounter = 0;
  const enriched: AudioItem[] = (audiosRaw as AudioRaw[]).map((item) => {
    const untitled = isHashTitle(item.titulo);
    if (untitled) untitledCounter += 1;
    return {
      ...item,
      duracao_formatada: item.duracao_formatada || formatTime(item.duracao_segundos),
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
  books: OBRAS_GRUPOS.length,
  arquivos: OBRAS.length,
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
        ? OBRAS_GRUPOS.length
        : OBRAS_GRUPOS.filter((obra) => obra.categoria === slug).length,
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

export function findBookById(obraId: string): Obra | undefined {
  return OBRAS.find((obra) => obra.id === obraId);
}

export function findBookForGuide(titleQuery: string, obraId?: string): Obra | undefined {
  if (obraId) {
    const exact = findBookById(obraId);
    if (exact) return exact;
  }

  const clean = normalizeText(titleQuery.split('(')[0]?.split('/')[0] ?? titleQuery);
  return (
    OBRAS.find(
      (obra) =>
        obra.preferida && obra.formato === 'PDF' && normalizeText(obra.titulo).includes(clean)
    ) ??
    OBRAS.find((obra) => obra.formato === 'PDF' && normalizeText(obra.titulo).includes(clean)) ??
    OBRAS.find((obra) => normalizeText(obra.titulo).includes(clean))
  );
}

export function findAudioForGuide(audioLabel: string): AudioItem | undefined {
  const code = normalizeText(audioLabel.split(' - ')[0] ?? audioLabel);
  const full = normalizeText(audioLabel);
  return AUDIOS.find(
    (audio) =>
      normalizeText(audio.codigo) === code ||
      normalizeText(audio.displayCode) === code ||
      normalizeText(audio.titulo).includes(code) ||
      normalizeText(audio.displayTitle).includes(code) ||
      normalizeText(audio.titulo).includes(full) ||
      normalizeText(audio.displayTitle).includes(full)
  );
}

export const SEARCH_INDEX: SearchHit[] = [
  ...OBRAS_GRUPOS.map((grupo) => ({
    id: grupo.preferida.id,
    kind: 'obra' as const,
    title: grupo.titulo,
    subtitle: `${grupo.edicoes.length} ${grupo.edicoes.length === 1 ? 'arquivo' : 'arquivos'} · ${grupo.preferida.formato}`,
    href: `/biblioteca/?busca=${encodeURIComponent(grupo.titulo)}`,
    search: normalizeText(
      [grupo.titulo, grupo.categoria, ...grupo.edicoes.map((edicao) => `${edicao.edicao} ${edicao.formato}`)].join(
        ' '
      )
    ),
  })),
  ...AUDIOS.map((audio) => ({
    id: audio.id,
    kind: 'audio' as const,
    title: audio.displayTitle,
    subtitle: `${audio.displayCode} · ${audio.duracao_formatada}`,
    href: `/fonoteca/?aula=${encodeURIComponent(audio.displayCode)}`,
    search: normalizeText(
      `${audio.displayTitle} ${audio.titulo} ${audio.displayCode} ${audio.codigo} ${audio.serie}`
    ),
  })),
  ...ARTIGOS.map((artigo) => ({
    id: artigo.id,
    kind: 'critica' as const,
    title: artigo.titulo,
    subtitle: `${artigo.autor} (${artigo.ano})`,
    href: '/fortuna-critica/?filtro=academicos',
    search: normalizeText(`${artigo.titulo} ${artigo.autor} ${artigo.instituicao} ${artigo.resumo}`),
  })),
  ...JORNAIS.map((jornal) => ({
    id: jornal.id,
    kind: 'jornal' as const,
    title: jornal.titulo,
    subtitle: `${jornal.periodico} · ${jornal.data}`,
    href: '/fortuna-critica/?filtro=imprensa',
    search: normalizeText(`${jornal.titulo} ${jornal.periodico} ${jornal.descricao}`),
  })),
];
