/**
 * Gerenciador da Biblioteca Digital de Obras e Textos.
 * Fornece busca sem acentos, filtros por categoria e formato, ordenação e paginação progressiva.
 */

import { escapeHtml, getBookCategoryLabel, normalizeText } from './text-utils.js';

const PAGE_SIZE = 24;

export class Library {
  constructor(onReadCallback) {
    this.obras = [];
    this.filteredObras = [];
    this.currentCategory = 'todas';
    this.currentFormat = 'todos';
    this.currentSort = 'enciclopedia';
    this.searchQuery = '';
    this.visibleCount = PAGE_SIZE;
    this.onReadCallback = onReadCallback;

    this.gridEl = document.getElementById('booksGrid');
    this.statsEl = document.getElementById('catalogStats');
    this.searchInput = document.getElementById('searchBooksInput');
    this.clearSearchBtn = document.getElementById('btnClearBooksSearch');
    this.formatSelect = document.getElementById('formatBooksSelect');
    this.sortSelect = document.getElementById('sortBooksSelect');
    this.resetFiltersBtn = document.getElementById('btnResetBooksFilters');
    this.loadMoreWrap = document.getElementById('booksLoadMoreWrap');
    this.loadMoreBtn = document.getElementById('btnLoadMoreBooks');
    this.loadHintEl = document.getElementById('booksLoadHint');
    this.categoryChips = Array.from(document.querySelectorAll('#booksCategories .chip'));

    this._setupListeners();
  }

