/**
 * Controlador global do leitor de PDF nativo (<dialog id="pdfModal">).
 * Seleciona automaticamente o Google Docs Viewer em dispositivos móveis ou navegadores
 * sem visualizador nativo inline (`navigator.pdfViewerEnabled === false`), com alternância manual.
 */

const ICON_ENTER_FS =
  '<path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>';
const ICON_EXIT_FS =
  '<path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/>';

const GOOGLE_VIEWER_MAX_BYTES = 25 * 1024 * 1024;

type ViewerMode = 'native' | 'google';

export function buildPdfViewerUrl(rawUrl: string, mode: ViewerMode): string {
  if (mode === 'google') {
    return `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(rawUrl)}`;
  }
  return `${rawUrl}#view=FitH`;
}

export class PdfReaderController {
  private readonly dialog: HTMLDialogElement | null;
  private readonly modalWindow: HTMLElement | null;
  private readonly frame: HTMLIFrameElement | null;
  private readonly loadingEl: HTMLElement | null;
  private readonly titleEl: HTMLElement | null;
  private readonly hintTextEl: HTMLElement | null;
  private readonly downloadLink: HTMLAnchorElement | null;
  private readonly openTabLink: HTMLAnchorElement | null;
  private readonly switchViewerBtn: HTMLElement | null;
  private readonly switchViewerText: HTMLElement | null;
  private readonly btnFullscreen: HTMLElement | null;
  private readonly iconFullscreen: HTMLElement | null;
  private readonly textFullscreen: HTMLElement | null;
  private readonly btnExitFullscreen: HTMLElement | null;
  private readonly btnClose: HTMLElement | null;

  private isFullscreen = false;
  private loadingTimer: number | null = null;
  private currentUrl = '';
  private currentSizeBytes = 0;
  private viewerMode: ViewerMode = 'native';

  constructor() {
    this.dialog = document.getElementById('pdfModal') as HTMLDialogElement | null;
    this.modalWindow = document.getElementById('pdfModalWindow');
    this.frame = document.getElementById('pdfModalFrame') as HTMLIFrameElement | null;
    this.loadingEl = document.getElementById('pdfModalLoading');
    this.titleEl = document.getElementById('pdfModalTitle');
    this.hintTextEl = document.getElementById('pdfModalHintText');
    this.downloadLink = document.getElementById('pdfModalDownload') as HTMLAnchorElement | null;
    this.openTabLink = document.getElementById('btnModalOpenTab') as HTMLAnchorElement | null;
    this.switchViewerBtn = document.getElementById('btnModalSwitchViewer');
    this.switchViewerText = document.getElementById('textSwitchViewer');
    this.btnFullscreen = document.getElementById('btnModalFullscreen');
    this.iconFullscreen = document.getElementById('iconFullscreen');
    this.textFullscreen = document.getElementById('textFullscreen');
    this.btnExitFullscreen = document.getElementById('btnModalExitFullscreen');
    this.btnClose = document.getElementById('btnModalClose');

    this.bindEvents();
  }

  private detectPreferredMode(sizeBytes: number): ViewerMode {
    const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const isMobileUa = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    const nativeSupported =
      'pdfViewerEnabled' in navigator ? Boolean(navigator.pdfViewerEnabled) : !isMobileUa;

    // Em celulares ou sem suporte nativo a PDF embutido, usa Google Docs Viewer (exceto PDFs > 25MB)
    if (!nativeSupported || coarsePointer || isMobileUa) {
      return sizeBytes > GOOGLE_VIEWER_MAX_BYTES ? 'native' : 'google';
    }
    return 'native';
  }

  public open(url: string, title: string, sizeBytes = 0): void {
    if (!this.dialog || !this.frame) return;

    this.currentUrl = url;
    this.currentSizeBytes = sizeBytes;
    this.viewerMode = this.detectPreferredMode(sizeBytes);

    if (this.titleEl) this.titleEl.textContent = title;
    if (this.downloadLink) this.downloadLink.href = url;
    if (this.openTabLink) this.openTabLink.href = url;

    this.loadCurrentMode();

    if (!this.dialog.open) {
      this.dialog.showModal();
    }
  }

