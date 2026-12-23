<template>
  <nav class="mobile-bottom-nav" aria-label="Navegação rápida mobile">
    <div class="mobile-bottom-nav-grid">
      <NuxtLink to="/" class="bottom-nav-item" data-nav-path="/">
        <IconHome :size="21" />
        <span>Início</span>
      </NuxtLink>

      <NuxtLink to="/biblioteca/" class="bottom-nav-item" data-nav-path="/biblioteca/">
        <IconBook :size="21" />
        <span>Livros</span>
      </NuxtLink>

      <NuxtLink to="/fonoteca/" class="bottom-nav-item" data-nav-path="/fonoteca/">
        <IconAudio :size="21" />
        <span>Áudios</span>
      </NuxtLink>

      <NuxtLink to="/guia-estudos/" class="bottom-nav-item" data-nav-path="/guia-estudos/">
        <IconAcademicCap :size="21" />
        <span>Guia</span>
      </NuxtLink>

      <button
        id="btnBottomNavMore"
        type="button"
        class="bottom-nav-item"
        aria-label="Mais seções do acervo"
        aria-controls="mobileNavDrawer"
      >
        <IconMenu :size="21" />
        <span>Mais</span>
      </button>
    </div>
  </nav>
</template>
