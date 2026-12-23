/**
 * Controlador de Navegação: Gaveta Mobile (<dialog>), Scrollspy e Botão Voltar ao Topo.
 */

export class NavigationController {
  constructor() {
    this.mobileBtn = document.getElementById('btnMobileMenu');
    this.mobileDrawer = document.getElementById('mobileNavDrawer');
    this.mobileCloseBtn = document.getElementById('btnCloseMobileMenu');
    this.backToTopBtn = document.getElementById('btnBackToTop');

    this._initMobileDrawer();
    this._initScrollspy();
    this._initBackToTop();
  }

  _initMobileDrawer() {
    if (!this.mobileBtn || !this.mobileDrawer) return;

    const syncExpanded = (open) => {
      this.mobileBtn.setAttribute('aria-expanded', String(open));
    };

    this.mobileBtn.addEventListener('click', () => {
      if (this.mobileDrawer.open) {
        this.mobileDrawer.close();
      } else {
        this.mobileDrawer.showModal();
        syncExpanded(true);
      }
    });

    if (this.mobileCloseBtn) {
      this.mobileCloseBtn.addEventListener('click', () => this.mobileDrawer.close());
    }

    this.mobileDrawer.addEventListener('close', () => syncExpanded(false));

    // Fecha ao clicar no backdrop (fora dos limites da gaveta)
    let pressedOutside = false;
    const isOutside = (event) => {
      const rect = this.mobileDrawer.getBoundingClientRect();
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
        this.mobileDrawer.close();
      }
    });

    // Fecha ao navegar para qualquer âncora interna
    this.mobileDrawer.querySelectorAll('.mobile-nav-link').forEach((link) => {
      link.addEventListener('click', () => this.mobileDrawer.close());
    });
  }

  _initScrollspy() {
    const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
    if (navLinks.length === 0) return;

    const supportsNative =
      typeof CSS !== 'undefined' && CSS.supports && CSS.supports('scroll-target-group: auto');

    if (supportsNative) {
      const syncAria = () => {
        const activeLink = document.querySelector('.nav-links a:target-current');
        navLinks.forEach((link) => {
          link.setAttribute('aria-current', link === activeLink ? 'true' : 'false');
        });
      };
      syncAria();
      document.addEventListener('scrollend', syncAria, { passive: true });
      return;
    }

    // Fallback com IntersectionObserver para Firefox/Safari sem scroll-target-group
    const sectionIds = navLinks
      .map((link) => link.getAttribute('href')?.slice(1))
      .filter(Boolean);
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el) => el !== null);

    if (sections.length === 0) return;

    const setActive = (activeId) => {
      navLinks.forEach((link) => {
        const isActive = link.getAttribute('href') === `#${activeId}`;
        link.classList.toggle('target-current', isActive);
        link.setAttribute('aria-current', isActive ? 'true' : 'false');
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActive(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: [0, 0.25, 0.5] }
    );

    sections.forEach((sec) => observer.observe(sec));
  }

  _initBackToTop() {
    if (!this.backToTopBtn) return;

    const toggleVisibility = () => {
      const shouldShow = window.scrollY > 520;
      this.backToTopBtn.hidden = !shouldShow;
    };

    window.addEventListener('scroll', toggleVisibility, { passive: true });
    toggleVisibility();

    this.backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}
