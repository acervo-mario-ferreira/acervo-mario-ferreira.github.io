<script setup lang="ts">
const config = useRuntimeConfig();
const baseURL = config.public.baseURL as string;
</script>

<template>
  <header class="top-header" role="banner">
    <div class="header-container">
      <NuxtLink to="/" class="brand" aria-label="Página Inicial do Acervo Mário Ferreira dos Santos">
        <img
          :src="`${baseURL}imagens/mario-ferreira.jpg`"
          alt="Retrato de Mário Ferreira dos Santos"
          class="brand-icon"
          width="40"
          height="40"
        >
        <div class="brand-text">
          <span class="brand-title">Mário Ferreira dos Santos</span>
          <span class="brand-sub">Acervo Digital &amp; Centro de Estudos Filosóficos</span>
        </div>
      </NuxtLink>

      <nav class="nav-links" aria-label="Navegação Principal">
        <NuxtLink to="/" class="nav-link" data-nav-path="/">Início</NuxtLink>
        <NuxtLink to="/biblioteca/" class="nav-link" data-nav-path="/biblioteca/">Biblioteca</NuxtLink>
        <NuxtLink to="/fonoteca/" class="nav-link" data-nav-path="/fonoteca/">Fonoteca</NuxtLink>
        <NuxtLink to="/fortuna-critica/" class="nav-link" data-nav-path="/fortuna-critica/">Fortuna Crítica</NuxtLink>
        <NuxtLink to="/guia-estudos/" class="nav-link" data-nav-path="/guia-estudos/">Guia de Estudos</NuxtLink>
        <NuxtLink to="/cronologia/" class="nav-link" data-nav-path="/cronologia/">Cronologia</NuxtLink>
      </nav>

      <div class="header-actions">
        <NuxtLink
          to="/busca/"
          class="btn-header-search"
          data-nav-path="/busca/"
          aria-label="Buscar no acervo"
        >
          <IconSearch :size="20" />
        </NuxtLink>

        <button
          id="btnThemeToggle"
          type="button"
          class="btn-theme-toggle"
          aria-label="Alternar tema claro ou escuro"
          title="Alternar tema"
        >
          <IconMoon :size="20" />
        </button>

        <button
          id="btnMobileMenu"
          type="button"
          class="btn-mobile-menu"
          aria-label="Abrir menu de navegação"
          aria-expanded="false"
          aria-controls="mobileNavDrawer"
        >
          <IconMenu :size="20" />
        </button>
      </div>
    </div>
  </header>
</template>
