/**
 * Leitor de PDF em tela cheia.
 * Usa o visualizador nativo do navegador, sem miniaturas nem a barra com o caminho do arquivo.
 * O Google Docs Viewer saiu: no celular ele reduzia a página a um bloco ilegível.
 */

const ICON_ENTER_FS =
  '<path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>';
const ICON_EXIT_FS =
  '<path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/>';

export function buildPdfViewerUrl(rawUrl: string): string {
  const base = rawUrl.split('#')[0] ?? rawUrl;
  return `${base}#toolbar=0&navpanes=0&scrollbar=1&view=FitH`;
}

export function canEmbedPdf(): boolean {
  const enabled = (navigator as Navigator & { pdfViewerEnabled?: boolean }).pdfViewerEnabled;
  if (typeof enabled === 'boolean') return enabled;
  return !/iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
}

export function nextPdfRotation(current: number): number {
  return (current + 90) % 360;
}

const ROTATION_CLASSES = ['pdf-rotate-90', 'pdf-rotate-180', 'pdf-rotate-270'] as const;

export class PdfReaderController {
  private readonly dialog: HTMLDialogElement | null;
  private readonly modalWindow: HTMLElement | null;
  private readonly frame: HTMLIFrameElement | null;
  private readonly stage: HTMLElement | null;
  private readonly loadingEl: HTMLElement | null;
  private readonly fallbackEl: HTMLElement | null;
  private readonly titleEl: HTMLElement | null;
  private readonly downloadLink: HTMLAnchorElement | null;
  private readonly openTabLink: HTMLAnchorElement | null;
  private readonly fallbackOpenLink: HTMLAnchorElement | null;
  private readonly fallbackDownloadLink: HTMLAnchorElement | null;
  private readonly btnRotate: HTMLElement | null;
  private readonly btnRotateFullscreen: HTMLElement | null;
  private readonly btnFullscreen: HTMLElement | null;
  private readonly iconFullscreen: HTMLElement | null;
  private readonly textFullscreen: HTMLElement | null;
  private readonly btnExitFullscreen: HTMLElement | null;
  private readonly btnClose: HTMLElement | null;

  private isFullscreen = false;
  private loadingTimer: number | null = null;
  private currentUrl = '';
  private rotation = 0;

  constructor() {
    this.dialog = document.getElementById('pdfModal') as HTMLDialogElement | null;
    this.modalWindow = document.getElementById('pdfModalWindow');
    this.frame = document.getElementById('pdfModalFrame') as HTMLIFrameElement | null;
    this.stage = document.getElementById('pdfModalStage');
    this.loadingEl = document.getElementById('pdfModalLoading');
    this.fallbackEl = document.getElementById('pdfModalFallback');
    this.titleEl = document.getElementById('pdfModalTitle');
    this.downloadLink = document.getElementById('pdfModalDownload') as HTMLAnchorElement | null;
    this.openTabLink = document.getElementById('btnModalOpenTab') as HTMLAnchorElement | null;
    this.fallbackOpenLink = document.getElementById('pdfModalFallbackOpen') as HTMLAnchorElement | null;
    this.fallbackDownloadLink = document.getElementById('pdfModalFallbackDownload') as HTMLAnchorElement | null;
    this.btnRotate = document.getElementById('btnModalRotate');
    this.btnRotateFullscreen = document.getElementById('btnModalRotateFullscreen');
    this.btnFullscreen = document.getElementById('btnModalFullscreen');
    this.iconFullscreen = document.getElementById('iconFullscreen');
    this.textFullscreen = document.getElementById('textFullscreen');
    this.btnExitFullscreen = document.getElementById('btnModalExitFullscreen');
    this.btnClose = document.getElementById('btnModalClose');

    this.bindEvents();
  }

  public open(url: string, title: string): void {
    if (!this.dialog || !this.frame) return;

    this.currentUrl = url;
    if (this.titleEl) this.titleEl.textContent = title;
    if (this.downloadLink) this.downloadLink.href = url;
    if (this.openTabLink) this.openTabLink.href = url;
    if (this.fallbackOpenLink) this.fallbackOpenLink.href = url;
    if (this.fallbackDownloadLink) this.fallbackDownloadLink.href = url;
    if (this.frame) this.frame.title = title;

    this.resetRotation();
    this.loadDocument();

    if (!this.dialog.open) {
      this.dialog.showModal();
    }
  }

