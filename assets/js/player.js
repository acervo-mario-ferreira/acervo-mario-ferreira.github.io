/**
 * Gerenciador da Fonoteca Histórica e Player Contínuo de Áudio.
 * Fornece playlist, controle de velocidade e sincronização de estado.
 */

export class AudioPlayer {
  constructor() {
    this.audio = new Audio();
    this.playlist = [];
    this.filteredList = [];
    this.currentIndex = -1;
    this.isPlaying = false;
    this.playbackRate = 1.0;

    // Elementos da UI
    this.discEl = document.getElementById('vinylRecord');
    this.titleEl = document.getElementById('nowPlayingTitle');
    this.seriesEl = document.getElementById('nowPlayingSeries');
    this.playBtn = document.getElementById('btnPlayPause');
    this.progressBar = document.getElementById('audioProgressBar');
    this.progressFill = document.getElementById('audioProgressFill');
    this.curTimeEl = document.getElementById('audioCurrentTime');
    this.totTimeEl = document.getElementById('audioTotalTime');
    this.playlistEl = document.getElementById('playlistContainer');

    this._setupListeners();
  }

  _setupListeners() {
    // Eventos do elemento Audio nativo
    this.audio.addEventListener('timeupdate', () => this._onTimeUpdate());
    this.audio.addEventListener('loadedmetadata', () => this._onLoadedMetadata());
    this.audio.addEventListener('ended', () => this.next());
    this.audio.addEventListener('play', () => this._setPlayingState(true));
    this.audio.addEventListener('pause', () => this._setPlayingState(false));

    // Controles
    if (this.playBtn) {
      this.playBtn.addEventListener('click', () => this.togglePlay());
    }

    const rewindBtn = document.getElementById('btnRewind15');
    if (rewindBtn) {
      rewindBtn.addEventListener('click', () => this.seekDelta(-15));
    }

    const forwardBtn = document.getElementById('btnForward15');
    if (forwardBtn) {
      forwardBtn.addEventListener('click', () => this.seekDelta(15));
    }

    // Barra de progresso clicável
    if (this.progressBar) {
      this.progressBar.addEventListener('click', (e) => {
        const rect = this.progressBar.getBoundingClientRect();
        const pos = (e.clientX - rect.left) / rect.width;
        if (this.audio.duration) {
          this.audio.currentTime = pos * this.audio.duration;
        }
      });
    }

    // Seletores de velocidade
    document.querySelectorAll('.btn-speed').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const rate = parseFloat(e.target.dataset.rate || '1.0');
        this.setPlaybackRate(rate);
        document.querySelectorAll('.btn-speed').forEach((b) => b.classList.remove('active'));
        e.target.classList.add('active');
      });
    });
  }

  init(audios) {
    this.playlist = audios || [];
    this.filteredList = [...this.playlist];
    this.renderPlaylist();

    // Seleciona a conferência clássica MFS04 por padrão se disponível
    const defaultIdx = this.playlist.findIndex((a) => a.codigo === 'MFS04');
    if (defaultIdx !== -1) {
      this.loadTrack(defaultIdx, false);
    } else if (this.playlist.length > 0) {
      this.loadTrack(0, false);
    }
  }

  filter(category, query = '') {
    const q = query.toLowerCase().trim();
    this.filteredList = this.playlist.filter((item) => {
      const matchCat = !category || category === 'todas' || item.categoria === category;
      const matchQuery =
        !q ||
        item.titulo.toLowerCase().includes(q) ||
        item.codigo.toLowerCase().includes(q) ||
        item.serie.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
    this.renderPlaylist();
  }

  renderPlaylist() {
    if (!this.playlistEl) return;
    this.playlistEl.innerHTML = '';

    if (this.filteredList.length === 0) {
      this.playlistEl.innerHTML = '<div style="padding: 1.5rem; text-align: center; color: var(--text-muted);">Nenhuma aula encontrada com os filtros selecionados.</div>';
      return;
    }

    this.filteredList.forEach((track) => {
      const globalIdx = this.playlist.findIndex((t) => t.id === track.id);
      const isCurrent = globalIdx === this.currentIndex;

      const item = document.createElement('div');
      item.className = `audio-track-item ${isCurrent ? 'active' : ''}`;
      item.innerHTML = `
        <div class="track-info">
          <span class="track-code">${track.codigo}</span>
          <span class="track-name">${track.titulo}</span>
        </div>
        <div class="track-dur">${track.tamanho_formatado}</div>
      `;
      item.addEventListener('click', () => {
        this.loadTrack(globalIdx, true);
      });
      this.playlistEl.appendChild(item);
    });
  }

  loadTrack(index, autoPlay = true) {
    if (index < 0 || index >= this.playlist.length) return;
    this.currentIndex = index;
    const track = this.playlist[index];

    this.audio.src = track.url_stream;
    this.audio.playbackRate = this.playbackRate;

    if (this.titleEl) this.titleEl.textContent = track.titulo;
    if (this.seriesEl) this.seriesEl.textContent = track.serie;

    this.renderPlaylist();

    if (autoPlay) {
      this.audio.play().catch((err) => console.warn('Autoplay bloqueado pelo navegador:', err));
    }
  }

  togglePlay() {
    if (!this.audio.src) return;
    if (this.isPlaying) {
      this.audio.pause();
    } else {
      this.audio.play().catch((err) => console.warn('Erro ao reproduzir:', err));
    }
  }

  seekDelta(seconds) {
    if (this.audio.duration) {
      this.audio.currentTime = Math.max(0, Math.min(this.audio.duration, this.audio.currentTime + seconds));
    }
  }

  setPlaybackRate(rate) {
    this.playbackRate = rate;
    this.audio.playbackRate = rate;
  }

  next() {
    if (this.currentIndex + 1 < this.playlist.length) {
      this.loadTrack(this.currentIndex + 1, true);
    }
  }

  _setPlayingState(playing) {
    this.isPlaying = playing;
    if (this.discEl) {
      if (playing) {
        this.discEl.classList.add('playing');
      } else {
        this.discEl.classList.remove('playing');
      }
    }
    if (this.playBtn) {
      this.playBtn.innerHTML = playing
        ? '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>'
        : '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
    }
  }

  _onTimeUpdate() {
    if (!this.audio.duration) return;
    const pct = (this.audio.currentTime / this.audio.duration) * 100;
    if (this.progressFill) {
      this.progressFill.style.width = `${pct}%`;
    }
    if (this.curTimeEl) {
      this.curTimeEl.textContent = this._formatTime(this.audio.currentTime);
    }
  }

  _onLoadedMetadata() {
    if (this.totTimeEl) {
      this.totTimeEl.textContent = this._formatTime(this.audio.duration);
    }
  }

  _formatTime(seconds) {
    if (isNaN(seconds)) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
}
