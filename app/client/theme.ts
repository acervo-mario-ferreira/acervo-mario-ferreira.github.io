/**
 * Controlador de tema claro/escuro sincronizado com <meta name="color-scheme">,
 * preferência do sistema operacional e sincronização entre abas.
 */

const STORAGE_KEY = 'mfs_theme';

const ICON_MOON =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.81.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z"/></svg>';

const ICON_SUN =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58a.996.996 0 0 0-1.41 0 .996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37a.996.996 0 0 0-1.41 0 .996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0a.996.996 0 0 0 0-1.41l-1.06-1.06zm1.06-10.96a.996.996 0 0 0 0-1.41.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36a.996.996 0 0 0 0-1.41.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z"/></svg>';

type ThemeScheme = 'light' | 'dark';

export class ThemeController {
  private readonly toggleBtn: HTMLElement | null;
  private readonly metaColorScheme: HTMLMetaElement | null;
  private readonly mediaQuery: MediaQueryList;

  constructor(buttonId = 'btnThemeToggle') {
    this.toggleBtn = document.getElementById(buttonId);
    this.metaColorScheme = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    this.mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    this.applyStoredOrSystem();
    this.bindEvents();
  }

  private getStoredPreference(): ThemeScheme | null {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch {
      return null;
    }
  }

  private getSystemScheme(): ThemeScheme {
    return this.mediaQuery.matches ? 'dark' : 'light';
  }

  public getResolvedScheme(): ThemeScheme {
    return this.getStoredPreference() ?? this.getSystemScheme();
  }

  private applyStoredOrSystem(): void {
    const stored = this.getStoredPreference();
    const resolved = stored ?? this.getSystemScheme();

    if (stored) {
      document.documentElement.setAttribute('data-theme', stored);
      this.metaColorScheme?.setAttribute('content', stored);
    } else {
      document.documentElement.removeAttribute('data-theme');
      this.metaColorScheme?.setAttribute('content', 'light dark');
    }

    this.updateButton(resolved);
  }

  private updateButton(resolved: ThemeScheme): void {
    if (!this.toggleBtn) return;
    const isDark = resolved === 'dark';
    this.toggleBtn.innerHTML = isDark ? ICON_SUN : ICON_MOON;
    const label = isDark ? 'Alternar para tema claro' : 'Alternar para tema escuro';
    this.toggleBtn.setAttribute('aria-label', label);
    this.toggleBtn.setAttribute('title', label);
  }

  public toggle(): void {
    const current = this.getResolvedScheme();
    const target: ThemeScheme = current === 'dark' ? 'light' : 'dark';
    const system = this.getSystemScheme();

    try {
      if (target === system) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, target);
      }
    } catch {
      // Continua aplicando visualmente mesmo sem permissão de storage
    }

    document.documentElement.setAttribute('data-theme', target);
    this.metaColorScheme?.setAttribute('content', target === system ? 'light dark' : target);
    this.updateButton(target);
  }

  private bindEvents(): void {
    this.toggleBtn?.addEventListener('click', () => this.toggle());

    this.mediaQuery.addEventListener('change', () => {
      if (!this.getStoredPreference()) {
        this.applyStoredOrSystem();
      }
    });

    window.addEventListener('storage', (event) => {
      if (event.key === STORAGE_KEY) {
        this.applyStoredOrSystem();
      }
    });
  }
}
