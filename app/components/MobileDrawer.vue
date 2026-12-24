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
        <IconClose :size="18" />
      </button>
    </div>

    <nav class="mobile-nav-links" aria-label="Navegação Mobile">
      <NuxtLink to="/" class="mobile-nav-link" data-nav-path="/">
        <span class="mobile-nav-link-main">
          <IconHome :size="20" />
          Início
        </span>
      </NuxtLink>

      <NuxtLink to="/biblioteca/" class="mobile-nav-link" data-nav-path="/biblioteca/">
        <span class="mobile-nav-link-main">
          <IconBook :size="20" />
          Biblioteca de Livros
        </span>
        <span class="mobile-nav-badge">{{ CATALOG_COUNTS.books }}</span>
      </NuxtLink>

      <NuxtLink to="/fonoteca/" class="mobile-nav-link" data-nav-path="/fonoteca/">
        <span class="mobile-nav-link-main">
          <IconAudio :size="20" />
          Fonoteca de Aulas
        </span>
        <span class="mobile-nav-badge">{{ CATALOG_COUNTS.audios }}</span>
      </NuxtLink>

      <NuxtLink to="/fortuna-critica/" class="mobile-nav-link" data-nav-path="/fortuna-critica/">
        <span class="mobile-nav-link-main">
          <IconDocument :size="20" />
          Fortuna Crítica &amp; Teses
        </span>
        <span class="mobile-nav-badge">{{ CATALOG_COUNTS.critica }}</span>
      </NuxtLink>

      <NuxtLink to="/guia-estudos/" class="mobile-nav-link" data-nav-path="/guia-estudos/">
        <span class="mobile-nav-link-main">
          <IconAcademicCap :size="20" />
          Guia de Estudos
        </span>
        <span class="mobile-nav-badge">{{ CATALOG_COUNTS.niveis }} níveis</span>
      </NuxtLink>

      <NuxtLink to="/busca/" class="mobile-nav-link" data-nav-path="/busca/">
        <span class="mobile-nav-link-main">
          <IconSearch :size="20" />
          Busca no Acervo
        </span>
      </NuxtLink>

      <NuxtLink to="/cronologia/" class="mobile-nav-link" data-nav-path="/cronologia/">
        <span class="mobile-nav-link-main">
          <IconClock :size="20" />
          Cronologia Biográfica
        </span>
      </NuxtLink>

      <NuxtLink
        to="/mario-ferreira-dos-santos-e-o-nosso-futuro/"
        class="mobile-nav-link"
        data-nav-path="/mario-ferreira-dos-santos-e-o-nosso-futuro/"
      >
        <span class="mobile-nav-link-main">
          <IconBookmark :size="20" />
          Ensaio: Nosso Futuro
        </span>
      </NuxtLink>
    </nav>
  </dialog>
</template>
