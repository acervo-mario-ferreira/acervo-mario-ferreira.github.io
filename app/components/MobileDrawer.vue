<script setup lang="ts">
import { CATALOG_COUNTS } from '~/utils/catalog';
</script>

<template>
  <dialog id="mobileNavDrawer" class="mobile-drawer" aria-label="Menu de navegação">
    <div class="mobile-drawer-header">
      <span class="mobile-drawer-title">Navegação do Acervo</span>
      <button
        id="btnCloseMobileMenu"
        type="button"
        class="btn btn-outline btn-icon"
        aria-label="Fechar menu"
        autofocus
      >
        ✕
      </button>
    </div>

    <nav class="mobile-nav-links" aria-label="Navegação Mobile">
      <NuxtLink to="/" class="mobile-nav-link" data-nav-path="/">
        <span class="mobile-nav-link-main">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
          </svg>
          Início
        </span>
      </NuxtLink>

      <NuxtLink to="/biblioteca/" class="mobile-nav-link" data-nav-path="/biblioteca/">
        <span class="mobile-nav-link-main">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
          </svg>
          Biblioteca de Livros
        </span>
        <span class="mobile-nav-badge">{{ CATALOG_COUNTS.books }}</span>
      </NuxtLink>

      <NuxtLink to="/fonoteca/" class="mobile-nav-link" data-nav-path="/fonoteca/">
        <span class="mobile-nav-link-main">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
          </svg>
          Fonoteca de Aulas
        </span>
        <span class="mobile-nav-badge">{{ CATALOG_COUNTS.audios }}</span>
      </NuxtLink>

      <NuxtLink to="/fortuna-critica/" class="mobile-nav-link" data-nav-path="/fortuna-critica/">
        <span class="mobile-nav-link-main">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z" />
          </svg>
          Fortuna Crítica &amp; Teses
        </span>
        <span class="mobile-nav-badge">{{ CATALOG_COUNTS.critica }}</span>
      </NuxtLink>

      <NuxtLink to="/guia-estudos/" class="mobile-nav-link" data-nav-path="/guia-estudos/">
        <span class="mobile-nav-link-main">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z" />
          </svg>
          Guia de Estudos
        </span>
        <span class="mobile-nav-badge">{{ CATALOG_COUNTS.niveis }} níveis</span>
      </NuxtLink>

      <NuxtLink to="/cronologia/" class="mobile-nav-link" data-nav-path="/cronologia/">
        <span class="mobile-nav-link-main">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" />
          </svg>
          Cronologia Biográfica
        </span>
      </NuxtLink>

      <NuxtLink
        to="/mario-ferreira-dos-santos-e-o-nosso-futuro/"
        class="mobile-nav-link"
        data-nav-path="/mario-ferreira-dos-santos-e-o-nosso-futuro/"
      >
        <span class="mobile-nav-link-main">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z" />
          </svg>
          Ensaio: Nosso Futuro
        </span>
      </NuxtLink>
    </nav>
  </dialog>
</template>
