<template>
  <dialog id="pdfModal" class="pdf-dialog" closedby="any" aria-labelledby="pdfModalTitle">
    <div id="pdfModalWindow" class="modal-window">
      <div class="modal-header">
        <div class="modal-title-wrapper">
          <span class="modal-tag">Leitura</span>
          <h2 id="pdfModalTitle" class="modal-title">Leitor de Obra</h2>
        </div>

        <div class="modal-actions">
          <button
            id="btnModalRotate"
            type="button"
            class="btn btn-outline btn-sm"
            title="Girar a página 90 graus"
            aria-label="Girar a página 90 graus"
          >
            <IconRotate :size="16" />
            <span class="btn-text-hide-sm">Girar</span>
          </button>

          <button
            id="btnModalFullscreen"
            type="button"
            class="btn btn-outline btn-sm"
            title="Ocultar a barra e ler só o PDF"
            aria-label="Ler só o PDF"
          >
            <svg id="iconFullscreen" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" class="inline-icon" aria-hidden="true">
              <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z" />
            </svg>
            <span id="textFullscreen" class="btn-text-hide-sm">Só o PDF</span>
          </button>

          <a
            id="btnModalOpenTab"
            class="btn btn-outline btn-sm"
            href="#"
            target="_blank"
            rel="noopener noreferrer"
            title="Abrir o PDF no leitor do navegador"
          >
            <IconExternalLink :size="15" />
            <span class="btn-text-hide-sm">Abrir</span>
          </a>

          <a
            id="pdfModalDownload"
            class="btn btn-primary btn-sm"
            href="#"
            download
            target="_blank"
            rel="noopener noreferrer"
            title="Baixar arquivo PDF"
            aria-label="Baixar arquivo PDF"
          >
            <IconDownload :size="15" />
            <span class="btn-text-hide-sm">Baixar</span>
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

      <div class="modal-body">
        <div id="pdfModalLoading" class="modal-loading is-hidden" role="status" aria-live="polite" hidden>
          <div class="spinner" aria-hidden="true" />
          <span>Carregando documento PDF...</span>
        </div>

        <div id="pdfModalFallback" class="modal-fallback is-hidden" hidden>
          <p>Este navegador não exibe o PDF dentro da página.</p>
          <div class="modal-fallback-actions">
            <a id="pdfModalFallbackOpen" class="btn btn-primary" href="#" target="_blank" rel="noopener noreferrer">
              Abrir o PDF
            </a>
            <a id="pdfModalFallbackDownload" class="btn btn-outline" href="#" download target="_blank" rel="noopener noreferrer">
              Baixar
            </a>
          </div>
        </div>

        <div id="pdfModalStage" class="modal-frame-stage">
          <iframe id="pdfModalFrame" class="modal-frame" title="Visualizador de PDF" tabindex="0" />
        </div>

        <button
          id="btnModalRotateFullscreen"
          type="button"
          class="btn-rotate-fullscreen is-hidden"
          hidden
          aria-label="Girar a página 90 graus"
          title="Girar a página"
        >
          Girar
        </button>

        <button
          id="btnModalExitFullscreen"
          type="button"
          class="btn-exit-fullscreen is-hidden"
          hidden
          aria-label="Mostrar a barra do leitor"
          title="Mostrar a barra (Esc)"
        >
          Mostrar barra
        </button>
      </div>
    </div>
  </dialog>
</template>
