<script setup lang="ts">
import { findAudioForGuide, findBookForGuide, GUIA_ESTUDOS } from '~/utils/catalog';

usePageSeo({
  title: 'Guia de Estudos | Acervo Mário Ferreira dos Santos',
  description:
    'Roteiro formativo em quatro níveis graduais para estudar a Filosofia Concreta, a Decadialética e a Mathesis Megiste com acesso direto às obras.',
  path: '/guia-estudos/',
});

const enrichedLevels = GUIA_ESTUDOS.map((level) => ({
  ...level,
  books: level.obras_recomendadas.map((b) => ({
    ...b,
    matched: findBookForGuide(b.titulo),
  })),
  audios: level.audios_recomendados.map((label) => ({
    label,
    matched: findAudioForGuide(label),
  })),
}));
</script>

<template>
  <div>
    <section class="page-hero">
      <div class="page-hero-inner">
        <nav class="page-breadcrumb" aria-label="Localização">
          <NuxtLink to="/">Início</NuxtLink>
          <span aria-hidden="true">/</span>
          <span>Guia de Estudos</span>
        </nav>
        <h1 class="page-title">Roteiro Formativo de Estudos</h1>
        <p class="page-subtitle">
          Plano estruturado em quatro níveis graduais. Clique em qualquer obra para abrir o leitor de PDF diretamente ou toque em um áudio-chave para iniciar a aula no player contínuo.
        </p>
      </div>
    </section>

    <section class="section">
      <div id="guiaEstudosTimeline" class="guide-timeline">
        <article v-for="g in enrichedLevels" :key="g.nivel" class="timeline-step">
          <div class="timeline-header">
            <span class="timeline-level">Nível {{ g.nivel }}</span>
            <h2 class="timeline-title">{{ g.titulo }}</h2>
            <p class="timeline-audience">{{ g.publico }}</p>
          </div>

          <div class="timeline-books-list">
            <h3 class="timeline-subhead">Obras Recomendadas</h3>
            <template v-for="book in g.books" :key="book.titulo">
              <button
                v-if="book.matched && book.matched.formato === 'PDF'"
                type="button"
                class="timeline-book-btn"
                :data-open-pdf-url="book.matched.url_download"
                :data-open-pdf-title="book.matched.titulo"
                :data-open-pdf-size="book.matched.tamanho_bytes"
              >
                <span>
                  <strong>{{ book.titulo }}</strong>:
                  <span class="timeline-book-reason">{{ book.motivo }}</span>
                </span>
                <span class="timeline-book-cta">
                  <span>Ler PDF</span>
                  <IconArrowRight :size="14" />
                </span>
              </button>

              <NuxtLink
                v-else
                :to="`/biblioteca/?busca=${encodeURIComponent(book.titulo.split('(')[0]?.trim() || book.titulo)}`"
                class="timeline-book-btn"
              >
                <span>
                  <strong>{{ book.titulo }}</strong>:
                  <span class="timeline-book-reason">{{ book.motivo }}</span>
                </span>
                <span class="timeline-book-cta">
                  <span>Ver na Biblioteca</span>
                  <IconArrowRight :size="14" />
                </span>
              </NuxtLink>
            </template>
          </div>

          <div class="timeline-audios-wrap">
            <h3 class="timeline-subhead">Áudios Chave</h3>
            <div class="timeline-audio-chips">
              <template v-for="audio in g.audios" :key="audio.label">
                <button
                  v-if="audio.matched"
                  type="button"
                  class="chip chip-audio-link"
                  :data-play-audio-id="audio.matched.id"
                  :data-audio-code="audio.matched.displayCode"
                  :data-audio-title="audio.matched.displayTitle"
                  :data-audio-series="audio.matched.serie"
                  :data-audio-url="audio.matched.url_stream"
                >
                  <IconPlay :size="13" />
                  <span>{{ audio.label }}</span>
                </button>
              </template>
            </div>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>
