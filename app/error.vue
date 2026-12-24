<script setup lang="ts">
import type { NuxtError } from '#app';

const props = defineProps<{
  error: NuxtError;
}>();

const isNotFound = computed(() => props.error?.statusCode === 404);
const title = computed(() =>
  isNotFound.value ? 'Página não encontrada' : 'Não foi possível abrir esta página'
);

usePageSeo({
  title: `${title.value} | Acervo Mário Ferreira dos Santos`,
  description: 'A página pedida não está disponível no Acervo Mário Ferreira dos Santos.',
  path: '/404/',
});
</script>

<template>
  <NuxtLayout>
    <section class="page-hero">
      <div class="page-hero-inner">
        <nav class="page-breadcrumb" aria-label="Localização">
          <NuxtLink to="/">Início</NuxtLink>
          <span aria-hidden="true">/</span>
          <span>{{ title }}</span>
        </nav>
        <h1 class="page-title">{{ title }}</h1>
        <p class="page-subtitle">
          O endereço pode ter mudado ou o arquivo não faz parte deste acervo.
          Use a busca ou volte a uma das seções principais.
        </p>
        <div class="hero-cta">
          <NuxtLink to="/busca/" class="btn btn-primary">Buscar no acervo</NuxtLink>
          <NuxtLink to="/biblioteca/" class="btn btn-outline">Biblioteca</NuxtLink>
          <NuxtLink to="/fonoteca/" class="btn btn-outline">Fonoteca</NuxtLink>
          <NuxtLink to="/" class="btn btn-ghost">Página inicial</NuxtLink>
        </div>
      </div>
    </section>
  </NuxtLayout>
</template>