  _setupListeners() {
    if (this.searchInput) {
      this.searchInput.addEventListener('input', (event) => {
        this.searchQuery = event.target.value;
        this._syncClearButton();
        this.visibleCount = PAGE_SIZE;
        this.applyFilters();
      });
    }

    if (this.clearSearchBtn) {
      this.clearSearchBtn.addEventListener('click', () => {
        this.searchQuery = '';
        if (this.searchInput) {
          this.searchInput.value = '';
          this.searchInput.focus();
        }
        this._syncClearButton();
        this.visibleCount = PAGE_SIZE;
        this.applyFilters();
      });
    }

    if (this.formatSelect) {
      this.formatSelect.addEventListener('change', (event) => {
        this.currentFormat = event.target.value;
        this.visibleCount = PAGE_SIZE;
        this.applyFilters();
      });
    }

    if (this.sortSelect) {
      this.sortSelect.addEventListener('change', (event) => {
        this.currentSort = event.target.value;
        this.applyFilters();
      });
    }

    if (this.resetFiltersBtn) {
      this.resetFiltersBtn.addEventListener('click', () => this.resetFilters());
    }

    if (this.loadMoreBtn) {
      this.loadMoreBtn.addEventListener('click', () => {
        this.visibleCount += PAGE_SIZE;
        this.render();
      });
    }

    this.categoryChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        this.setCategory(chip.dataset.category || 'todas');
      });
    });

    // Atalho "/" foca busca da biblioteca quando fora de campos de texto
    window.addEventListener('keydown', (event) => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (document.querySelector('dialog[open]')) return;
      if (this.searchInput) {
        event.preventDefault();
        this.searchInput.focus();
        this.searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  _syncClearButton() {
    if (this.clearSearchBtn) {
      this.clearSearchBtn.hidden = this.searchQuery.length === 0;
    }
  }

  init(obras) {
    this.obras = Array.isArray(obras) ? obras : [];
    this._renderCategoryCounts();
    this.applyFilters();
  }

  _renderCategoryCounts() {
    const counts = { todas: this.obras.length };
    this.obras.forEach((item) => {
      counts[item.categoria] = (counts[item.categoria] || 0) + 1;
    });

    this.categoryChips.forEach((chip) => {
      const cat = chip.dataset.category || 'todas';
      const baseLabel = chip.dataset.baseLabel || chip.textContent.trim();
      chip.dataset.baseLabel = baseLabel;
      const count = counts[cat] || 0;
      chip.innerHTML = `${escapeHtml(baseLabel)} <span class="chip-count">${count}</span>`;
    });
  }

  setCategory(category) {
    this.currentCategory = category;
    this.visibleCount = PAGE_SIZE;
    this.categoryChips.forEach((chip) => {
      const isActive = (chip.dataset.category || 'todas') === category;
      chip.classList.toggle('active', isActive);
      chip.setAttribute('aria-pressed', String(isActive));
    });
    this.applyFilters();
  }

  resetFilters() {
    this.currentCategory = 'todas';
    this.currentFormat = 'todos';
    this.currentSort = 'enciclopedia';
    this.searchQuery = '';
    this.visibleCount = PAGE_SIZE;

    if (this.searchInput) this.searchInput.value = '';
    if (this.formatSelect) this.formatSelect.value = 'todos';
    if (this.sortSelect) this.sortSelect.value = 'enciclopedia';
    this._syncClearButton();

    this.categoryChips.forEach((chip) => {
      const isAll = (chip.dataset.category || 'todas') === 'todas';
      chip.classList.toggle('active', isAll);
      chip.setAttribute('aria-pressed', String(isAll));
    });

    this.applyFilters();
  }

  /**
   * Acionado pelo Guia de Estudos: encontra a obra recomendada e abre ou filtra na biblioteca.
   * @param {string} titleQuery
   */
  focusBookByTitle(titleQuery) {
    const cleanQuery = titleQuery.split('(')[0].split('/')[0].trim();
    const normQuery = normalizeText(cleanQuery);

    const exactPdf = this.obras.find(
      (item) => item.formato === 'PDF' && normalizeText(item.titulo).includes(normQuery)
    );

    if (exactPdf && this.onReadCallback) {
      this.onReadCallback(exactPdf.url_download, exactPdf.titulo);
      return;
    }

    this.resetFilters();
    this.searchQuery = cleanQuery;
    if (this.searchInput) this.searchInput.value = cleanQuery;
    this._syncClearButton();
    this.applyFilters();

    const section = document.getElementById('obras');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  }

  applyFilters() {
    const q = normalizeText(this.searchQuery);

    const filtered = this.obras.filter((item) => {
      const matchCat =
        this.currentCategory === 'todas' || item.categoria === this.currentCategory;

      const isPdf = item.formato === 'PDF';
      const matchFormat =
        this.currentFormat === 'todos' ||
        (this.currentFormat === 'pdf' && isPdf) ||
        (this.currentFormat === 'outros' && !isPdf);

      const matchQuery =
        !q ||
        normalizeText(item.titulo).includes(q) ||
        normalizeText(getBookCategoryLabel(item.categoria)).includes(q) ||
        (item.tomo_enciclopedia && normalizeText(`tomo ${item.tomo_enciclopedia}`).includes(q)) ||
        normalizeText(item.formato).includes(q);

      return matchCat && matchFormat && matchQuery;
    });

    this.filteredObras = this._sortItems(filtered);
    this.render();
  }

  _sortItems(items) {
    const copy = [...items];
    switch (this.currentSort) {
      case 'az':
        return copy.sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'));
      case 'za':
        return copy.sort((a, b) => b.titulo.localeCompare(a.titulo, 'pt-BR'));
      case 'menor':
        return copy.sort((a, b) => (a.tamanho_bytes || 0) - (b.tamanho_bytes || 0));
      case 'maior':
        return copy.sort((a, b) => (b.tamanho_bytes || 0) - (a.tamanho_bytes || 0));
      case 'enciclopedia':
      default:
        return copy.sort((a, b) => {
          const ta = a.tomo_enciclopedia ?? Number.MAX_SAFE_INTEGER;
          const tb = b.tomo_enciclopedia ?? Number.MAX_SAFE_INTEGER;
          if (ta !== tb) return ta - tb;
          return a.titulo.localeCompare(b.titulo, 'pt-BR');
        });
    }
  }

  render() {
    if (!this.gridEl) return;
    this.gridEl.innerHTML = '';

    const hasActiveFilter =
      this.currentCategory !== 'todas' ||
      this.currentFormat !== 'todos' ||
      this.searchQuery.trim().length > 0;

    if (this.resetFiltersBtn) {
      this.resetFiltersBtn.hidden = !hasActiveFilter;
    }

    const totalFiltered = this.filteredObras.length;
    const shownItems = this.filteredObras.slice(0, this.visibleCount);

    if (this.statsEl) {
      if (totalFiltered === this.obras.length) {
        this.statsEl.textContent = `Exibindo ${shownItems.length} de ${this.obras.length} volumes do acervo`;
      } else {
        this.statsEl.textContent = `${totalFiltered} ${totalFiltered === 1 ? 'obra encontrada' : 'obras encontradas'} (de ${this.obras.length} no acervo)`;
      }
    }

    if (totalFiltered === 0) {
      this.gridEl.innerHTML = `
        <div class="empty-state">
          <p>Nenhuma obra encontrada para os filtros atuais.</p>
          <button type="button" class="btn btn-outline btn-sm" id="btnEmptyResetBooks">Limpar filtros e mostrar tudo</button>
        </div>
      `;
      const emptyBtn = document.getElementById('btnEmptyResetBooks');
      if (emptyBtn) {
        emptyBtn.addEventListener('click', () => this.resetFilters());
      }
      if (this.loadMoreWrap) this.loadMoreWrap.hidden = true;
      return;
    }

    const fragment = document.createDocumentFragment();

    shownItems.forEach((obra) => {
      const card = document.createElement('article');
      const isTomo = Boolean(obra.tomo_enciclopedia);
      const isPdf = obra.formato === 'PDF';
      card.className = `book-card${isTomo ? ' is-tomo' : ''}`;

      const badgeLabel = isTomo
        ? `Tomo ${obra.tomo_enciclopedia} • Enciclopédia`
        : getBookCategoryLabel(obra.categoria);

      const safeTitle = escapeHtml(obra.titulo);
      const safeUrl = escapeHtml(obra.url_download);
      const safeFormat = escapeHtml(obra.formato);
      const safeSize = escapeHtml(obra.tamanho_formatado);
      const safeCategory = escapeHtml(getBookCategoryLabel(obra.categoria));

      const actionsHtml = isPdf
        ? `
          <button type="button" class="btn btn-primary btn-sm btn-read">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>
            Ler Online
          </button>
          <a class="btn btn-outline btn-sm" href="${safeUrl}" download target="_blank" rel="noopener noreferrer">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
            Baixar
          </a>
        `
        : `
          <a class="btn btn-primary btn-sm" href="${safeUrl}" download target="_blank" rel="noopener noreferrer" title="Formato ${safeFormat} disponível para download direto">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
            Baixar ${safeFormat}
          </a>
        `;

      card.innerHTML = `
        <div>
          <div class="book-card-top">
            <span class="book-badge">${escapeHtml(badgeLabel)}</span>
            <span class="format-badge${isPdf ? '' : ' format-alt'}">${safeFormat}</span>
          </div>
          <h3 class="book-title">${safeTitle}</h3>
          <p class="book-meta">
            <span>${safeSize}</span>
            <span aria-hidden="true">•</span>
            <span>${safeCategory}</span>
          </p>
        </div>
        <div class="book-actions">
          ${actionsHtml}
        </div>
      `;

      const readBtn = card.querySelector('.btn-read');
      if (readBtn) {
        readBtn.addEventListener('click', () => {
          if (this.onReadCallback) {
            this.onReadCallback(obra.url_download, obra.titulo);
          }
        });
      }

      fragment.appendChild(card);
    });

    this.gridEl.appendChild(fragment);

    // Paginação progressiva
    if (this.loadMoreWrap) {
      const remaining = totalFiltered - shownItems.length;
      this.loadMoreWrap.hidden = remaining <= 0;
      if (remaining > 0 && this.loadMoreBtn && this.loadHintEl) {
        const nextBatch = Math.min(PAGE_SIZE, remaining);
        this.loadMoreBtn.textContent = `Carregar mais ${nextBatch} ${nextBatch === 1 ? 'obra' : 'obras'}`;
        this.loadHintEl.textContent = `Mostrando ${shownItems.length} de ${totalFiltered} obras`;
      }
    }
  }
}
