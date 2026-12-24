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
            <svg id="iconFullscreen" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" class="inline-icon" aria-hidden="true">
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
            <IconExternalLink :size="15" />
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
            <IconDownload :size="15" />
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
            <IconClose :size="18" />
          </button>
        </div>
      </div>

      <div class="modal-mobile-hint">
        <span id="pdfModalHintText">Modo nativo do navegador</span>
        <div class="modal-mobile-hint-actions">
          <button id="btnModalSwitchViewer" type="button" class="btn btn-outline btn-sm">
            <IconSwap :size="14" />
            <span id="textSwitchViewer">Leitor Alternativo</span>
          </button>
        </div>
      </div>

      <div class="modal-body">
        <div id="pdfModalLoading" class="modal-loading" role="status" aria-live="polite">
          <div class="spinner" aria-hidden="true" />
          <span>Carregando documento PDF...</span>
        </div>
        <iframe id="pdfModalFrame" class="modal-frame" title="Visualizador de PDF" tabindex="0" />
        <button
          id="btnModalExitFullscreen"
          type="button"
          class="btn-exit-fullscreen"
          hidden
          aria-label="Sair da tela cheia"
          title="Sair da tela cheia (Esc)"
        >
          Sair da tela cheia
        </button>
      </div>
    </div>
  </dialog>
</template>
