<template>
  <dialog id="pdfModal" class="pdf-dialog" closedby="any" aria-labelledby="pdfModalTitle">
    <div id="pdfModalWindow" class="modal-window">
      <div class="modal-header">
        <div class="modal-title-wrapper">
          <span class="modal-tag">Leitura Concreta</span>
          <h2 id="pdfModalTitle" class="modal-title">Leitor de Obra</h2>
        </div>

        <div class="modal-actions">
          <button
            id="btnModalFullscreen"
            type="button"
            class="btn btn-outline btn-sm"
            title="Alternar Tela Cheia (Tecla F)"
            aria-label="Alternar Tela Cheia"
          >
            <svg id="iconFullscreen" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z" />
            </svg>
            <span id="textFullscreen" class="btn-text-hide-sm">Tela Cheia</span>
          </button>

          <a
            id="btnModalOpenTab"
            class="btn btn-outline btn-sm"
            href="#"
            target="_blank"
            rel="noopener noreferrer"
            title="Abrir no leitor nativo do navegador em nova aba"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z" />
            </svg>
            <span class="btn-text-hide-sm">Nova Aba</span>
          </a>

          <a
            id="pdfModalDownload"
            class="btn btn-primary btn-sm"
            href="#"
            download
            target="_blank"
            rel="noopener noreferrer"
            title="Baixar arquivo PDF"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
            </svg>
            Baixar
          </a>

          <button
            id="btnModalClose"
            type="button"
            class="btn btn-outline btn-icon"
            aria-label="Fechar leitor (ESC)"
            title="Fechar (ESC)"
            autofocus
          >
            ✕
          </button>
        </div>
      </div>

      <div class="modal-mobile-hint">
        <span>Melhor leitura no celular?</span>
        <a
          id="btnModalMobileTab"
          class="btn btn-primary btn-sm"
          href="#"
          target="_blank"
          rel="noopener noreferrer"
        >
          Abrir PDF Nativo ↗
        </a>
      </div>

      <div class="modal-body">
        <div id="pdfModalLoading" class="modal-loading" role="status" aria-live="polite">
          <div class="spinner" aria-hidden="true" />
          <span>Carregando documento PDF...</span>
        </div>
        <iframe id="pdfModalFrame" class="modal-frame" title="Visualizador de PDF" />
      </div>
    </div>
  </dialog>
</template>
