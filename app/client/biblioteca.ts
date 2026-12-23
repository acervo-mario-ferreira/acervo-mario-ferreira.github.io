/**
 * Controlador da página Biblioteca (/biblioteca/) para HTML pré-renderizado via nuxt-lite.
 * Executa busca sem acentos, filtros de categoria/formato, ordenação e paginação progressiva.
 */

import { normalizeText } from '../utils/text';

const PAGE_SIZE = 24;

export function bindBibliotecaPage(): void {
  const moduleEl = document.querySelector<HTMLElement>('[data-page-module="biblioteca"]');
  if (!moduleEl || moduleEl.dataset.bound === '1') return;
  moduleEl.dataset.bound = '1';

  const gridEl = moduleEl.querySelector<HTMLElement>('#booksGrid');
  const searchInput = moduleEl.querySelector<HTMLInputElement>('#searchBooksInput');
  const clearBtn = moduleEl.querySelector<HTMLButtonElement>('#btnClearBooksSearch');
  const formatSelect = moduleEl.querySelector<HTMLSelectElement>('#formatBooksSelect');
  const sortSelect = moduleEl.querySelector<HTMLSelectElement>('#sortBooksSelect');
  const statsEl = moduleEl.querySelector<HTMLElement>('#catalogStats');
  const resetBtn = moduleEl.querySelector<HTMLButtonElement>('#btnResetBooksFilters');
  const emptyState = moduleEl.querySelector<HTMLElement>('#booksEmptyState');
  const emptyResetBtn = moduleEl.querySelector<HTMLButtonElement>('#btnEmptyResetBooks');
  const loadMoreWrap = moduleEl.querySelector<HTMLElement>('#booksLoadMoreWrap');
  const loadMoreBtn = moduleEl.querySelector<HTMLButtonElement>('#btnLoadMoreBooks');
  const loadHintEl = moduleEl.querySelector<HTMLElement>('#booksLoadHint');
  const disclosure = moduleEl.querySelector<HTMLDetailsElement>('#booksFilterDisclosure');
  const chips = Array.from(moduleEl.querySelectorAll<HTMLButtonElement>('#booksCategories .chip'));

  if (!gridEl) return;

  const cards = Array.from(gridEl.querySelectorAll<HTMLElement>('.book-card'));
  const totalBooks = cards.length;

  // Em dispositivos móveis, recolhe o painel de categorias inicialmente para priorizar busca + resultados
  if (disclosure && window.innerWidth <= 860) {
    disclosure.open = false;
  }

  let currentCategory = 'todas';
  let currentFormat = 'todos';
  let currentSort = 'enciclopedia';
  let searchQuery = '';
  let visibleCount = PAGE_SIZE;

  // Suporta ?busca=... na URL
  const params = new URLSearchParams(window.location.search);
  const initialQuery = params.get('busca');
  if (initialQuery && searchInput) {
    searchQuery = initialQuery;
    searchInput.value = initialQuery;
  }

  const sortCards = (list: HTMLElement[]): HTMLElement[] => {
    const sorted = [...list];
    switch (currentSort) {
      case 'az':
        return sorted.sort((a, b) =>
          (a.dataset.title || '').localeCompare(b.dataset.title || '', 'pt-BR')
        );
      case 'za':
        return sorted.sort((a, b) =>
          (b.dataset.title || '').localeCompare(a.dataset.title || '', 'pt-BR')
        );
      case 'menor':
        return sorted.sort((a, b) => Number(a.dataset.size || 0) - Number(b.dataset.size || 0));
      case 'maior':
        return sorted.sort((a, b) => Number(b.dataset.size || 0) - Number(a.dataset.size || 0));
      case 'enciclopedia':
      default:
        return sorted.sort((a, b) => {
          const ta = Number(a.dataset.tomo || 9999);
          const tb = Number(b.dataset.tomo || 9999);
          if (ta !== tb) return ta - tb;
          return (a.dataset.title || '').localeCompare(b.dataset.title || '', 'pt-BR');
        });
    }
  };

  const applyFilters = (reorder = false): void => {
    const q = normalizeText(searchQuery);
    const ordered = reorder ? sortCards(cards) : cards;

    if (reorder) {
      const frag = document.createDocumentFragment();
      ordered.forEach((card) => frag.appendChild(card));
      if (emptyState) frag.appendChild(emptyState);
      gridEl.appendChild(frag);
    }

    const matching: HTMLElement[] = [];
    ordered.forEach((card) => {
      const matchCat = currentCategory === 'todas' || card.dataset.category === currentCategory;
      const isPdf = card.dataset.format === 'pdf';
      const matchFormat =
        currentFormat === 'todos' ||
        (currentFormat === 'pdf' && isPdf) ||
        (currentFormat === 'outros' && !isPdf);
      const matchQuery = !q || (card.dataset.search || '').includes(q);

      if (matchCat && matchFormat && matchQuery) {
        matching.push(card);
      } else {
        card.classList.add('is-hidden');
      }
    });

    matching.forEach((card, index) => {
      card.classList.toggle('is-hidden', index >= visibleCount);
    });

    const shownCount = Math.min(matching.length, visibleCount);
    const hasFilter =
      currentCategory !== 'todas' || currentFormat !== 'todos' || q.length > 0;

    if (clearBtn) {
      const hideClear = searchQuery.length === 0;
      clearBtn.hidden = hideClear;
      clearBtn.classList.toggle('is-hidden', hideClear);
    }
    if (resetBtn) {
      resetBtn.hidden = !hasFilter;
      resetBtn.classList.toggle('is-hidden', !hasFilter);
    }
    emptyState?.classList.toggle('is-hidden', matching.length > 0);

    if (statsEl) {
      statsEl.textContent = hasFilter
        ? `${matching.length} ${matching.length === 1 ? 'obra encontrada' : 'obras encontradas'} (de ${totalBooks} no acervo)`
        : `Exibindo ${shownCount} de ${totalBooks} volumes do acervo`;
    }

    if (loadMoreWrap) {
      const remaining = matching.length - shownCount;
      const hideMore = remaining <= 0;
      loadMoreWrap.hidden = hideMore;
      loadMoreWrap.classList.toggle('is-hidden', hideMore);
      if (remaining > 0 && loadMoreBtn && loadHintEl) {
        const nextBatch = Math.min(PAGE_SIZE, remaining);
        loadMoreBtn.textContent = `Carregar mais ${nextBatch} ${nextBatch === 1 ? 'obra' : 'obras'}`;
        loadHintEl.textContent = `Mostrando ${shownCount} de ${matching.length} obras`;
      }
    }
  };

  const resetFilters = (): void => {
    currentCategory = 'todas';
    currentFormat = 'todos';
    currentSort = 'enciclopedia';
    searchQuery = '';
    visibleCount = PAGE_SIZE;

    if (searchInput) searchInput.value = '';
    if (formatSelect) formatSelect.value = 'todos';
    if (sortSelect) sortSelect.value = 'enciclopedia';

    chips.forEach((c) => {
      const active = c.dataset.category === 'todas';
      c.classList.toggle('active', active);
      c.setAttribute('aria-pressed', String(active));
    });

    applyFilters(true);
  };

  searchInput?.addEventListener('input', (event) => {
    searchQuery = (event.target as HTMLInputElement).value;
    visibleCount = PAGE_SIZE;
    applyFilters(false);
  });

  clearBtn?.addEventListener('click', () => {
    searchQuery = '';
    visibleCount = PAGE_SIZE;
    if (searchInput) {
      searchInput.value = '';
      searchInput.focus();
    }
    applyFilters(false);
  });

  formatSelect?.addEventListener('change', (event) => {
    currentFormat = (event.target as HTMLSelectElement).value;
    visibleCount = PAGE_SIZE;
    applyFilters(false);
  });

  sortSelect?.addEventListener('change', (event) => {
    currentSort = (event.target as HTMLSelectElement).value;
    applyFilters(true);
  });

  loadMoreBtn?.addEventListener('click', () => {
    visibleCount += PAGE_SIZE;
    applyFilters(false);
  });

  resetBtn?.addEventListener('click', resetFilters);
  emptyResetBtn?.addEventListener('click', resetFilters);

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      currentCategory = chip.dataset.category || 'todas';
      visibleCount = PAGE_SIZE;
      chips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle('active', active);
        c.setAttribute('aria-pressed', String(active));
      });
      applyFilters(false);
    });
  });

  applyFilters(false);
}
