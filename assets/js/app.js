/**
 * Orquestrador Principal do Acervo Mário Ferreira dos Santos.
 * Inicializa a aplicação, gerencia temas, modais e módulos de conteúdo.
 */

import { DataService } from './data-service.js';
import { Library } from './library.js';
import { AudioPlayer } from './player.js';

class App {
  constructor() {
    this.theme = localStorage.getItem('mfs_theme') || 'light';
    this.modal = document.getElementById('pdfModal');
    this.modalWindow = document.getElementById('pdfModalWindow');
    this.modalFrame = document.getElementById('pdfModalFrame');
    this.modalTitle = document.getElementById('pdfModalTitle');
    this.modalDownload = document.getElementById('pdfModalDownload');
    this.modalOpenTab = document.getElementById('btnModalOpenTab');
    this.btnFullscreen = document.getElementById('btnModalFullscreen');
    this.iconFullscreen = document.getElementById('iconFullscreen');
    this.textFullscreen = document.getElementById('textFullscreen');
    this.isFullscreen = false;

    this.audioPlayer = new AudioPlayer();
    this.library = new Library((url, title) => this.openReader(url, title));

    this._initTheme();
    this._setupGlobalEvents();
  }

  async start() {
    console.log('Iniciando Acervo Mário Ferreira dos Santos...');

    // Carregamento paralelo dos dados
    const [obras, audios, artigos, jornais, cronologia, guia] = await Promise.all([
      DataService.getObras(),
      DataService.getAudios(),
      DataService.getArtigos(),
      DataService.getJornais(),
      DataService.getCronologia(),
      DataService.getGuiaEstudos()
    ]);

    // Inicialização dos módulos
    this.library.init(obras);
    this.audioPlayer.init(audios);

    this._renderFortunaCritica(artigos, jornais);
    this._renderCronologia(cronologia);
    this._renderGuiaEstudos(guia);
    this._setupAudioSearch();
  }

  _initTheme() {
    document.documentElement.setAttribute('data-theme', this.theme);
    const toggleBtn = document.getElementById('btnThemeToggle');
    if (toggleBtn) {
      toggleBtn.innerHTML = this.theme === 'dark'
        ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.81.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z"/></svg>'
        : '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1z"/></svg>';
    }
  }

  toggleTheme() {
    this.theme = this.theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('mfs_theme', this.theme);
    this._initTheme();
  }

  openReader(url, title) {
    if (!this.modal || !this.modalFrame) return;
    this.modalTitle.textContent = title;
    if (this.modalDownload) this.modalDownload.href = url;
    if (this.modalOpenTab) this.modalOpenTab.href = url;
    this.modalFrame.src = url;
    this.modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  closeReader() {
    if (!this.modal) return;
    if (this.isFullscreen) {
      this.exitFullscreen();
    }
    this.modal.classList.remove('open');
    this.modalFrame.src = '';
    document.body.style.overflow = '';
  }

  toggleFullscreen() {
    if (!this.isFullscreen) {
      this.enterFullscreen();
    } else {
      this.exitFullscreen();
    }
  }

  enterFullscreen() {
    this.isFullscreen = true;
    if (this.modal) this.modal.classList.add('fullscreen-active');
    if (this.modalWindow) this.modalWindow.classList.add('is-fullscreen');

    // Tenta API nativa de fullscreen do navegador para o leitor
    if (this.modalWindow && this.modalWindow.requestFullscreen) {
      this.modalWindow.requestFullscreen().catch(() => {
        // Fallback CSS já aplicado
      });
    }

    if (this.textFullscreen) this.textFullscreen.textContent = 'Restaurar';
    if (this.iconFullscreen) {
      this.iconFullscreen.innerHTML = '<path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/>';
    }
  }

  exitFullscreen() {
    this.isFullscreen = false;
    if (this.modal) this.modal.classList.remove('fullscreen-active');
    if (this.modalWindow) this.modalWindow.classList.remove('is-fullscreen');

    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }

    if (this.textFullscreen) this.textFullscreen.textContent = 'Tela Cheia';
    if (this.iconFullscreen) {
      this.iconFullscreen.innerHTML = '<path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>';
    }
  }

