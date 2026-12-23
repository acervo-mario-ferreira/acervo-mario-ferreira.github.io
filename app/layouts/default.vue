<template>
  <div class="app-shell">
    <a href="#mainContent" class="skip-link">Pular para o conteúdo principal</a>

    <SiteHeader />
    <MobileDrawer />

    <main id="mainContent" class="page-main" data-page-content role="main">
      <slot />
    </main>

    <SiteFooter />
    <PdfReaderModal />
    <GlobalMiniPlayer />
    <MobileBottomNav />

    <button
      id="btnBackToTop"
      type="button"
      class="btn-back-to-top is-hidden"
      aria-label="Voltar ao topo da página"
      title="Voltar ao topo"
      hidden
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z" />
      </svg>
    </button>
  </div>
</template>
