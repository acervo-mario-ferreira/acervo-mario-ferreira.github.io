<script setup lang="ts">
import { CRONOLOGIA } from '~/utils/catalog';

usePageSeo({
  title: 'Cronologia Biográfica | Acervo Mário Ferreira dos Santos',
  description:
    'Linha do tempo biográfica e marcos históricos da vida, produção editorial e legado filosófico de Mário Ferreira dos Santos (1907–1968).',
  path: '/cronologia/',
});
</script>

<template>
  <div>
    <section class="page-hero">
      <div class="page-hero-inner">
        <nav class="page-breadcrumb" aria-label="Localização">
          <NuxtLink to="/">Início</NuxtLink>
          <span aria-hidden="true">/</span>
          <span>Cronologia Biográfica</span>
        </nav>
        <h1 class="page-title">Cronologia &amp; Marcos Históricos</h1>
        <p class="page-subtitle">
          Os principais acontecimentos da vida, formação, debates públicos e produção filosófica de Mário Ferreira dos Santos (1907 – 1968).
        </p>
      </div>
    </section>

    <section class="section">
      <div id="cronologiaList" class="guide-timeline">
        <article v-for="item in CRONOLOGIA" :key="item.ano" class="timeline-step">
          <div class="timeline-header">
            <h2 class="timeline-level">{{ item.ano }}</h2>
          </div>
          <p class="timeline-event-text">{{ item.evento }}</p>
        </article>
      </div>

      <div class="catalog-load-more">
        <NuxtLink to="/mario-ferreira-dos-santos-e-o-nosso-futuro/" class="btn btn-primary">
          <span>Ler Ensaio: Mário Ferreira dos Santos e o Nosso Futuro</span>
          <IconArrowRight :size="16" />
        </NuxtLink>
        <NuxtLink to="/guia-estudos/" class="btn btn-outline btn-sm">
          Acessar Roteiro de Estudos
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