  _setupGlobalEvents() {
    const themeBtn = document.getElementById('btnThemeToggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => this.toggleTheme());
    }

    const modalClose = document.getElementById('btnModalClose');
    if (modalClose) {
      modalClose.addEventListener('click', () => this.closeReader());
    }

    const btnMobile = document.getElementById('btnMobileMenu');
    const mobileDrawer = document.getElementById('mobileNavDrawer');
    if (btnMobile && mobileDrawer) {
      btnMobile.addEventListener('click', () => {
        const isOpen = mobileDrawer.classList.toggle('open');
        btnMobile.classList.toggle('open', isOpen);
        btnMobile.setAttribute('aria-expanded', String(isOpen));
        mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
      });

      mobileDrawer.querySelectorAll('.mobile-nav-link').forEach((link) => {
        link.addEventListener('click', () => {
          mobileDrawer.classList.remove('open');
          btnMobile.classList.remove('open');
          btnMobile.setAttribute('aria-expanded', 'false');
          mobileDrawer.setAttribute('aria-hidden', 'true');
        });
      });
    }

    if (this.btnFullscreen) {
      this.btnFullscreen.addEventListener('click', () => this.toggleFullscreen());
    }

    // Listener para o evento nativo de fullscreenchange do browser
    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement && this.isFullscreen) {
        this.exitFullscreen();
      }
    });

    if (this.modal) {
      this.modal.addEventListener('click', (e) => {
        // Fecha ao clicar fora da janela do modal se não estiver em tela cheia
        if (e.target === this.modal && !this.isFullscreen) {
          this.closeReader();
        }
      });
    }

    window.addEventListener('keydown', (e) => {
      const isModalOpen = this.modal && this.modal.classList.contains('open');
      if (e.key === 'Escape' && isModalOpen) {
        this.closeReader();
      } else if ((e.key === 'f' || e.key === 'F') && isModalOpen) {
        // Atalho F para alternar tela cheia quando o leitor está aberto
        e.preventDefault();
        this.toggleFullscreen();
      }
    });
  }

  _setupAudioSearch() {
    const searchAudio = document.getElementById('searchAudioInput');
    const audioChips = document.querySelectorAll('#audioCategories .chip');
    let currentCat = 'todas';

    if (searchAudio) {
      searchAudio.addEventListener('input', (e) => {
        this.audioPlayer.filter(currentCat, e.target.value);
      });
    }

    audioChips.forEach((chip) => {
      chip.addEventListener('click', (e) => {
        audioChips.forEach((c) => c.classList.remove('active'));
        e.target.classList.add('active');
        currentCat = e.target.dataset.category || 'todas';
        this.audioPlayer.filter(currentCat, searchAudio ? searchAudio.value : '');
      });
    });
  }

  _renderFortunaCritica(artigos, jornais) {
    const container = document.getElementById('articlesGrid');
    if (!container) return;
    container.innerHTML = '';

    // Renderiza artigos acadêmicos e teses
    (artigos || []).forEach((art) => {
      const card = document.createElement('div');
      card.className = 'article-card';
      card.innerHTML = `
        <div>
          <span class="article-type">${art.tipo}</span>
          <h3 class="article-title">${art.titulo}</h3>
          <p class="article-author">${art.autor} (${art.ano}) — ${art.instituicao}</p>
          <p class="article-desc">${art.resumo}</p>
        </div>
        <div>
          <a class="btn btn-outline btn-sm" href="${art.link}" target="_blank" rel="noopener noreferrer">
            Acessar Publicação &rarr;
          </a>
        </div>
      `;
      container.appendChild(card);
    });

    // Renderiza artigos de jornal históricos
    (jornais || []).forEach((jornal) => {
      const card = document.createElement('div');
      card.className = 'article-card';
      card.innerHTML = `
        <div>
          <span class="article-type" style="color: var(--accent-gold);">Imprensa Histórica</span>
          <h3 class="article-title">${jornal.titulo}</h3>
          <p class="article-author">${jornal.periodico} (${jornal.data})</p>
          <p class="article-desc">${jornal.descricao}</p>
        </div>
        <div>
          <span style="font-size: 0.8rem; color: var(--text-muted); font-style: italic;">Acervo Hemeroteca Histórica</span>
        </div>
      `;
      container.appendChild(card);
    });
  }

  _renderCronologia(cronologia) {
    const list = document.getElementById('cronologiaList');
    if (!list) return;
    list.innerHTML = '';

    (cronologia || []).forEach((item) => {
      const el = document.createElement('div');
      el.className = 'timeline-step';
      el.innerHTML = `
        <div class="timeline-header">
          <span class="timeline-level">Ano ${item.ano}</span>
        </div>
        <p style="font-size: 0.95rem; color: var(--text-secondary); line-height: 1.6;">${item.evento}</p>
      `;
      list.appendChild(el);
    });
  }

  _renderGuiaEstudos(guia) {
    const container = document.getElementById('guiaEstudosTimeline');
    if (!container) return;
    container.innerHTML = '';

    (guia || []).forEach((g) => {
      const step = document.createElement('div');
      step.className = 'timeline-step';

      const booksHtml = (g.obras_recomendadas || [])
        .map((b) => `<div class="timeline-book-item"><strong>${b.titulo}</strong>: ${b.motivo}</div>`)
        .join('');

      const audiosHtml = (g.audios_recomendados || [])
        .map((a) => `<span class="chip" style="margin-right: 0.35rem; margin-top: 0.35rem; display: inline-block;">${a}</span>`)
        .join('');

      step.innerHTML = `
        <div class="timeline-header">
          <span class="timeline-level">Nível ${g.nivel}</span>
          <h3 class="timeline-title">${g.titulo}</h3>
          <p style="font-size: 0.88rem; color: var(--text-muted); margin-top: 0.25rem;">${g.publico}</p>
        </div>
        <div class="timeline-books-list">
          <h4 style="font-size: 0.9rem; font-family: var(--font-serif); color: var(--accent-gold);">Obras Recomendadas</h4>
          ${booksHtml}
        </div>
        <div style="margin-top: 1rem;">
          <h4 style="font-size: 0.9rem; font-family: var(--font-serif); color: var(--accent-gold); margin-bottom: 0.35rem;">Áudios Chave</h4>
          ${audiosHtml}
        </div>
      `;
      container.appendChild(step);
    });
  }
}

// Inicia aplicação após o carregamento do DOM
document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.start();
});
