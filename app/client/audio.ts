/**
 * Controlador global e persistente de áudio + mini-player para Nuxt + nuxt-lite.
 * Mantém a reprodução viva durante toda a navegação SPA entre páginas.
 */

import { escapeHtml, formatTime, normalizeText } from '../utils/text';
import { readParam, writeParams } from './urlState';

const AUDIO_STORAGE_KEY = 'mfs_audio_state';

const ICON_PLAY =
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
const ICON_PAUSE =
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>';
const ICON_PLAY_SM =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
const ICON_PAUSE_SM =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>';
const ICON_VOL_ON =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>';
const ICON_VOL_OFF =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>';

export interface TrackRef {
  id: string;
  code: string;
  title: string;
  series: string;
  url: string;
}

interface PersistedAudioState {
  track: TrackRef;
  currentTime: number;
  playbackRate: number;
  volume: number;
}

export class GlobalAudioController {
  private readonly audio: HTMLAudioElement;
  private playlist: TrackRef[] = [];
  private currentTrack: TrackRef | null = null;
  private isPlaying = false;
  private playbackRate = 1;
  private pendingSeekTime = 0;
  private lastPersistAt = 0;
  private miniDismissed = false;

  // Mini-player persistente (sempre presente no layout)
  private readonly miniPlayerEl: HTMLElement | null;
  private readonly miniTitleEl: HTMLElement | null;
  private readonly miniSeriesEl: HTMLElement | null;
  private readonly miniPlayBtn: HTMLElement | null;
  private readonly miniPrevBtn: HTMLElement | null;
  private readonly miniNextBtn: HTMLElement | null;
  private readonly miniSeekSlider: HTMLInputElement | null;
  private readonly miniCurTimeEl: HTMLElement | null;
  private readonly miniTotTimeEl: HTMLElement | null;
  private readonly miniCloseBtn: HTMLElement | null;

  constructor() {
    this.audio = new Audio();
    this.audio.preload = 'metadata';

    this.miniPlayerEl = document.getElementById('miniPlayer');
    this.miniTitleEl = document.getElementById('miniPlayerTitle');
    this.miniSeriesEl = document.getElementById('miniPlayerSeries');
    this.miniPlayBtn = document.getElementById('miniPlayPauseBtn');
    this.miniPrevBtn = document.getElementById('miniPrevBtn');
    this.miniNextBtn = document.getElementById('miniNextBtn');
    this.miniSeekSlider = document.getElementById('miniSeekSlider') as HTMLInputElement | null;
    this.miniCurTimeEl = document.getElementById('miniCurrentTime');
    this.miniTotTimeEl = document.getElementById('miniTotalTime');
    this.miniCloseBtn = document.getElementById('miniCloseBtn');

    this.restorePreferences();
    this.bindGlobalEvents();
    this.bindMediaSession();
    this.bindKeyboardShortcuts();
  }

  private restorePreferences(): void {
    const saved = this.loadState();
    if (!saved) return;
    if (typeof saved.playbackRate === 'number') {
      this.playbackRate = saved.playbackRate;
      this.audio.playbackRate = saved.playbackRate;
    }
    if (typeof saved.volume === 'number') {
      this.audio.volume = Math.max(0, Math.min(1, saved.volume));
    }
    if (saved.track?.url) {
      this.currentTrack = saved.track;
      this.audio.src = saved.track.url;
      this.pendingSeekTime = saved.currentTime > 5 ? saved.currentTime : 0;
      this.syncMiniMeta(saved.track);
    }
  }

