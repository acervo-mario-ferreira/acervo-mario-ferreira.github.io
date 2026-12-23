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
        <button
          id="btnThemeToggle"
          type="button"
          class="btn-theme-toggle"
          aria-label="Alternar tema claro ou escuro"
          title="Alternar tema"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.81.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z" />
          </svg>
        </button>

        <button
          id="btnMobileMenu"
          type="button"
          class="btn-mobile-menu"
          aria-label="Abrir menu de navegação"
          aria-expanded="false"
          aria-controls="mobileNavDrawer"
        >
          <span class="hamburger-line" />
          <span class="hamburger-line" />
          <span class="hamburger-line" />
        </button>
      </div>
    </div>
  </header>
</template>
