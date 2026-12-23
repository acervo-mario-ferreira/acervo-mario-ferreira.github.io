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
} from '../app/utils/catalog';

describe('app/utils/catalog', () => {
  it('mantém todas as categorias de livros e áudios com soma exata', () => {
    const bookSum = BOOK_CATEGORIES.filter((c) => c.slug !== 'todas').reduce(
      (acc, c) => acc + c.count,
      0
    );
    expect(bookSum).toBe(OBRAS.length);
    expect(CATALOG_COUNTS.books).toBe(OBRAS.length);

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

  it('resolve 100% das obras e áudios recomendados no Guia de Estudos', () => {
    for (const nivel of GUIA_ESTUDOS) {
      for (const obra of nivel.obras_recomendadas) {
        expect(findBookForGuide(obra.titulo), `Obra não encontrada: ${obra.titulo}`).toBeDefined();
      }
      for (const audio of nivel.audios_recomendados) {
        expect(findAudioForGuide(audio), `Áudio não encontrado: ${audio}`).toBeDefined();
      }
    }
  });
});