  private loadDocument(): void {
    if (!this.frame || !this.currentUrl) return;

    const embed = canEmbedPdf();
    this.setHidden(this.fallbackEl, embed);
    this.setHidden(this.frame, !embed);
    this.setHidden(this.stage, !embed);
    this.setRotateControlsVisible(embed);

    if (!embed) {
      this.hideLoading();
      this.frame.src = 'about:blank';
      return;
    }

    this.showLoading();
    if (this.loadingTimer !== null) window.clearTimeout(this.loadingTimer);
    this.loadingTimer = window.setTimeout(() => this.hideLoading(), 12000);
    this.frame.src = buildPdfViewerUrl(this.currentUrl);
  }

  private setHidden(el: HTMLElement | null, hidden: boolean): void {
    if (!el) return;
    el.hidden = hidden;
    el.classList.toggle('is-hidden', hidden);
  }

  private showLoading(): void {
    this.setHidden(this.loadingEl, false);
  }

  private hideLoading(): void {
    if (this.loadingTimer !== null) {
      window.clearTimeout(this.loadingTimer);
      this.loadingTimer = null;
    }
    this.setHidden(this.loadingEl, true);
  }

  private setRotateControlsVisible(visible: boolean): void {
    this.setHidden(this.btnRotate, !visible);
    this.setHidden(this.btnRotateFullscreen, !visible || !this.isFullscreen);
  }

  private resetRotation(): void {
    this.rotation = 0;
    this.applyRotation();
  }

  private rotatePage(): void {
    this.rotation = nextPdfRotation(this.rotation);
    this.applyRotation();
  }

  private applyRotation(): void {
    if (!this.stage) return;
    this.stage.classList.remove(...ROTATION_CLASSES);
    if (this.rotation !== 0) {
      this.stage.classList.add(`pdf-rotate-${this.rotation}`);
    }
    const label =
      this.rotation === 0
        ? 'Girar a página 90 graus'
        : `Girar a página 90 graus. Orientação atual: ${this.rotation} graus`;
    this.btnRotate?.setAttribute('aria-label', label);
    this.btnRotateFullscreen?.setAttribute('aria-label', label);
  }

  public close(): void {
    if (!this.dialog) return;
    if (this.isFullscreen) this.exitFullscreen();
    if (this.dialog.open) this.dialog.close();
  }

  private toggleFullscreen(): void {
    if (this.isFullscreen) this.exitFullscreen();
    else this.enterFullscreen();
  }

  private enterFullscreen(): void {
    this.isFullscreen = true;
    this.dialog?.classList.add('fullscreen-active');
    this.modalWindow?.requestFullscreen?.().catch(() => {
      // O CSS de tela cheia continua valendo se o navegador recusar.
    });
    if (this.textFullscreen) this.textFullscreen.textContent = 'Mostrar barra';
    if (this.iconFullscreen) this.iconFullscreen.innerHTML = ICON_EXIT_FS;
    this.setHidden(this.btnExitFullscreen, false);
    this.setRotateControlsVisible(canEmbedPdf());
    this.btnExitFullscreen?.focus();
  }

  private exitFullscreen(): void {
    this.isFullscreen = false;
    this.dialog?.classList.remove('fullscreen-active');
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    if (this.textFullscreen) this.textFullscreen.textContent = 'Só o PDF';
    if (this.iconFullscreen) this.iconFullscreen.innerHTML = ICON_ENTER_FS;
    this.setHidden(this.btnExitFullscreen, true);
    this.setRotateControlsVisible(canEmbedPdf());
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
      if (url) {
        event.preventDefault();
        this.open(url, title);
      }
    });

    this.btnClose?.addEventListener('click', () => this.close());
    this.btnRotate?.addEventListener('click', () => this.rotatePage());
    this.btnRotateFullscreen?.addEventListener('click', () => this.rotatePage());
    this.btnFullscreen?.addEventListener('click', () => this.toggleFullscreen());
    this.btnExitFullscreen?.addEventListener('click', () => this.exitFullscreen());

    this.frame?.addEventListener('load', () => {
      if (this.frame?.src && this.frame.src !== 'about:blank') this.hideLoading();
    });

    this.dialog.addEventListener('cancel', (event) => {
      if (!this.isFullscreen) return;
      event.preventDefault();
      this.exitFullscreen();
    });

    this.dialog.addEventListener('close', () => {
      this.hideLoading();
      this.resetRotation();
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
        if (event.key === 'r' || event.key === 'R') {
          event.preventDefault();
          this.rotatePage();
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
