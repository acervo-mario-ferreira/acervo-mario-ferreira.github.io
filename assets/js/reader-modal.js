/**
 * Controlador do Leitor de PDF Nativo (<dialog>) com Tela Cheia e feedback de carregamento.
 */

const ICON_ENTER_FS =
  '<path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>';
const ICON_EXIT_FS =
  '<path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/>';

export class ReaderModal {
  constructor() {
    this.dialog = document.getElementById('pdfModal');
    this.modalWindow = document.getElementById('pdfModalWindow');
    this.frame = document.getElementById('pdfModalFrame');
    this.loadingEl = document.getElementById('pdfModalLoading');
    this.titleEl = document.getElementById('pdfModalTitle');
    this.downloadLink = document.getElementById('pdfModalDownload');
    this.openTabLink = document.getElementById('btnModalOpenTab');
    this.mobileTabLink = document.getElementById('btnModalMobileTab');
    this.btnFullscreen = document.getElementById('btnModalFullscreen');
    this.iconFullscreen = document.getElementById('iconFullscreen');
    this.textFullscreen = document.getElementById('textFullscreen');
    this.btnClose = document.getElementById('btnModalClose');
    this.isFullscreen = false;
    this._loadingTimer = null;

    this._bindEvents();
  }

  open(url, title) {
    if (!this.dialog || !this.frame) return;

    if (this.titleEl) this.titleEl.textContent = title;
    if (this.downloadLink) this.downloadLink.href = url;
    if (this.openTabLink) this.openTabLink.href = url;
    if (this.mobileTabLink) this.mobileTabLink.href = url;

    if (this.loadingEl) {
      this.loadingEl.hidden = false;
    }

    clearTimeout(this._loadingTimer);
    // Oculta o loader caso o visualizador nativo de PDF não dispare load em cross-origin
    this._loadingTimer = window.setTimeout(() => {
      if (this.loadingEl) this.loadingEl.hidden = true;
    }, 3500);

    this.frame.src = url;
    if (!this.dialog.open) {
      this.dialog.showModal();
    }
  }

  close() {
    if (!this.dialog) return;
    if (this.isFullscreen) {
      this.exitFullscreen();
    }
    if (this.dialog.open) {
      this.dialog.close();
    }
  }

  toggleFullscreen() {
    if (this.isFullscreen) {
      this.exitFullscreen();
    } else {
      this.enterFullscreen();
    }
  }

  enterFullscreen() {
    this.isFullscreen = true;
    if (this.dialog) this.dialog.classList.add('fullscreen-active');

    if (this.modalWindow && this.modalWindow.requestFullscreen) {
      this.modalWindow.requestFullscreen().catch(() => {
        // Fallback CSS já aplicado
      });
    }

    if (this.textFullscreen) this.textFullscreen.textContent = 'Restaurar';
    if (this.iconFullscreen) this.iconFullscreen.innerHTML = ICON_EXIT_FS;
  }

  exitFullscreen() {
    this.isFullscreen = false;
    if (this.dialog) this.dialog.classList.remove('fullscreen-active');

    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }

    if (this.textFullscreen) this.textFullscreen.textContent = 'Tela Cheia';
    if (this.iconFullscreen) this.iconFullscreen.innerHTML = ICON_ENTER_FS;
  }

  _bindEvents() {
    if (!this.dialog) return;

    if (this.btnClose) {
      this.btnClose.addEventListener('click', () => this.close());
    }

    if (this.btnFullscreen) {
      this.btnFullscreen.addEventListener('click', () => this.toggleFullscreen());
    }

    if (this.frame) {
      this.frame.addEventListener('load', () => {
        clearTimeout(this._loadingTimer);
        if (this.loadingEl) this.loadingEl.hidden = true;
      });
    }

    this.dialog.addEventListener('close', () => {
      clearTimeout(this._loadingTimer);
      if (this.isFullscreen) {
        this.exitFullscreen();
      }
      if (this.frame) {
        this.frame.src = 'about:blank';
      }
    });

    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement && this.isFullscreen) {
        this.exitFullscreen();
      }
    });

    // Fallback de light-dismiss para navegadores sem suporte a <dialog closedby="any">
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (event) => {
        const rect = this.dialog.getBoundingClientRect();
        return (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        );
      };
      this.dialog.addEventListener('pointerdown', (event) => {
        pressedOutside = !this.isFullscreen && isOutside(event);
      });
      this.dialog.addEventListener('pointerup', (event) => {
        if (pressedOutside && !this.isFullscreen && isOutside(event)) {
          this.close();
        }
      });
    }

    window.addEventListener('keydown', (event) => {
      if (!this.dialog.open) return;
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (event.key === 'f' || event.key === 'F') {
        event.preventDefault();
        this.toggleFullscreen();
      }
    });
  }
}
