import { describe, expect, it } from 'vitest';
import {
  AUDIO_CATEGORIES,
  AUDIOS,
  BOOK_CATEGORIES,
  CATALOG_COUNTS,
  findAudioForGuide,
  findBookForGuide,
  GUIA_ESTUDOS,
  OBRAS,
  OBRAS_GRUPOS,
} from '../app/utils/catalog';

describe('app/utils/catalog', () => {
  it('mantém todas as categorias de livros e áudios com soma exata', () => {
    const bookSum = BOOK_CATEGORIES.filter((c) => c.slug !== 'todas').reduce(
      (acc, c) => acc + c.count,
      0
    );
    expect(bookSum).toBe(OBRAS_GRUPOS.length);
    expect(CATALOG_COUNTS.books).toBe(OBRAS_GRUPOS.length);
    expect(CATALOG_COUNTS.arquivos).toBe(OBRAS.length);

    const audioSum = AUDIO_CATEGORIES.filter((c) => c.slug !== 'todas').reduce(
      (acc, c) => acc + c.count,
      0
    );
    expect(audioSum).toBe(AUDIOS.length);
    expect(CATALOG_COUNTS.audios).toBe(AUDIOS.length);
  });

  it('ordena conferências catalogadas no topo e gravações em hash no final com rótulo humano', () => {
    expect(AUDIOS[0]?.displayCode).toBe('MFS01');
    const last = AUDIOS[AUDIOS.length - 1];
    expect(last?.isUntitledHash).toBe(true);
    expect(last?.displayTitle).toContain('Gravação Histórica');
  });

  it('abre no guia as edições preferidas, e não fragmentos ou o primeiro volume de uma série', () => {
    expect(findBookForGuide('Lógica e Dialética', 'logica-e-dialetica-livro-completo-pdf')?.id).toBe(
      'logica-e-dialetica-livro-completo-pdf'
    );
    expect(findBookForGuide('Métodos Lógicos e Dialéticos, vol. II', 'metodos-logicos-e-dialeticos-vol-ii-pdf')?.id).toBe(
      'metodos-logicos-e-dialeticos-vol-ii-pdf'
    );
    expect(findBookForGuide('Filosofia Concreta, vol. 2', 'filosofia-concreta-vol-2-logos-pdf')?.id).toBe(
      'filosofia-concreta-vol-2-logos-pdf'
    );
    expect(findBookForGuide('Curso de Integração Pessoal', 'curso-de-integracao-pessoal-pdf')?.tamanho_bytes).toBeGreaterThan(
      20_000_000
    );
  });

  it('resolve 100% das obras e áudios recomendados no Guia de Estudos', () => {
    for (const nivel of GUIA_ESTUDOS) {
      for (const obra of nivel.obras_recomendadas) {
        const matched = findBookForGuide(obra.titulo, obra.obra_id);
        expect(matched, `Obra não encontrada: ${obra.titulo}`).toBeDefined();
        expect(matched?.id).toBe(obra.obra_id);
      }
      for (const audio of nivel.audios_recomendados) {
        expect(findAudioForGuide(audio), `Áudio não encontrado: ${audio}`).toBeDefined();
      }
    }
  });

  it('expõe duração catalogada em todas as aulas', () => {
    expect(AUDIOS.every((audio) => audio.duracao_segundos > 0 && audio.duracao_formatada.length > 0)).toBe(
      true
    );
  });
});