  private loadCurrentMode(): void {
    if (!this.frame || !this.currentUrl) return;

    if (this.loadingEl) {
      this.loadingEl.hidden = false;
      this.loadingEl.classList.remove('is-hidden');
    }

    if (this.loadingTimer !== null) {
      window.clearTimeout(this.loadingTimer);
    }
    this.loadingTimer = window.setTimeout(() => {
      if (this.loadingEl) {
        this.loadingEl.hidden = true;
        this.loadingEl.classList.add('is-hidden');
      }
    }, 4000);

    if (this.switchViewerText) {
      this.switchViewerText.textContent =
        this.viewerMode === 'google' ? 'Leitor Nativo' : 'Leitor Alternativo';
    }

    if (this.hintTextEl) {
      if (this.currentSizeBytes > GOOGLE_VIEWER_MAX_BYTES) {
        this.hintTextEl.textContent = 'Arquivo >25 MB: use Nova Aba ou Baixar se necessário.';
      } else if (this.viewerMode === 'google') {
        this.hintTextEl.textContent = 'Modo compatível (mobile)';
      } else {
        this.hintTextEl.textContent = 'Modo nativo do navegador';
      }
    }

    this.frame.src = buildPdfViewerUrl(this.currentUrl, this.viewerMode);
  }

  private switchViewerMode(): void {
    if (!this.currentUrl) return;
    this.viewerMode = this.viewerMode === 'google' ? 'native' : 'google';
    this.loadCurrentMode();
  }

  public close(): void {
    if (!this.dialog) return;
    if (this.isFullscreen) {
      this.exitFullscreen();
    }
    if (this.dialog.open) {
      this.dialog.close();
    }
  }

  private toggleFullscreen(): void {
    if (this.isFullscreen) {
      this.exitFullscreen();
    } else {
      this.enterFullscreen();
    }
  }

  private enterFullscreen(): void {
    this.isFullscreen = true;
    this.dialog?.classList.add('fullscreen-active');
    this.modalWindow?.requestFullscreen?.().catch(() => {
      // Fallback CSS ativo
    });
    if (this.textFullscreen) this.textFullscreen.textContent = 'Restaurar';
    if (this.iconFullscreen) this.iconFullscreen.innerHTML = ICON_EXIT_FS;
    if (this.btnExitFullscreen) this.btnExitFullscreen.hidden = false;
    this.btnExitFullscreen?.focus();
  }

  private exitFullscreen(): void {
    this.isFullscreen = false;
    this.dialog?.classList.remove('fullscreen-active');
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    if (this.textFullscreen) this.textFullscreen.textContent = 'Tela Cheia';
    if (this.iconFullscreen) this.iconFullscreen.innerHTML = ICON_ENTER_FS;
    if (this.btnExitFullscreen) this.btnExitFullscreen.hidden = true;
    this.btnFullscreen?.focus();
  }

  private bindEvents(): void {
    if (!this.dialog) return;

    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement | null;
      const trigger = target?.closest<HTMLElement>('[data-open-pdf-url]');
      if (!trigger) return;
      const url = trigger.dataset.openPdfUrl;
      const title = trigger.dataset.openPdfTitle || 'Leitura de Obra';
      const sizeBytes = Number(trigger.dataset.openPdfSize || 0);
      if (url) {
        event.preventDefault();
        this.open(url, title, Number.isFinite(sizeBytes) ? sizeBytes : 0);
      }
    });

    this.btnClose?.addEventListener('click', () => this.close());
    this.btnFullscreen?.addEventListener('click', () => this.toggleFullscreen());
    this.btnExitFullscreen?.addEventListener('click', () => this.exitFullscreen());
    this.switchViewerBtn?.addEventListener('click', () => this.switchViewerMode());

    this.frame?.addEventListener('load', () => {
      if (this.loadingTimer !== null) window.clearTimeout(this.loadingTimer);
      if (this.loadingEl) {
        this.loadingEl.hidden = true;
        this.loadingEl.classList.add('is-hidden');
      }
    });

    this.dialog.addEventListener('cancel', (event) => {
      if (!this.isFullscreen) return;
      event.preventDefault();
      this.exitFullscreen();
    });

    this.dialog.addEventListener('close', () => {
      if (this.loadingTimer !== null) window.clearTimeout(this.loadingTimer);
      if (this.isFullscreen) this.exitFullscreen();
      if (this.frame) this.frame.src = 'about:blank';
    });

    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement && this.isFullscreen) {
        this.exitFullscreen();
      }
    });

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (event: PointerEvent): boolean => {
        const rect = this.dialog!.getBoundingClientRect();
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

    window.addEventListener(
      'keydown',
      (event) => {
        if (!this.dialog?.open) return;
        const tag = (event.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (event.key === 'f' || event.key === 'F') {
          event.preventDefault();
          this.toggleFullscreen();
        }
        if (event.key === 'Escape' && this.isFullscreen) {
          event.preventDefault();
          this.exitFullscreen();
        }
      },
      true,
    );
  }
}
