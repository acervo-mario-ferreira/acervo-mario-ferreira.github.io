<script setup lang="ts">
import { BOOK_CATEGORIES, CATALOG_COUNTS, OBRAS } from '~/utils/catalog';

usePageSeo({
  title: 'Biblioteca Digital | Acervo Mário Ferreira dos Santos',
  description:
    'Consulte, pesquise e leia online os 131 volumes digitalizados da obra de Mário Ferreira dos Santos e da Enciclopédia de Ciências Filosóficas.',
  path: '/biblioteca/',
});

const INITIAL_VISIBLE = 24;
</script>

<template>
  <div>
    <section class="page-hero">
      <div class="page-hero-inner">
        <nav class="page-breadcrumb" aria-label="Localização">
          <NuxtLink to="/">Início</NuxtLink>
          <span aria-hidden="true">/</span>
          <span>Biblioteca Digital</span>
        </nav>
        <h1 class="page-title">Obras Escritas &amp; Textos Digitalizados</h1>
        <p class="page-subtitle">
          Consulte e leia online os {{ CATALOG_COUNTS.books }} volumes catalogados: Enciclopédia de Ciências Filosóficas, tratados metafísicos, ensaios e clássicos comentados.
        </p>
      </div>
    </section>

    <section class="section" data-page-module="biblioteca">
      <div class="catalog-controls">
        <div class="search-row">
          <div class="search-box">
            <label for="searchBooksInput" class="sr-only">Pesquisar livros</label>
            <svg class="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
            </svg>
            <input
              id="searchBooksInput"
              type="search"
              class="search-input"
              placeholder="Pesquisar título, tomo ou assunto (ex: logica, tomo 2, pitagoras)..."
              autocomplete="off"
            >
            <button
              id="btnClearBooksSearch"
              type="button"
              class="btn-clear-search is-hidden"
              aria-label="Limpar busca de livros"
              hidden
            >
              ✕
            </button>
          </div>

          <div class="catalog-toolbar-right">
            <label for="formatBooksSelect" class="sr-only">Filtrar por formato</label>
            <select id="formatBooksSelect" class="select-control" aria-label="Filtrar por formato">
              <option value="todos">Todos os formatos</option>
              <option value="pdf">Somente PDF</option>
              <option value="outros">Outros (EPUB/DOC/ODT)</option>
            </select>

            <label for="sortBooksSelect" class="sr-only">Ordenar obras</label>
            <select id="sortBooksSelect" class="select-control" aria-label="Ordenar obras">
              <option value="enciclopedia">Ordem da Enciclopédia</option>
              <option value="az">Título (A–Z)</option>
              <option value="za">Título (Z–A)</option>
              <option value="menor">Menor tamanho</option>
              <option value="maior">Maior tamanho</option>
            </select>
          </div>
        </div>

        <details id="booksFilterDisclosure" class="filters-disclosure" open>
          <summary class="filters-disclosure-summary">
            <span>Filtrar por Categoria Filosófica</span>
            <span aria-hidden="true">▾</span>
          </summary>

          <div id="booksCategories" class="category-chips" role="group" aria-label="Categorias da Biblioteca">
            <button
              v-for="cat in BOOK_CATEGORIES"
              :key="cat.slug"
              type="button"
              class="chip"
              :class="{ active: cat.slug === 'todas' }"
              :data-category="cat.slug"
              :aria-pressed="cat.slug === 'todas' ? 'true' : 'false'"
            >
              {{ cat.label }}
              <span class="chip-count">{{ cat.count }}</span>
            </button>
          </div>
        </details>

        <div class="catalog-meta-row">
          <div id="catalogStats" class="catalog-stats" role="status" aria-live="polite">
            Exibindo {{ INITIAL_VISIBLE }} de {{ CATALOG_COUNTS.books }} volumes do acervo
          </div>
          <button id="btnResetBooksFilters" type="button" class="btn-reset-filters is-hidden" hidden>
            Limpar filtros
          </button>
        </div>
      </div>

      <div id="booksGrid" class="books-grid">
        <BookCard
          v-for="(obra, index) in OBRAS"
          :key="obra.id"
          :obra="obra"
          :hidden-initially="index >= INITIAL_VISIBLE"
        />
        <div id="booksEmptyState" class="empty-state is-hidden">
          <p>Nenhuma obra encontrada para os filtros atuais.</p>
          <button id="btnEmptyResetBooks" type="button" class="btn btn-outline btn-sm">
            Limpar filtros e mostrar tudo
          </button>
        </div>
      </div>

      <div id="booksLoadMoreWrap" class="catalog-load-more">
        <button id="btnLoadMoreBooks" type="button" class="btn btn-outline">
          Carregar mais 24 obras
        </button>
        <span id="booksLoadHint" class="catalog-load-hint">
          Mostrando {{ INITIAL_VISIBLE }} de {{ CATALOG_COUNTS.books }} obras
        </span>
      </div>
    </section>
  </div>
</template>
