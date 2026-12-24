/**
 * Entrypoint leve do runtime cliente do Acervo Mário Ferreira dos Santos.
 * Inicializa os controladores globais persistentes uma única vez e re-vincula
 * cada módulo de página a cada navegação SPA do nuxt-lite.
 */

import { GlobalAudioController } from './audio';
import { bindBibliotecaPage } from './biblioteca';
import { bindBuscaPage } from './busca';
import { bindCriticaPage } from './critica';
import { PdfReaderController } from './reader';
import { ShellController } from './shell';
import { ThemeController } from './theme';

declare global {
  interface Window {
    __ACERVO_INITIALIZED__?: boolean;
  }
}

function bootstrap(): void {
  if (window.__ACERVO_INITIALIZED__) return;
  window.__ACERVO_INITIALIZED__ = true;

  new ThemeController('btnThemeToggle');
  const shell = new ShellController();
  new PdfReaderController();
  const audio = new GlobalAudioController();

  const bindCurrentPage = (): void => {
    shell.syncActiveLinks();
    bindBibliotecaPage();
    audio.bindFonotecaPage();
    bindCriticaPage();
    bindBuscaPage();
  };

  // Atalho "/" foca o campo de busca da página atual (Biblioteca ou Fonoteca)
  window.addEventListener('keydown', (event) => {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
    const tag = (event.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (document.querySelector('dialog[open]')) return;

    const searchInput =
      document.getElementById('searchBooksInput') ||
      document.getElementById('searchAudioInput') ||
      document.getElementById('searchGlobalInput');
    if (searchInput) {
      event.preventDefault();
      searchInput.focus();
      searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  bindCurrentPage();

  // Vincula instantaneamente assim que o nuxt-lite injeta o novo DOM em <main>
  const mainEl = document.querySelector('[data-page-content]') || document.querySelector('main');
  if (mainEl) {
    const observer = new MutationObserver(() => {
      queueMicrotask(bindCurrentPage);
    });
    observer.observe(mainEl, { childList: true });
  }

  // Re-sincroniza também no evento oficial nuxt-lite:navigate (quando a URL já foi atualizada)
  document.addEventListener('nuxt-lite:navigate', () => {
    bindCurrentPage();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
