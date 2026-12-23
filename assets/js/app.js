/**
 * Orquestrador Principal do Acervo Mário Ferreira dos Santos.
 * Coordena carregamento de dados, módulos de interface e interações entre seções.
 */

import { DataService } from './data-service.js';
import { Library } from './library.js';
import { NavigationController } from './navigation.js';
import { AudioPlayer } from './player.js';
import { ReaderModal } from './reader-modal.js';
import { escapeHtml } from './text-utils.js';
import { ThemeController } from './theme.js';

class App {
  constructor() {
    this.themeController = new ThemeController('btnThemeToggle');
    this.navigation = new NavigationController();
    this.readerModal = new ReaderModal();
    this.audioPlayer = new AudioPlayer();
    this.library = new Library((url, title) => this.readerModal.open(url, title));

    this.artigos = [];
    this.jornais = [];
    this.criticaFilter = 'todos';

    this._setupCriticaFilters();
  }

  async start() {
    const [obras, audios, artigos, jornais, cronologia, guia] = await Promise.all([
      DataService.getObras(),
      DataService.getAudios(),
      DataService.getArtigos(),
      DataService.getJornais(),
      DataService.getCronologia(),
      DataService.getGuiaEstudos(),
    ]);

    this.artigos = artigos || [];
    this.jornais = jornais || [];

    this._updateDynamicCounts({
      books: (obras || []).length,
      audios: (audios || []).length,
      critica: this.artigos.length + this.jornais.length,
    });

    this.library.init(obras);
    this.audioPlayer.init(audios);

    this._renderCriticaCounts();
    this._renderFortunaCritica();
    this._renderGuiaEstudos(guia);
    this._renderCronologia(cronologia);
  }

  _updateDynamicCounts(counts) {
    Object.entries(counts).forEach(([key, value]) => {
      document.querySelectorAll(`[data-count-target="${key}"]`).forEach((el) => {
        el.textContent = String(value);
      });
    });
  }

