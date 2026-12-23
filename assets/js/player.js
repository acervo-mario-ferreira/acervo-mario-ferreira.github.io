/**
 * Gerenciador da Fonoteca Histórica e Player Contínuo de Áudio com Mini-Player Global.
 * Fornece playlist ordenada, busca sem acentos, persistência em localStorage e controles acessíveis.
 */

import {
  escapeHtml,
  formatTime,
  isHashTitle,
  normalizeText,
} from './text-utils.js';

const AUDIO_STORAGE_KEY = 'mfs_audio_state';

const ICON_PLAY =
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
const ICON_PAUSE =
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>';
const ICON_VOLUME_ON =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>';
const ICON_VOLUME_OFF =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>';

const CATEGORY_ORDER = {
  conferencias: 1,
  matese: 2,
  dialetica: 3,
  psicologia: 4,
  economia: 5,
  geral: 6,
};

export class AudioPlayer {
  constructor() {
    this.audio = new Audio();
    this.audio.preload = 'metadata';

    this.playlist = [];
    this.filteredList = [];
    this.currentIndex = -1;
    this.currentCategory = 'todas';
    this.searchQuery = '';
    this.isPlaying = false;
    this.playbackRate = 1.0;
    this.pendingSeekTime = 0;
    this._lastPersistAt = 0;
    this._miniPlayerDismissed = false;

    // Elementos do player principal
    this.discEl = document.getElementById('vinylRecord');
    this.codeEl = document.getElementById('nowPlayingCode');
    this.titleEl = document.getElementById('nowPlayingTitle');
    this.seriesEl = document.getElementById('nowPlayingSeries');
    this.statusEl = document.getElementById('audioStatus');
    this.playBtn = document.getElementById('btnPlayPause');
    this.prevBtn = document.getElementById('btnPrevTrack');
    this.nextBtn = document.getElementById('btnNextTrack');
    this.rewindBtn = document.getElementById('btnRewind15');
    this.forwardBtn = document.getElementById('btnForward15');
    this.seekSlider = document.getElementById('audioSeekSlider');
    this.curTimeEl = document.getElementById('audioCurrentTime');
    this.totTimeEl = document.getElementById('audioTotalTime');
    this.volumeSlider = document.getElementById('audioVolumeSlider');
    this.muteBtn = document.getElementById('btnMuteToggle');
    this.downloadBtn = document.getElementById('btnDownloadAudio');
    this.speedButtons = Array.from(document.querySelectorAll('.btn-speed'));

    // Elementos de filtro/playlist
    this.playlistEl = document.getElementById('playlistContainer');
    this.searchInput = document.getElementById('searchAudioInput');
    this.clearSearchBtn = document.getElementById('btnClearAudioSearch');
    this.statsEl = document.getElementById('audioStats');
    this.resetFiltersBtn = document.getElementById('btnResetAudioFilters');
    this.categoryChips = Array.from(document.querySelectorAll('#audioCategories .chip'));

    // Elementos do Mini-Player global
    this.miniPlayerEl = document.getElementById('miniPlayer');
    this.miniTitleEl = document.getElementById('miniPlayerTitle');
    this.miniSeriesEl = document.getElementById('miniPlayerSeries');
    this.miniPlayBtn = document.getElementById('miniPlayPauseBtn');
    this.miniPrevBtn = document.getElementById('miniPrevBtn');
    this.miniNextBtn = document.getElementById('miniNextBtn');
    this.miniSeekSlider = document.getElementById('miniSeekSlider');
    this.miniCurTimeEl = document.getElementById('miniCurrentTime');
    this.miniTotTimeEl = document.getElementById('miniTotalTime');
    this.miniCloseBtn = document.getElementById('miniCloseBtn');

    this._setupListeners();
  }

