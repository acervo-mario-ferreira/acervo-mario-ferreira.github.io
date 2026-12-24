<script setup lang="ts">
import { ARTIGOS, CATALOG_COUNTS, JORNAIS } from '~/utils/catalog';

usePageSeo({
  title: 'Fortuna Crítica & Hemeroteca | Acervo MFS',
  description:
    'Teses universitárias, dissertações de mestrado, artigos científicos, ensaios críticos e imprensa histórica sobre Mário Ferreira dos Santos.',
  path: '/fortuna-critica/',
});

function isExternalLink(url: string): boolean {
  return /^https?:\/\//i.test(url);
}
</script>

<template>
  <div>
    <section class="page-hero">
      <div class="page-hero-inner">
        <nav class="page-breadcrumb" aria-label="Localização">
          <NuxtLink to="/">Início</NuxtLink>
          <span aria-hidden="true">/</span>
          <span>Fortuna Crítica &amp; Hemeroteca</span>
        </nav>
        <h1 class="page-title">Fortuna Crítica &amp; Hemeroteca</h1>
        <p class="page-subtitle">
          Dissertações, artigos acadêmicos, ensaios críticos e registros históricos da imprensa sobre a vida e a filosofia de Mário Ferreira dos Santos.
        </p>
      </div>
    </section>

    <section class="section" data-page-module="critica">
      <div class="catalog-controls">
        <div id="criticaFilters" class="category-chips" role="group" aria-label="Filtrar Fortuna Crítica">
          <button type="button" class="chip active" data-filter="todos" aria-pressed="true">
            Todos os Registros
            <span class="chip-count">{{ CATALOG_COUNTS.critica }}</span>
          </button>
          <button type="button" class="chip" data-filter="academicos" aria-pressed="false">
            Teses &amp; Artigos
            <span class="chip-count">{{ CATALOG_COUNTS.artigos }}</span>
          </button>
          <button type="button" class="chip" data-filter="imprensa" aria-pressed="false">
            Imprensa Histórica
            <span class="chip-count">{{ CATALOG_COUNTS.jornais }}</span>
          </button>
        </div>
      </div>

      <div id="articlesGrid" class="articles-grid">
        <article
          v-for="art in ARTIGOS"
          :key="art.id"
          class="article-card"
          data-critica-kind="academicos"
        >
          <div>
            <span class="article-type">{{ art.tipo }}</span>
            <h2 class="article-title">{{ art.titulo }}</h2>
            <p class="article-author">{{ art.autor }} ({{ art.ano }}) — {{ art.instituicao }}</p>
            <p class="article-desc">{{ art.resumo }}</p>
            <div v-if="art.palavras_chave.length > 0" class="article-tags">
              <span v-for="tag in art.palavras_chave" :key="tag" class="tag-pill">{{ tag }}</span>
            </div>
          </div>

          <div class="article-footer">
            <a
              v-if="isExternalLink(art.link)"
              class="btn btn-outline btn-sm"
              :href="art.link"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Acessar Publicação</span>
              <IconExternalLink :size="14" />
            </a>
            <NuxtLink
              v-else
              class="btn btn-primary btn-sm"
              to="/mario-ferreira-dos-santos-e-o-nosso-futuro/"
            >
              <span>Ler Ensaio Completo</span>
              <IconArrowRight :size="15" />
            </NuxtLink>
          </div>
        </article>

        <article
          v-for="jornal in JORNAIS"
          :key="jornal.id"
          class="article-card"
          data-critica-kind="imprensa"
        >
          <div>
            <span class="article-type is-press">Imprensa Histórica</span>
            <h2 class="article-title">{{ jornal.titulo }}</h2>
            <p class="article-author">{{ jornal.periodico }} ({{ jornal.data }})</p>
            <p class="article-desc">{{ jornal.descricao }}</p>
            <div v-if="jornal.topicos.length > 0" class="article-tags">
              <span v-for="topic in jornal.topicos" :key="topic" class="tag-pill">{{ topic }}</span>
            </div>
          </div>

          <div class="article-footer">
            <a
              v-if="jornal.link_externo"
              class="btn btn-outline btn-sm"
              :href="jornal.link"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>{{ jornal.link_rotulo }}</span>
              <IconExternalLink :size="14" />
            </a>
            <NuxtLink
              v-else
              class="btn btn-outline btn-sm"
              :to="jornal.link"
            >
              <span>{{ jornal.link_rotulo }}</span>
              <IconArrowRight :size="14" />
            </NuxtLink>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>
