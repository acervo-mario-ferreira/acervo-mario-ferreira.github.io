<template>
  <nav class="mobile-bottom-nav" aria-label="Navegação rápida mobile">
    <div class="mobile-bottom-nav-grid">
      <NuxtLink to="/" class="bottom-nav-item" data-nav-path="/">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
        </svg>
        <span>Início</span>
      </NuxtLink>

      <NuxtLink to="/biblioteca/" class="bottom-nav-item" data-nav-path="/biblioteca/">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
        </svg>
        <span>Livros</span>
      </NuxtLink>

      <NuxtLink to="/fonoteca/" class="bottom-nav-item" data-nav-path="/fonoteca/">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
        </svg>
        <span>Áudios</span>
      </NuxtLink>

      <NuxtLink to="/guia-estudos/" class="bottom-nav-item" data-nav-path="/guia-estudos/">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z" />
        </svg>
        <span>Guia</span>
      </NuxtLink>

      <button
        id="btnBottomNavMore"
        type="button"
        class="bottom-nav-item"
        aria-label="Mais seções do acervo"
        aria-controls="mobileNavDrawer"
      >
        <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
        </svg>
        <span>Mais</span>
      </button>
    </div>
  </nav>
</template>
