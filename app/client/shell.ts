/**
 * Controlador global de navegação do shell persistente:
 * gaveta mobile (<dialog>), barra inferior, destaque da rota ativa e botão voltar ao topo.
 */

export class ShellController {
  private readonly mobileBtn: HTMLElement | null;
  private readonly bottomMoreBtn: HTMLElement | null;
  private readonly mobileDrawer: HTMLDialogElement | null;
  private readonly mobileCloseBtn: HTMLElement | null;
  private readonly backToTopBtn: HTMLElement | null;
  private readonly baseURL: string;

  constructor() {
    this.mobileBtn = document.getElementById('btnMobileMenu');
    this.bottomMoreBtn = document.getElementById('btnBottomNavMore');
    this.mobileDrawer = document.getElementById('mobileNavDrawer') as HTMLDialogElement | null;
    this.mobileCloseBtn = document.getElementById('btnCloseMobileMenu');
    this.backToTopBtn = document.getElementById('btnBackToTop');

    const metaBase = document.querySelector<HTMLMetaElement>('meta[name="acervo-base-url"]')?.content;
    const raw = metaBase || '/';
    this.baseURL = raw.endsWith('/') ? raw : `${raw}/`;

    this.initDrawer();
    this.initBackToTop();
    this.syncActiveLinks();
  }

  private normalizeRoutePath(pathname: string): string {
    let clean = pathname.split('?')[0]?.split('#')[0] ?? '/';
    if (this.baseURL !== '/' && clean.startsWith(this.baseURL)) {
      clean = `/${clean.slice(this.baseURL.length)}`;
    }
    clean = clean.replace(/\/index\.html$/i, '/').replace(/\/+$/, '') + '/';
    return clean === '//' ? '/' : clean;
  }

  public syncActiveLinks(): void {
    const current = this.normalizeRoutePath(window.location.pathname);
    document.querySelectorAll<HTMLElement>('[data-nav-path]').forEach((el) => {
      const target = el.dataset.navPath || '/';
      const isCurrent = target === current;
      el.classList.toggle('nav-current', isCurrent);
      if (isCurrent) {
        el.setAttribute('aria-current', 'page');
      } else {
        el.removeAttribute('aria-current');
      }
    });
  }

  private openDrawer(): void {
    if (!this.mobileDrawer) return;
    if (!this.mobileDrawer.open) {
      this.mobileDrawer.showModal();
      this.mobileBtn?.setAttribute('aria-expanded', 'true');
    }
  }

  private closeDrawer(): void {
    if (!this.mobileDrawer) return;
    if (this.mobileDrawer.open) {
      this.mobileDrawer.close();
    }
  }

  private initDrawer(): void {
    if (!this.mobileDrawer) return;

    this.mobileBtn?.addEventListener('click', () => {
      if (this.mobileDrawer?.open) {
        this.closeDrawer();
      } else {
        this.openDrawer();
      }
    });

    this.bottomMoreBtn?.addEventListener('click', () => this.openDrawer());
    this.mobileCloseBtn?.addEventListener('click', () => this.closeDrawer());

    this.mobileDrawer.addEventListener('close', () => {
      this.mobileBtn?.setAttribute('aria-expanded', 'false');
    });

    // Light-dismiss clicando fora da gaveta
    let pressedOutside = false;
    const isOutside = (event: PointerEvent): boolean => {
      const rect = this.mobileDrawer!.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    this.mobileDrawer.addEventListener('pointerdown', (event) => {
      pressedOutside = isOutside(event);
    });
    this.mobileDrawer.addEventListener('pointerup', (event) => {
      if (pressedOutside && isOutside(event)) {
        this.closeDrawer();
      }
    });

    this.mobileDrawer.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((link) => {
      link.addEventListener('click', () => this.closeDrawer());
    });
  }

  private initBackToTop(): void {
    if (!this.backToTopBtn) return;

    const toggleVisibility = (): void => {
      const shouldHide = window.scrollY <= 480;
      this.backToTopBtn!.hidden = shouldHide;
      this.backToTopBtn!.classList.toggle('is-hidden', shouldHide);
    };

    window.addEventListener('scroll', toggleVisibility, { passive: true });
    toggleVisibility();

    this.backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}