  private bindGlobalEvents(): void {
    this.audio.addEventListener('timeupdate', () => this.onTimeUpdate());
    this.audio.addEventListener('loadedmetadata', () => this.onLoadedMetadata());
    this.audio.addEventListener('waiting', () => this.setStatus('Carregando áudio histórico...', 'loading'));
    this.audio.addEventListener('canplay', () => this.clearStatus());
    this.audio.addEventListener('playing', () => {
      this.clearStatus();
      this.setPlayingState(true);
      this.showMiniPlayer();
    });
    this.audio.addEventListener('pause', () => {
      this.setPlayingState(false);
      this.persistState(true);
    });
    this.audio.addEventListener('ended', () => this.next());
    this.audio.addEventListener('error', () => {
      this.setPlayingState(false);
      this.setStatus('Não foi possível carregar este áudio agora.', 'error', true);
    });

    // Mini-player controls
    this.miniPlayBtn?.addEventListener('click', () => this.togglePlay());
    this.miniPrevBtn?.addEventListener('click', () => this.prev());
    this.miniNextBtn?.addEventListener('click', () => this.next());
    this.miniCloseBtn?.addEventListener('click', () => {
      this.audio.pause();
      this.hideMiniPlayer();
    });
    this.miniSeekSlider?.addEventListener('input', (event) => {
      const pct = Number.parseFloat((event.target as HTMLInputElement).value);
      if (this.audio.duration && Number.isFinite(pct)) {
        this.audio.currentTime = (pct / 100) * this.audio.duration;
        this.updateProgressUI(pct, this.audio.currentTime, this.audio.duration);
      }
    });

    // Delegação global para tocar qualquer aula na Home ou no Guia de Estudos
    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement | null;
      const trigger = target?.closest<HTMLElement>('[data-play-audio-id]');
      if (!trigger) return;

      const track = this.trackFromElement(trigger);
      if (!track) return;

      if (this.currentTrack?.id === track.id) {
        this.togglePlay();
      } else {
        this.loadTrack(track, true);
      }
    });
  }

  private trackFromElement(el: HTMLElement): TrackRef | null {
    const id = el.dataset.playAudioId || el.dataset.audioId;
    const url = el.dataset.audioUrl;
    if (!id || !url) return null;
    return {
      id,
      code: el.dataset.audioCode || 'MFS',
      title: el.dataset.audioTitle || 'Aula Histórica',
      series: el.dataset.audioSeries || 'Fonoteca Histórica',
      url,
    };
  }

  /**
   * Chamado toda vez que a rota /fonoteca/ é carregada ou trocada via nuxt-lite.
   */
  public bindFonotecaPage(): void {
    const moduleEl = document.querySelector<HTMLElement>('[data-page-module="fonoteca"]');
    if (!moduleEl || moduleEl.dataset.bound === '1') return;
    moduleEl.dataset.bound = '1';

    const trackButtons = Array.from(
      moduleEl.querySelectorAll<HTMLButtonElement>('#playlistContainer .audio-track-item')
    );

    this.playlist = trackButtons
      .map((btn) => this.trackFromElement(btn))
      .filter((t): t is TrackRef => t !== null);

    // Verifica query param ?aula=MFS14
    const aulaParam = readParam('aula');
    if (aulaParam) {
      const norm = normalizeText(aulaParam);
      const match = this.playlist.find(
        (t) =>
          normalizeText(t.code) === norm ||
          normalizeText(t.code).startsWith(`${norm}-`) ||
          normalizeText(t.id).includes(norm)
      );
      if (match) {
        this.loadTrack(match, true);
      }
    } else if (!this.currentTrack && this.playlist.length > 0) {
      const defaultTrack =
        this.playlist.find((t) => t.code === 'MFS01') ?? this.playlist[0];
      if (defaultTrack) {
        this.loadTrack(defaultTrack, false);
      }
    }

    // Sincroniza UI do player da página com o estado vivo do áudio persistente
    this.syncFonotecaPlayerUI();
    this.bindFonotecaControls(moduleEl, trackButtons);
  }

  private bindFonotecaControls(
    moduleEl: HTMLElement,
    trackButtons: HTMLButtonElement[]
  ): void {
    const playBtn = moduleEl.querySelector<HTMLElement>('#btnPlayPause');
    const prevBtn = moduleEl.querySelector<HTMLElement>('#btnPrevTrack');
    const nextBtn = moduleEl.querySelector<HTMLElement>('#btnNextTrack');
    const rewindBtn = moduleEl.querySelector<HTMLElement>('#btnRewind15');
    const forwardBtn = moduleEl.querySelector<HTMLElement>('#btnForward15');
    const seekSlider = moduleEl.querySelector<HTMLInputElement>('#audioSeekSlider');
    const volumeSlider = moduleEl.querySelector<HTMLInputElement>('#audioVolumeSlider');
    const muteBtn = moduleEl.querySelector<HTMLElement>('#btnMuteToggle');
    const speedButtons = Array.from(moduleEl.querySelectorAll<HTMLButtonElement>('.btn-speed'));

    playBtn?.addEventListener('click', () => this.togglePlay());
    prevBtn?.addEventListener('click', () => this.prev());
    nextBtn?.addEventListener('click', () => this.next());
    rewindBtn?.addEventListener('click', () => this.seekDelta(-15));
    forwardBtn?.addEventListener('click', () => this.seekDelta(15));

    seekSlider?.addEventListener('input', (event) => {
      const pct = Number.parseFloat((event.target as HTMLInputElement).value);
      if (this.audio.duration && Number.isFinite(pct)) {
        this.audio.currentTime = (pct / 100) * this.audio.duration;
        this.updateProgressUI(pct, this.audio.currentTime, this.audio.duration);
      }
    });

    volumeSlider?.addEventListener('input', (event) => {
      this.setVolume(Number.parseFloat((event.target as HTMLInputElement).value));
    });

    muteBtn?.addEventListener('click', () => {
      this.audio.muted = !this.audio.muted;
      this.syncVolumeUI();
    });

    speedButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setPlaybackRate(Number.parseFloat(btn.dataset.rate || '1'));
      });
    });

    // Clique em faixas da playlist
    trackButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const track = this.trackFromElement(btn);
        if (!track) return;
        if (this.currentTrack?.id === track.id) {
          this.togglePlay();
        } else {
          this.loadTrack(track, true);
        }
      });
    });

    // Busca e filtros de categoria da Fonoteca
    const searchInput = moduleEl.querySelector<HTMLInputElement>('#searchAudioInput');
    const clearBtn = moduleEl.querySelector<HTMLButtonElement>('#btnClearAudioSearch');
    const statsEl = moduleEl.querySelector<HTMLElement>('#audioStats');
    const resetBtn = moduleEl.querySelector<HTMLButtonElement>('#btnResetAudioFilters');
    const emptyState = moduleEl.querySelector<HTMLElement>('#audiosEmptyState');
    const emptyResetBtn = moduleEl.querySelector<HTMLButtonElement>('#btnEmptyResetAudios');
    const chips = Array.from(moduleEl.querySelectorAll<HTMLButtonElement>('#audioCategories .chip'));

    let currentCategory = 'todas';
    let searchQuery = '';

    const initialQuery = readParam('busca');
    const initialCategory = readParam('categoria');
    if (initialQuery && searchInput) {
      searchQuery = initialQuery;
      searchInput.value = initialQuery;
    }
    if (initialCategory && chips.some((chip) => chip.dataset.category === initialCategory)) {
      currentCategory = initialCategory;
      chips.forEach((chip) => {
        const active = chip.dataset.category === currentCategory;
        chip.classList.toggle('active', active);
        chip.setAttribute('aria-pressed', String(active));
      });
    }

    const applyFilters = (): void => {
      const q = normalizeText(searchQuery);
      let visible = 0;

      trackButtons.forEach((btn) => {
        const matchCat = currentCategory === 'todas' || btn.dataset.category === currentCategory;
        const matchSearch = !q || (btn.dataset.search || '').includes(q);
        const show = matchCat && matchSearch;
        btn.classList.toggle('is-hidden', !show);
        if (show) visible += 1;
      });

      writeParams({
        busca: searchQuery || null,
        categoria: currentCategory === 'todas' ? null : currentCategory,
        aula: readParam('aula') || null,
      });

      const hasFilter = currentCategory !== 'todas' || q.length > 0;
      if (resetBtn) {
        resetBtn.hidden = !hasFilter;
        resetBtn.classList.toggle('is-hidden', !hasFilter);
      }
      if (clearBtn) {
        const hideClear = searchQuery.length === 0;
        clearBtn.hidden = hideClear;
        clearBtn.classList.toggle('is-hidden', hideClear);
      }
      emptyState?.classList.toggle('is-hidden', visible > 0);

      if (statsEl) {
        statsEl.textContent = hasFilter
          ? `${visible} ${visible === 1 ? 'aula encontrada' : 'aulas encontradas'} (de ${trackButtons.length} na fonoteca)`
          : `Exibindo todas as ${trackButtons.length} gravações históricas`;
      }
    };

    const resetFilters = (): void => {
      currentCategory = 'todas';
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      chips.forEach((c) => {
        const active = c.dataset.category === 'todas';
        c.classList.toggle('active', active);
        c.setAttribute('aria-pressed', String(active));
      });
      applyFilters();
    };

    searchInput?.addEventListener('input', (event) => {
      searchQuery = (event.target as HTMLInputElement).value;
      applyFilters();
    });

    clearBtn?.addEventListener('click', () => {
      searchQuery = '';
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      applyFilters();
    });

    resetBtn?.addEventListener('click', resetFilters);
    emptyResetBtn?.addEventListener('click', resetFilters);

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        currentCategory = chip.dataset.category || 'todas';
        chips.forEach((c) => {
          const active = c === chip;
          c.classList.toggle('active', active);
          c.setAttribute('aria-pressed', String(active));
        });
        applyFilters();
      });
    });

    applyFilters();
  }

  public loadTrack(track: TrackRef, autoPlay = true): void {
    this.currentTrack = track;
    this.clearStatus();
    this.audio.src = track.url;
    this.audio.playbackRate = this.playbackRate;

    this.syncMiniMeta(track);
    this.syncFonotecaPlayerUI();
    this.updateProgressUI(0, 0, 0);
    this.persistState(true);
    this.syncMediaSession(track);

    if (autoPlay) {
      this.miniDismissed = false;
      this.showMiniPlayer();
      this.setStatus('Carregando áudio histórico...', 'loading');
      this.audio.play().catch(() => {
        this.clearStatus();
      });
    }
  }

  public togglePlay(): void {
    if (!this.audio.src) {
      const first = this.playlist[0];
      if (first) this.loadTrack(first, true);
      return;
    }
    if (this.isPlaying) {
      this.audio.pause();
    } else {
      this.miniDismissed = false;
      this.showMiniPlayer();
      this.audio.play().catch(() => {
        this.setStatus('Não foi possível iniciar a reprodução.', 'error', true);
      });
    }
  }

  private seekDelta(seconds: number): void {
    if (this.audio.duration) {
      this.audio.currentTime = Math.max(
        0,
        Math.min(this.audio.duration, this.audio.currentTime + seconds)
      );
    }
  }

  private setPlaybackRate(rate: number): void {
    this.playbackRate = rate;
    this.audio.playbackRate = rate;
    document.querySelectorAll<HTMLButtonElement>('.btn-speed').forEach((btn) => {
      const r = Number.parseFloat(btn.dataset.rate || '1');
      btn.classList.toggle('active', Math.abs(r - rate) < 0.01);
    });
    this.persistState(true);
  }

  private setVolume(volume: number): void {
    const clamped = Math.max(0, Math.min(1, volume));
    this.audio.volume = clamped;
    this.audio.muted = clamped === 0;
    this.syncVolumeUI();
    this.persistState(true);
  }

  private visiblePlaylist(): TrackRef[] {
    const buttons = Array.from(
      document.querySelectorAll<HTMLButtonElement>('#playlistContainer .audio-track-item')
    );
    if (buttons.length === 0) return this.playlist;
    const visibleIds = new Set(
      buttons.filter((btn) => !btn.classList.contains('is-hidden')).map((btn) => btn.dataset.audioId)
    );
    const visible = this.playlist.filter((track) => visibleIds.has(track.id));
    return visible.length > 0 ? visible : this.playlist;
  }

  private prev(): void {
    if (this.audio.currentTime > 4) {
      this.audio.currentTime = 0;
      return;
    }
    if (!this.currentTrack) return;
    const list = this.visiblePlaylist();
    const idx = list.findIndex((t) => t.id === this.currentTrack?.id);
    if (idx > 0) {
      const prevTrack = list[idx - 1];
      if (prevTrack) this.loadTrack(prevTrack, true);
    }
  }

  private next(): void {
    if (!this.currentTrack) return;
    const list = this.visiblePlaylist();
    const idx = list.findIndex((t) => t.id === this.currentTrack?.id);
    if (idx !== -1 && idx + 1 < list.length) {
      const nextTrack = list[idx + 1];
      if (nextTrack) this.loadTrack(nextTrack, true);
    }
  }

  private bindMediaSession(): void {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.setActionHandler('play', () => this.togglePlay());
    navigator.mediaSession.setActionHandler('pause', () => this.audio.pause());
    navigator.mediaSession.setActionHandler('previoustrack', () => this.prev());
    navigator.mediaSession.setActionHandler('nexttrack', () => this.next());
    navigator.mediaSession.setActionHandler('seekbackward', () => this.seekDelta(-15));
    navigator.mediaSession.setActionHandler('seekforward', () => this.seekDelta(15));
  }

  private syncMediaSession(track: TrackRef): void {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: 'Mário Ferreira dos Santos',
      album: track.series,
    });
  }

  private bindKeyboardShortcuts(): void {
    window.addEventListener('keydown', (event) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (document.querySelector('dialog[open]')) return;
      if (!this.currentTrack) return;

      if (event.key === ' ' || event.code === 'Space') {
        event.preventDefault();
        this.togglePlay();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        this.seekDelta(-15);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        this.seekDelta(15);
      }
    });
  }

  private syncMiniMeta(track: TrackRef): void {
    if (this.miniTitleEl) this.miniTitleEl.textContent = `${track.code} — ${track.title}`;
    if (this.miniSeriesEl) this.miniSeriesEl.textContent = track.series;
  }

  private syncFonotecaPlayerUI(): void {
    const track = this.currentTrack;
    const codeEl = document.getElementById('nowPlayingCode');
    const titleEl = document.getElementById('nowPlayingTitle');
    const seriesEl = document.getElementById('nowPlayingSeries');
    const downloadBtn = document.getElementById('btnDownloadAudio') as HTMLAnchorElement | null;

    if (track) {
      if (codeEl) codeEl.textContent = track.code;
      if (titleEl) titleEl.textContent = track.title;
      if (seriesEl) seriesEl.textContent = track.series;
      if (downloadBtn) downloadBtn.href = track.url;
    }

    document.querySelectorAll<HTMLButtonElement>('.btn-speed').forEach((btn) => {
      const r = Number.parseFloat(btn.dataset.rate || '1');
      btn.classList.toggle('active', Math.abs(r - this.playbackRate) < 0.01);
    });

    this.syncVolumeUI();
    this.setPlayingState(this.isPlaying);

    if (this.audio.duration) {
      const pct = (this.audio.currentTime / this.audio.duration) * 100;
      this.updateProgressUI(pct, this.audio.currentTime, this.audio.duration);
    }
  }

  private syncVolumeUI(): void {
    const effective = this.audio.muted ? 0 : this.audio.volume;
    const volumeSlider = document.getElementById('audioVolumeSlider') as HTMLInputElement | null;
    const muteBtn = document.getElementById('btnMuteToggle');

    if (volumeSlider) {
      volumeSlider.value = String(effective);
      volumeSlider.style.setProperty('--progress', `${effective * 100}%`);
    }
    if (muteBtn) {
      const muted = effective === 0;
      muteBtn.innerHTML = muted ? ICON_VOL_OFF : ICON_VOL_ON;
      muteBtn.setAttribute('aria-label', muted ? 'Ativar som' : 'Silenciar som');
    }
  }

  private showMiniPlayer(): void {
    if (!this.miniPlayerEl || this.miniDismissed) return;
    this.miniPlayerEl.hidden = false;
    this.miniPlayerEl.classList.remove('is-hidden');
    document.body.classList.add('has-mini-player');
  }

  private hideMiniPlayer(): void {
    if (!this.miniPlayerEl) return;
    this.miniDismissed = true;
    this.miniPlayerEl.hidden = true;
    this.miniPlayerEl.classList.add('is-hidden');
    document.body.classList.remove('has-mini-player');
  }

  private setStatus(message: string, type: 'loading' | 'error', withRetry = false): void {
    const statusEl = document.getElementById('audioStatus');
    if (!statusEl) return;
    statusEl.hidden = false;
    statusEl.className = `audio-status ${type === 'error' ? 'is-error' : 'is-loading'}`;
    if (withRetry) {
      statusEl.innerHTML = `
        <span>${escapeHtml(message)}</span>
        <button type="button" class="btn-reset-filters" id="btnRetryAudio">Tentar novamente</button>
      `;
      document.getElementById('btnRetryAudio')?.addEventListener('click', () => {
        if (this.currentTrack) this.loadTrack(this.currentTrack, true);
      });
    } else {
      statusEl.textContent = message;
    }
  }

  private clearStatus(): void {
    const statusEl = document.getElementById('audioStatus');
    if (!statusEl) return;
    statusEl.hidden = true;
    statusEl.classList.add('is-hidden');
    statusEl.textContent = '';
  }

  private setPlayingState(playing: boolean): void {
    this.isPlaying = playing;
    document.getElementById('vinylRecord')?.classList.toggle('playing', playing);

    const icon = playing ? ICON_PAUSE : ICON_PLAY;
    const label = playing ? 'Pausar aula' : 'Reproduzir aula';

    const playBtn = document.getElementById('btnPlayPause');
    if (playBtn) {
      playBtn.innerHTML = icon;
      playBtn.setAttribute('aria-label', label);
    }
    if (this.miniPlayBtn) {
      this.miniPlayBtn.innerHTML = icon;
      this.miniPlayBtn.setAttribute('aria-label', label);
    }

    // Atualiza destaque das faixas na página atual
    document
      .querySelectorAll<HTMLElement>('#playlistContainer .audio-track-item')
      .forEach((item) => {
        const isCurrent = item.dataset.audioId === this.currentTrack?.id;
        item.classList.toggle('active', isCurrent);
        item.setAttribute('aria-current', isCurrent ? 'true' : 'false');
        const ind = item.querySelector('.track-indicator');
        if (ind) {
          ind.innerHTML = isCurrent && playing ? ICON_PAUSE_SM : ICON_PLAY_SM;
        }
      });
  }

  private updateProgressUI(pct: number, currentSec: number, totalSec: number): void {
    const safePct = Number.isFinite(pct) ? Math.max(0, Math.min(100, pct)) : 0;
    const curText = formatTime(currentSec);
    const totText = formatTime(totalSec);

    const seekSlider = document.getElementById('audioSeekSlider') as HTMLInputElement | null;
    const curTimeEl = document.getElementById('audioCurrentTime');
    const totTimeEl = document.getElementById('audioTotalTime');

    if (seekSlider) {
      seekSlider.value = String(safePct);
      seekSlider.style.setProperty('--progress', `${safePct}%`);
      seekSlider.setAttribute('aria-valuetext', `${curText} de ${totText}`);
    }
    if (this.miniSeekSlider) {
      this.miniSeekSlider.value = String(safePct);
      this.miniSeekSlider.style.setProperty('--progress', `${safePct}%`);
    }
    if (curTimeEl) curTimeEl.textContent = curText;
    if (totTimeEl) totTimeEl.textContent = totText;
    if (this.miniCurTimeEl) this.miniCurTimeEl.textContent = curText;
    if (this.miniTotTimeEl) this.miniTotTimeEl.textContent = totText;
  }

  private onTimeUpdate(): void {
    if (!this.audio.duration) return;
    const pct = (this.audio.currentTime / this.audio.duration) * 100;
    this.updateProgressUI(pct, this.audio.currentTime, this.audio.duration);
    this.persistState(false);
  }

  private onLoadedMetadata(): void {
    if (this.pendingSeekTime > 0 && this.pendingSeekTime < this.audio.duration - 5) {
      this.audio.currentTime = this.pendingSeekTime;
    }
    this.pendingSeekTime = 0;
    const pct = this.audio.duration
      ? (this.audio.currentTime / this.audio.duration) * 100
      : 0;
    this.updateProgressUI(pct, this.audio.currentTime, this.audio.duration);
  }

  private persistState(force = false): void {
    const now = Date.now();
    if (!force && now - this.lastPersistAt < 4000) return;
    this.lastPersistAt = now;
    if (!this.currentTrack) return;

    try {
      const payload: PersistedAudioState = {
        track: this.currentTrack,
        currentTime: Math.floor(this.audio.currentTime || 0),
        playbackRate: this.playbackRate,
        volume: this.audio.volume,
      };
      localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignora bloqueios de privacidade
    }
  }

  private loadState(): PersistedAudioState | null {
    try {
      const raw = localStorage.getItem(AUDIO_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as PersistedAudioState) : null;
    } catch {
      return null;
    }
  }
}