  _setupCriticaFilters() {
    const chips = Array.from(document.querySelectorAll('#criticaFilters .chip'));
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        this.criticaFilter = chip.dataset.filter || 'todos';
        chips.forEach((c) => {
          const active = c === chip;
          c.classList.toggle('active', active);
          c.setAttribute('aria-pressed', String(active));
        });
        this._renderFortunaCritica();
      });
    });
  }

  _renderCriticaCounts() {
    const counts = {
      todos: this.artigos.length + this.jornais.length,
      academicos: this.artigos.length,
      imprensa: this.jornais.length,
    };
    document.querySelectorAll('#criticaFilters .chip').forEach((chip) => {
      const filter = chip.dataset.filter || 'todos';
      const baseLabel = chip.dataset.baseLabel || chip.textContent.trim();
      chip.dataset.baseLabel = baseLabel;
      chip.innerHTML = `${escapeHtml(baseLabel)} <span class="chip-count">${counts[filter] || 0}</span>`;
    });
  }

  _renderFortunaCritica() {
    const container = document.getElementById('articlesGrid');
    if (!container) return;
    container.innerHTML = '';

    const fragment = document.createDocumentFragment();

    const showAcademicos =
      this.criticaFilter === 'todos' || this.criticaFilter === 'academicos';
    const showImprensa =
      this.criticaFilter === 'todos' || this.criticaFilter === 'imprensa';

    if (showAcademicos) {
      this.artigos.forEach((art) => {
        const card = document.createElement('article');
        card.className = 'article-card';

        const isExternal = /^https?:\/\//i.test(art.link || '');
        const targetAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
        const ctaLabel = isExternal ? 'Acessar Publicação ↗' : 'Ler Ensaio Completo &rarr;';
        const tagsHtml = (art.palavras_chave || [])
          .slice(0, 5)
          .map((tag) => `<span class="tag-pill">${escapeHtml(tag)}</span>`)
          .join('');

        card.innerHTML = `
          <div>
            <span class="article-type">${escapeHtml(art.tipo)}</span>
            <h3 class="article-title">${escapeHtml(art.titulo)}</h3>
            <p class="article-author">${escapeHtml(art.autor)} (${escapeHtml(art.ano)}) — ${escapeHtml(art.instituicao)}</p>
            <p class="article-desc">${escapeHtml(art.resumo)}</p>
            ${tagsHtml ? `<div class="article-tags">${tagsHtml}</div>` : ''}
          </div>
          <div class="article-footer">
            <a class="btn btn-outline btn-sm" href="${escapeHtml(art.link)}"${targetAttrs}>
              ${ctaLabel}
            </a>
          </div>
        `;
        fragment.appendChild(card);
      });
    }

    if (showImprensa) {
      this.jornais.forEach((jornal) => {
        const card = document.createElement('article');
        card.className = 'article-card';

        const tagsHtml = (jornal.topicos || [])
          .map((topic) => `<span class="tag-pill">${escapeHtml(topic)}</span>`)
          .join('');

        card.innerHTML = `
          <div>
            <span class="article-type is-press">Imprensa Histórica</span>
            <h3 class="article-title">${escapeHtml(jornal.titulo)}</h3>
            <p class="article-author">${escapeHtml(jornal.periodico)} (${escapeHtml(jornal.data)})</p>
            <p class="article-desc">${escapeHtml(jornal.descricao)}</p>
            ${tagsHtml ? `<div class="article-tags">${tagsHtml}</div>` : ''}
          </div>
          <div class="article-footer">
            <span class="press-archive-note">Registro catalogado — Hemeroteca Histórica</span>
          </div>
        `;
        fragment.appendChild(card);
      });
    }

    container.appendChild(fragment);
  }

  _renderGuiaEstudos(guia) {
    const container = document.getElementById('guiaEstudosTimeline');
    if (!container) return;
    container.innerHTML = '';

    const fragment = document.createDocumentFragment();

    (guia || []).forEach((g) => {
      const step = document.createElement('article');
      step.className = 'timeline-step';

      step.innerHTML = `
        <div class="timeline-header">
          <span class="timeline-level">Nível ${escapeHtml(g.nivel)}</span>
          <h3 class="timeline-title">${escapeHtml(g.titulo)}</h3>
          <p class="timeline-audience">${escapeHtml(g.publico)}</p>
        </div>
        <div class="timeline-books-list">
          <h4 class="timeline-subhead">Obras Recomendadas</h4>
        </div>
        <div class="timeline-audios-wrap">
          <h4 class="timeline-subhead">Áudios Chave</h4>
          <div class="timeline-audio-chips"></div>
        </div>
      `;

      const booksList = step.querySelector('.timeline-books-list');
      (g.obras_recomendadas || []).forEach((book) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'timeline-book-btn';
        btn.innerHTML = `
          <span><strong>${escapeHtml(book.titulo)}</strong>: <span class="timeline-book-reason">${escapeHtml(book.motivo)}</span></span>
          <span class="timeline-book-cta">Abrir obra &rarr;</span>
        `;
        btn.addEventListener('click', () => this.library.focusBookByTitle(book.titulo));
        booksList.appendChild(btn);
      });

      const audioChipsWrap = step.querySelector('.timeline-audio-chips');
      (g.audios_recomendados || []).forEach((audioLabel) => {
        const chipBtn = document.createElement('button');
        chipBtn.type = 'button';
        chipBtn.className = 'chip chip-audio-link';
        chipBtn.innerHTML = `
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
          <span>${escapeHtml(audioLabel)}</span>
        `;
        chipBtn.addEventListener('click', () => this.audioPlayer.playByQuery(audioLabel));
        audioChipsWrap.appendChild(chipBtn);
      });

      fragment.appendChild(step);
    });

    container.appendChild(fragment);
  }

  _renderCronologia(cronologia) {
    const list = document.getElementById('cronologiaList');
    if (!list) return;
    list.innerHTML = '';

    const fragment = document.createDocumentFragment();

    (cronologia || []).forEach((item) => {
      const el = document.createElement('article');
      el.className = 'timeline-step';
      el.innerHTML = `
        <div class="timeline-header">
          <span class="timeline-level">${escapeHtml(item.ano)}</span>
        </div>
        <p class="timeline-event-text">${escapeHtml(item.evento)}</p>
      `;
      fragment.appendChild(el);
    });

    list.appendChild(fragment);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.start();
});
