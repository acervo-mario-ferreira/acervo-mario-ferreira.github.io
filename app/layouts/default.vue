<template>
  <div class="app-shell">
    <a href="#mainContent" class="skip-link">Pular para o conteúdo principal</a>

    <SiteHeader />
    <MobileDrawer />

    <main id="mainContent" class="page-main" data-page-content role="main" tabindex="-1">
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
      <IconChevronUp :size="20" />
    </button>
  </div>
</template>
