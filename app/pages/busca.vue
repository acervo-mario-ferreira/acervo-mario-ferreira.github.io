<script setup lang="ts">
import { SEARCH_INDEX } from '~/utils/catalog';

usePageSeo({
  title: 'Busca no Acervo | Acervo Mário Ferreira dos Santos',
  description:
    'Pesquise obras, aulas gravadas, dissertações e registros de imprensa do Acervo Mário Ferreira dos Santos.',
  path: '/busca/',
});

const KIND_LABELS: Record<string, string> = {
  obra: 'Obra',
  audio: 'Áudio',
  critica: 'Fortuna crítica',
  jornal: 'Imprensa',
};
</script>

<template>
  <div>
    <section class="page-hero">
      <div class="page-hero-inner">
        <nav class="page-breadcrumb" aria-label="Localização">
          <NuxtLink to="/">Início</NuxtLink>
          <span aria-hidden="true">/</span>
          <span>Busca</span>
        </nav>
        <h1 class="page-title">Busca no Acervo</h1>
        <p class="page-subtitle">
          Encontre livros, aulas, dissertações e registros de imprensa em um só lugar.
        </p>
      </div>
    </section>

    <section class="section" data-page-module="busca">
      <div class="catalog-controls">
        <search class="search-box">
          <label for="searchGlobalInput" class="sr-only">Pesquisar em todo o acervo</label>
          <IconSearch :size="20" class="search-icon" />
          <input
            id="searchGlobalInput"
            type="search"
            name="q"
            class="search-input"
            placeholder="Pesquisar obra, aula, autor ou tema..."
            autocomplete="off"
            autocorrect="off"
            autocapitalize="none"
            spellcheck="false"
            enterkeyhint="search"
          >
        </search>
        <div id="buscaStats" class="catalog-stats" role="status" aria-live="polite">
          Digite um termo para pesquisar {{ SEARCH_INDEX.length }} registros.
        </div>
      </div>

      <div id="buscaResults" class="search-results">
        <a
          v-for="hit in SEARCH_INDEX"
          :key="`${hit.kind}-${hit.id}`"
          class="search-hit is-hidden"
          :href="hit.href"
          :data-search="hit.search"
          :data-kind="hit.kind"
        >
          <span class="search-hit-kind">{{ KIND_LABELS[hit.kind] }}</span>
          <strong class="search-hit-title">{{ hit.title }}</strong>
          <span class="search-hit-sub">{{ hit.subtitle }}</span>
        </a>
        <div id="buscaEmptyState" class="empty-state is-hidden">
          <p>Nenhum registro encontrado para esta busca.</p>
        </div>
      </div>
    </section>
  </div>
</template>
