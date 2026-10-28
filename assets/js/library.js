/**
 * Gerenciador da Biblioteca Digital de Obras e Textos.
 * Fornece busca instantânea, filtragem por categorias e abertura no modal de leitura.
 */

export class Library {
  constructor(onReadCallback) {
    this.obras = [];
    this.filteredObras = [];
    this.currentCategory = 'todas';
    this.searchQuery = '';
    this.onReadCallback = onReadCallback;

    this.gridEl = document.getElementById('booksGrid');
    this.statsEl = document.getElementById('catalogStats');
    this.searchInput = document.getElementById('searchBooksInput');
    this.categoryChips = document.querySelectorAll('#booksCategories .chip');

    this._setupListeners();
  }

  _setupListeners() {
    if (this.searchInput) {
      this.searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value;
        this.applyFilters();
      });
    }

    this.categoryChips.forEach((chip) => {
      chip.addEventListener('click', (e) => {
        this.categoryChips.forEach((c) => c.classList.remove('active'));
        e.target.classList.add('active');
        this.currentCategory = e.target.dataset.category || 'todas';
        this.applyFilters();
      });
    });
  }

  init(obras) {
    this.obras = obras || [];
    this.applyFilters();
  }

  applyFilters() {
    const q = this.searchQuery.toLowerCase().trim();

    this.filteredObras = this.obras.filter((item) => {
      const matchCat =
        this.currentCategory === 'todas' || item.categoria === this.currentCategory;
      const matchQuery =
        !q ||
        item.titulo.toLowerCase().includes(q) ||
        (item.tomo_enciclopedia && `tomo ${item.tomo_enciclopedia}`.includes(q)) ||
        item.formato.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });

    this.render();
  }

  render() {
    if (!this.gridEl) return;
    this.gridEl.innerHTML = '';

    if (this.statsEl) {
      this.statsEl.textContent = `Exibindo ${this.filteredObras.length} de ${this.obras.length} volumes disponíveis`;
    }

    if (this.filteredObras.length === 0) {
      this.gridEl.innerHTML = `
        <div style="grid-column: 1 / -1; padding: 3rem; text-align: center; color: var(--text-muted); background: var(--bg-card); border-radius: var(--radius-md); border: 1px dashed var(--border-medium);">
          Nenhuma obra encontrada para o termo pesquisado. Tente outra categoria ou palavra-chave.
        </div>
      `;
      return;
    }

    this.filteredObras.forEach((obra) => {
      const card = document.createElement('article');
      card.className = 'book-card';

      const tomoLabel = obra.tomo_enciclopedia
        ? `Tomo ${obra.tomo_enciclopedia}`
        : obra.categoria.replace('-', ' ');

      card.innerHTML = `
        <div>
          <span class="book-badge">${tomoLabel}</span>
          <h3 class="book-title">${obra.titulo}</h3>
          <p class="book-meta">Formato: <strong>${obra.formato}</strong> • Tamanho: <strong>${obra.tamanho_formatado}</strong></p>
        </div>
        <div class="book-actions">
          <button class="btn btn-primary btn-sm btn-read" data-url="${obra.url_download}" data-title="${obra.titulo}">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>
            Ler Online
          </button>
          <a class="btn btn-outline btn-sm" href="${obra.url_download}" download target="_blank" rel="noopener noreferrer">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
            Baixar
          </a>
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

      this.gridEl.appendChild(card);
    });
  }
}