  _setupListeners() {
    // Eventos do <audio>
    this.audio.addEventListener('timeupdate', () => this._onTimeUpdate());
    this.audio.addEventListener('loadedmetadata', () => this._onLoadedMetadata());
    this.audio.addEventListener('waiting', () => this._setStatus('Carregando áudio histórico...', 'loading'));
    this.audio.addEventListener('canplay', () => this._clearStatus());
    this.audio.addEventListener('playing', () => {
      this._clearStatus();
      this._setPlayingState(true);
      this._showMiniPlayer();
    });
    this.audio.addEventListener('pause', () => {
      this._setPlayingState(false);
      this._persistState(true);
    });
    this.audio.addEventListener('ended', () => this.next());
    this.audio.addEventListener('error', () => {
      this._setPlayingState(false);
      this._setStatus('Não foi possível carregar este áudio agora.', 'error', true);
    });

    // Controles principais
    if (this.playBtn) this.playBtn.addEventListener('click', () => this.togglePlay());
    if (this.prevBtn) this.prevBtn.addEventListener('click', () => this.prev());
    if (this.nextBtn) this.nextBtn.addEventListener('click', () => this.next());
    if (this.rewindBtn) this.rewindBtn.addEventListener('click', () => this.seekDelta(-15));
    if (this.forwardBtn) this.forwardBtn.addEventListener('click', () => this.seekDelta(15));

    // Controles do mini-player
    if (this.miniPlayBtn) this.miniPlayBtn.addEventListener('click', () => this.togglePlay());
    if (this.miniPrevBtn) this.miniPrevBtn.addEventListener('click', () => this.prev());
    if (this.miniNextBtn) this.miniNextBtn.addEventListener('click', () => this.next());
    if (this.miniCloseBtn) {
      this.miniCloseBtn.addEventListener('click', () => {
        this.audio.pause();
        this._hideMiniPlayer();
      });
    }

    // Sliders de progresso
    const bindSeekSlider = (slider) => {
      if (!slider) return;
      slider.addEventListener('input', (event) => {
        const pct = parseFloat(event.target.value);
        if (this.audio.duration && Number.isFinite(pct)) {
          this.audio.currentTime = (pct / 100) * this.audio.duration;
          this._updateProgressUI(pct, this.audio.currentTime, this.audio.duration);
        }
      });
    };
    bindSeekSlider(this.seekSlider);
    bindSeekSlider(this.miniSeekSlider);

    // Volume e mudo
    if (this.volumeSlider) {
      this.volumeSlider.addEventListener('input', (event) => {
        const volume = parseFloat(event.target.value);
        this.setVolume(volume);
      });
    }

    if (this.muteBtn) {
      this.muteBtn.addEventListener('click', () => {
        this.audio.muted = !this.audio.muted;
        this._updateVolumeUI();
      });
    }

    // Velocidade
    this.speedButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const rate = parseFloat(btn.dataset.rate || '1');
        this.setPlaybackRate(rate);
      });
    });

    // Busca e filtros da playlist
    if (this.searchInput) {
      this.searchInput.addEventListener('input', (event) => {
        this.searchQuery = event.target.value;
        if (this.clearSearchBtn) this.clearSearchBtn.hidden = this.searchQuery.length === 0;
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
        this.clearSearchBtn.hidden = true;
        this.applyFilters();
      });
    }

    if (this.resetFiltersBtn) {
      this.resetFiltersBtn.addEventListener('click', () => this.resetFilters());
    }

    this.categoryChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        this.setCategory(chip.dataset.category || 'todas');
      });
    });
  }

  init(rawAudios) {
    this.playlist = this._preparePlaylist(rawAudios || []);
    this._renderCategoryCounts();
    this.filteredList = [...this.playlist];

    const saved = this._loadPersistedState();
    if (saved && typeof saved.playbackRate === 'number') {
      this.setPlaybackRate(saved.playbackRate, false);
    }
    if (saved && typeof saved.volume === 'number') {
      this.setVolume(saved.volume, false);
    } else {
      this._updateVolumeUI();
    }

    this.applyFilters();

    // Tenta restaurar última faixa ou seleciona MFS04 por padrão
    let initialIdx = -1;
    if (saved?.trackId) {
      initialIdx = this.playlist.findIndex((a) => a.id === saved.trackId);
      if (initialIdx !== -1 && typeof saved.currentTime === 'number' && saved.currentTime > 5) {
        this.pendingSeekTime = saved.currentTime;
      }
    }
    if (initialIdx === -1) {
      initialIdx = this.playlist.findIndex((a) => a.codigo === 'MFS04');
    }
    if (initialIdx === -1 && this.playlist.length > 0) {
      initialIdx = 0;
    }
    if (initialIdx !== -1) {
      this.loadTrack(initialIdx, false);
    }
  }

  /**
   * Ordena a playlist colocando séries catalogadas primeiro e rotulando gravações em hash no final.
   */
  _preparePlaylist(rawAudios) {
    let untitledCounter = 0;
    const enriched = rawAudios.map((item) => {
      const untitled = isHashTitle(item.titulo);
      if (untitled) untitledCounter += 1;
      return {
        ...item,
        _isUntitledHash: untitled,
        displayCode: untitled ? `REG-${String(untitledCounter).padStart(2, '0')}` : item.codigo,
        displayTitle: untitled
          ? `Gravação Histórica #${String(untitledCounter).padStart(2, '0')} (sem título catalogado)`
          : item.titulo,
      };
    });

    return enriched.sort((a, b) => {
      if (a._isUntitledHash !== b._isUntitledHash) {
        return a._isUntitledHash ? 1 : -1;
      }
      const orderA = CATEGORY_ORDER[a.categoria] ?? 99;
      const orderB = CATEGORY_ORDER[b.categoria] ?? 99;
      if (orderA !== orderB) return orderA - orderB;
      return a.displayCode.localeCompare(b.displayCode, 'pt-BR', { numeric: true });
    });
  }

  _renderCategoryCounts() {
    const counts = { todas: this.playlist.length };
    this.playlist.forEach((item) => {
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
    this.categoryChips.forEach((chip) => {
      const isActive = (chip.dataset.category || 'todas') === category;
      chip.classList.toggle('active', isActive);
      chip.setAttribute('aria-pressed', String(isActive));
    });
    this.applyFilters();
  }

  resetFilters() {
    this.currentCategory = 'todas';
    this.searchQuery = '';
    if (this.searchInput) this.searchInput.value = '';
    if (this.clearSearchBtn) this.clearSearchBtn.hidden = true;
    this.categoryChips.forEach((chip) => {
      const isAll = (chip.dataset.category || 'todas') === 'todas';
      chip.classList.toggle('active', isAll);
      chip.setAttribute('aria-pressed', String(isAll));
    });
    this.applyFilters();
  }

  applyFilters() {
    const q = normalizeText(this.searchQuery);
    this.filteredList = this.playlist.filter((item) => {
      const matchCat =
        this.currentCategory === 'todas' || item.categoria === this.currentCategory;
      const matchQuery =
        !q ||
        normalizeText(item.displayTitle).includes(q) ||
        normalizeText(item.titulo).includes(q) ||
        normalizeText(item.displayCode).includes(q) ||
        normalizeText(item.codigo).includes(q) ||
        normalizeText(item.serie).includes(q);
      return matchCat && matchQuery;
    });

    const hasActiveFilter =
      this.currentCategory !== 'todas' || this.searchQuery.trim().length > 0;
    if (this.resetFiltersBtn) {
      this.resetFiltersBtn.hidden = !hasActiveFilter;
    }

    if (this.statsEl) {
      if (!hasActiveFilter) {
        this.statsEl.textContent = `Exibindo todas as ${this.playlist.length} gravações históricas`;
      } else {
        const count = this.filteredList.length;
        this.statsEl.textContent = `${count} ${count === 1 ? 'aula encontrada' : 'aulas encontradas'} (de ${this.playlist.length} na fonoteca)`;
      }
    }

    this.renderPlaylist();
  }

  /**
   * Acionado pelo Guia de Estudos: encontra e reproduz uma aula pelo código ou nome.
   * @param {string} label
   */
  playByQuery(label) {
    const codePart = label.split(' - ')[0].trim();
    const normCode = normalizeText(codePart);
    const normLabel = normalizeText(label);

    const idx = this.playlist.findIndex(
      (item) =>
        normalizeText(item.codigo) === normCode ||
        normalizeText(item.titulo).includes(normCode) ||
        normalizeText(item.titulo).includes(normLabel)
    );

    if (idx !== -1) {
      this.loadTrack(idx, true);
      this._showMiniPlayer();
      const section = document.getElementById('fonoteca');
      if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }

  renderPlaylist() {
    if (!this.playlistEl) return;
    this.playlistEl.innerHTML = '';

    if (this.filteredList.length === 0) {
      this.playlistEl.innerHTML = `
        <div class="empty-state">
          <p>Nenhuma aula encontrada com os filtros selecionados.</p>
          <button type="button" class="btn btn-outline btn-sm" id="btnEmptyResetAudios">Mostrar todas as aulas</button>
        </div>
      `;
      const btn = document.getElementById('btnEmptyResetAudios');
      if (btn) btn.addEventListener('click', () => this.resetFilters());
      return;
    }

    const fragment = document.createDocumentFragment();

    this.filteredList.forEach((track) => {
      const globalIdx = this.playlist.findIndex((t) => t.id === track.id);
      const isCurrent = globalIdx === this.currentIndex;

      const item = document.createElement('button');
      item.type = 'button';
      item.setAttribute('role', 'listitem');
      item.className = `audio-track-item${isCurrent ? ' active' : ''}`;
      item.setAttribute('aria-current', isCurrent ? 'true' : 'false');

      const indicatorIcon =
        isCurrent && this.isPlaying
          ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>'
          : '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';

      item.innerHTML = `
        <div class="track-info">
          <span class="track-indicator">${indicatorIcon}</span>
          <div class="track-text">
            <span class="track-name">${escapeHtml(track.displayTitle)}</span>
            <span class="track-sub">
              <span class="track-code">${escapeHtml(track.displayCode)}</span>
              <span aria-hidden="true">•</span>
              <span>${escapeHtml(track.serie)}</span>
            </span>
          </div>
        </div>
        <div class="track-dur">${escapeHtml(track.tamanho_formatado)}</div>
      `;

      item.addEventListener('click', () => {
        if (isCurrent) {
          this.togglePlay();
        } else {
          this.loadTrack(globalIdx, true);
        }
      });

      fragment.appendChild(item);
    });

    this.playlistEl.appendChild(fragment);
  }

  loadTrack(index, autoPlay = true) {
    if (index < 0 || index >= this.playlist.length) return;
    this.currentIndex = index;
    const track = this.playlist[index];

    this._clearStatus();
    this.audio.src = track.url_stream;
    this.audio.playbackRate = this.playbackRate;

    if (this.codeEl) this.codeEl.textContent = track.displayCode;
    if (this.titleEl) this.titleEl.textContent = track.displayTitle;
    if (this.seriesEl) this.seriesEl.textContent = track.serie;
    if (this.downloadBtn) this.downloadBtn.href = track.url_stream;

    if (this.miniTitleEl) this.miniTitleEl.textContent = `${track.displayCode} — ${track.displayTitle}`;
    if (this.miniSeriesEl) this.miniSeriesEl.textContent = track.serie;

    this._updateProgressUI(0, 0, 0);
    this.renderPlaylist();
    this._persistState(true);

    if (autoPlay) {
      this._miniPlayerDismissed = false;
      this._showMiniPlayer();
      this._setStatus('Carregando áudio histórico...', 'loading');
      this.audio.play().catch(() => {
        this._clearStatus();
      });
    }
  }

  togglePlay() {
    if (!this.audio.src) {
      if (this.playlist.length > 0) this.loadTrack(0, true);
      return;
    }
    if (this.isPlaying) {
      this.audio.pause();
    } else {
      this._miniPlayerDismissed = false;
      this._showMiniPlayer();
      this.audio.play().catch(() => {
        this._setStatus('Não foi possível iniciar a reprodução.', 'error', true);
      });
    }
  }

  seekDelta(seconds) {
    if (this.audio.duration) {
      this.audio.currentTime = Math.max(
        0,
        Math.min(this.audio.duration, this.audio.currentTime + seconds)
      );
    }
  }

  setPlaybackRate(rate, persist = true) {
    this.playbackRate = rate;
    this.audio.playbackRate = rate;
    this.speedButtons.forEach((btn) => {
      const btnRate = parseFloat(btn.dataset.rate || '1');
      btn.classList.toggle('active', Math.abs(btnRate - rate) < 0.01);
    });
    if (persist) this._persistState(true);
  }

  setVolume(volume, persist = true) {
    const clamped = Math.max(0, Math.min(1, volume));
    this.audio.volume = clamped;
    this.audio.muted = clamped === 0;
    this._updateVolumeUI();
    if (persist) this._persistState(true);
  }

  _updateVolumeUI() {
    const effective = this.audio.muted ? 0 : this.audio.volume;
    if (this.volumeSlider) {
      this.volumeSlider.value = String(effective);
      this.volumeSlider.style.setProperty('--progress', `${effective * 100}%`);
    }
    if (this.muteBtn) {
      const muted = effective === 0;
      this.muteBtn.innerHTML = muted ? ICON_VOLUME_OFF : ICON_VOLUME_ON;
      this.muteBtn.setAttribute('aria-label', muted ? 'Ativar som' : 'Silenciar som');
    }
  }

  prev() {
    if (this.audio.currentTime > 4) {
      this.audio.currentTime = 0;
      return;
    }
    if (this.currentIndex > 0) {
      this.loadTrack(this.currentIndex - 1, true);
    }
  }

  next() {
    if (this.currentIndex + 1 < this.playlist.length) {
      this.loadTrack(this.currentIndex + 1, true);
    }
  }

  _showMiniPlayer() {
    if (!this.miniPlayerEl || this._miniPlayerDismissed) return;
    this.miniPlayerEl.hidden = false;
    document.body.classList.add('has-mini-player');
  }

  _hideMiniPlayer() {
    if (!this.miniPlayerEl) return;
    this._miniPlayerDismissed = true;
    this.miniPlayerEl.hidden = true;
    document.body.classList.remove('has-mini-player');
  }

  _setStatus(message, type = 'loading', withRetry = false) {
    if (!this.statusEl) return;
    this.statusEl.hidden = false;
    this.statusEl.className = `audio-status ${type === 'error' ? 'is-error' : 'is-loading'}`;
    if (withRetry) {
      this.statusEl.innerHTML = `
        <span>${escapeHtml(message)}</span>
        <button type="button" class="btn-reset-filters" id="btnRetryAudio">Tentar novamente</button>
      `;
      const retryBtn = document.getElementById('btnRetryAudio');
      if (retryBtn) {
        retryBtn.addEventListener('click', () => {
          if (this.currentIndex !== -1) this.loadTrack(this.currentIndex, true);
        });
      }
    } else {
      this.statusEl.textContent = message;
    }
  }

  _clearStatus() {
    if (!this.statusEl) return;
    this.statusEl.hidden = true;
    this.statusEl.textContent = '';
  }

  _setPlayingState(playing) {
    this.isPlaying = playing;
    if (this.discEl) {
      this.discEl.classList.toggle('playing', playing);
    }
    const icon = playing ? ICON_PAUSE : ICON_PLAY;
    const label = playing ? 'Pausar aula' : 'Reproduzir aula';
    if (this.playBtn) {
      this.playBtn.innerHTML = icon;
      this.playBtn.setAttribute('aria-label', label);
    }
    if (this.miniPlayBtn) {
      this.miniPlayBtn.innerHTML = icon;
      this.miniPlayBtn.setAttribute('aria-label', label);
    }
    this.renderPlaylist();
  }

  _updateProgressUI(pct, currentSec, totalSec) {
    const safePct = Number.isFinite(pct) ? Math.max(0, Math.min(100, pct)) : 0;
    const curText = formatTime(currentSec);
    const totText = formatTime(totalSec);

    if (this.seekSlider) {
      this.seekSlider.value = String(safePct);
      this.seekSlider.style.setProperty('--progress', `${safePct}%`);
      this.seekSlider.setAttribute('aria-valuetext', `${curText} de ${totText}`);
    }
    if (this.miniSeekSlider) {
      this.miniSeekSlider.value = String(safePct);
      this.miniSeekSlider.style.setProperty('--progress', `${safePct}%`);
    }
    if (this.curTimeEl) this.curTimeEl.textContent = curText;
    if (this.totTimeEl) this.totTimeEl.textContent = totText;
    if (this.miniCurTimeEl) this.miniCurTimeEl.textContent = curText;
    if (this.miniTotTimeEl) this.miniTotTimeEl.textContent = totText;
  }

  _onTimeUpdate() {
    if (!this.audio.duration) return;
    const pct = (this.audio.currentTime / this.audio.duration) * 100;
    this._updateProgressUI(pct, this.audio.currentTime, this.audio.duration);
    this._persistState(false);
  }

  _onLoadedMetadata() {
    if (this.pendingSeekTime > 0 && this.pendingSeekTime < this.audio.duration - 5) {
      this.audio.currentTime = this.pendingSeekTime;
    }
    this.pendingSeekTime = 0;
    const pct = this.audio.duration
      ? (this.audio.currentTime / this.audio.duration) * 100
      : 0;
    this._updateProgressUI(pct, this.audio.currentTime, this.audio.duration);
  }

  _persistState(force = false) {
    const now = Date.now();
    if (!force && now - this._lastPersistAt < 4000) return;
    this._lastPersistAt = now;

    const currentTrack = this.playlist[this.currentIndex];
    if (!currentTrack) return;

    try {
      localStorage.setItem(
        AUDIO_STORAGE_KEY,
        JSON.stringify({
          trackId: currentTrack.id,
          currentTime: Math.floor(this.audio.currentTime || 0),
          playbackRate: this.playbackRate,
          volume: this.audio.volume,
        })
      );
    } catch {
      // Ignora falhas de quota/privacidade do navegador
    }
  }

  _loadPersistedState() {
    try {
      const raw = localStorage.getItem(AUDIO_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
