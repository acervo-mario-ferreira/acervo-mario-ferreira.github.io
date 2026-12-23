<script setup lang="ts">
import { AUDIO_CATEGORIES, AUDIOS, CATALOG_COUNTS } from '~/utils/catalog';
import { normalizeText } from '~/utils/text';

usePageSeo({
  title: 'Fonoteca Histórica | Acervo Mário Ferreira dos Santos',
  description:
    'Ouça as 90 aulas e conferências históricas gravadas da voz de Mário Ferreira dos Santos (1950–1967), com velocidade ajustável e áudio contínuo.',
  path: '/fonoteca/',
});

const defaultTrack = AUDIOS.find((a) => a.codigo === 'MFS04') ?? AUDIOS[0];
</script>

<template>
  <div>
    <section class="page-hero">
      <div class="page-hero-inner">
        <nav class="page-breadcrumb" aria-label="Localização">
          <NuxtLink to="/">Início</NuxtLink>
          <span aria-hidden="true">/</span>
          <span>Fonoteca Histórica</span>
        </nav>
        <h1 class="page-title">Aulas &amp; Conferências Gravadas</h1>
        <p class="page-subtitle">
          Registros autênticos da voz do filósofo (1950–1967). Ao navegar para outras páginas do acervo, a reprodução continua sem interrupção no mini-player inferior.
        </p>
      </div>
    </section>

    <section class="section" data-page-module="fonoteca">
      <div class="audio-layout">
        <!-- Player em Destaque -->
        <div class="audio-now-playing" aria-label="Reprodutor de áudio principal">
          <div id="vinylRecord" class="vinyl-record" aria-hidden="true">
            <div class="vinyl-center">MFS</div>
          </div>
          <span id="nowPlayingCode" class="now-code">{{ defaultTrack?.displayCode ?? 'MFS' }}</span>
          <h2 id="nowPlayingTitle" class="now-title">{{ defaultTrack?.displayTitle ?? 'Selecione uma aula' }}</h2>
          <p id="nowPlayingSeries" class="now-series">{{ defaultTrack?.serie ?? 'Fonoteca Histórica' }}</p>

          <div id="audioStatus" class="audio-status is-hidden" role="status" aria-live="polite" hidden />

          <div class="audio-controls">
            <label for="audioSeekSlider" class="sr-only">Posição da reprodução</label>
            <input
              id="audioSeekSlider"
              type="range"
              class="audio-slider"
              min="0"
              max="100"
              value="0"
              step="0.1"
              aria-label="Barra de progresso do áudio"
            >

            <div class="audio-time-row">
              <span id="audioCurrentTime">00:00</span>
              <span id="audioTotalTime">00:00</span>
            </div>

            <div class="player-buttons">
              <button id="btnPrevTrack" type="button" class="btn-ctrl" title="Aula anterior" aria-label="Aula anterior">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
                </svg>
              </button>
              <button id="btnRewind15" type="button" class="btn-ctrl" title="Voltar 15 segundos" aria-label="Voltar 15 segundos">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.2 3.16-1.93 5.12-1.93 3.53 0 6.47 2.39 7.34 5.65l2.45-.8C21.08 11.03 17.15 8 12.5 8z" />
                  <text x="12" y="16" font-size="7" font-weight="bold" text-anchor="middle" fill="currentColor">15</text>
                </svg>
              </button>
              <button id="btnPlayPause" type="button" class="btn-ctrl btn-play-pause" title="Reproduzir ou Pausar" aria-label="Reproduzir">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </button>
              <button id="btnForward15" type="button" class="btn-ctrl" title="Avançar 15 segundos" aria-label="Avançar 15 segundos">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M10 4v3.38A9.95 9.95 0 0 1 12 7c4.65 0 8.58 3.03 9.79 7.28l-2.45.8c-.87-3.26-3.81-5.65-7.34-5.65-1.96 0-3.73.73-5.12 1.93L10.5 15H1.5V6l3.6 3.6A11.9 11.9 0 0 1 10 4z" />
                  <text x="12" y="16" font-size="7" font-weight="bold" text-anchor="middle" fill="currentColor">15</text>
                </svg>
              </button>
              <button id="btnNextTrack" type="button" class="btn-ctrl" title="Próxima aula" aria-label="Próxima aula">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                </svg>
              </button>
            </div>

            <div class="speed-selector" role="group" aria-label="Velocidade de reprodução">
              <span class="speed-label">Velocidade:</span>
              <button type="button" class="btn-speed" data-rate="0.75">0.75x</button>
              <button type="button" class="btn-speed active" data-rate="1">1.0x</button>
              <button type="button" class="btn-speed" data-rate="1.25">1.25x</button>
              <button type="button" class="btn-speed" data-rate="1.5">1.5x</button>
              <button type="button" class="btn-speed" data-rate="2">2.0x</button>
            </div>

            <div class="player-secondary-row">
              <div class="volume-control">
                <button id="btnMuteToggle" type="button" class="btn-ctrl" title="Silenciar ou ativar som" aria-label="Silenciar som">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
                  </svg>
                </button>
                <label for="audioVolumeSlider" class="sr-only">Volume</label>
                <input
                  id="audioVolumeSlider"
                  type="range"
                  class="audio-slider volume-slider"
                  min="0"
                  max="1"
                  step="0.05"
                  value="1"
                  aria-label="Volume do áudio"
                >
              </div>

              <a
                id="btnDownloadAudio"
                class="btn btn-outline btn-sm"
                :href="defaultTrack?.url_stream ?? '#'"
                download
                target="_blank"
                rel="noopener noreferrer"
                title="Baixar arquivo MP3 da aula atual"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
                </svg>
                MP3
              </a>
            </div>
          </div>
        </div>

        <!-- Playlist e Filtros -->
        <div class="audio-list-panel">
          <div class="catalog-controls">
            <div class="search-box">
              <label for="searchAudioInput" class="sr-only">Pesquisar aulas em áudio</label>
              <svg class="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
              </svg>
              <input
                id="searchAudioInput"
                type="search"
                class="search-input"
                placeholder="Buscar tema, série ou código (ex: metafisica, MFS04, matese)..."
                autocomplete="off"
              >
              <button
                id="btnClearAudioSearch"
                type="button"
                class="btn-clear-search is-hidden"
                aria-label="Limpar busca de áudios"
                hidden
              >
                ✕
              </button>
            </div>

            <div id="audioCategories" class="category-chips" role="group" aria-label="Séries da Fonoteca">
              <button
                v-for="cat in AUDIO_CATEGORIES"
                :key="cat.slug"
                type="button"
                class="chip"
                :class="{ active: cat.slug === 'todas' }"
                :data-category="cat.slug"
                :aria-pressed="cat.slug === 'todas' ? 'true' : 'false'"
              >
                {{ cat.label }}
                <span class="chip-count">{{ cat.count }}</span>
              </button>
            </div>

            <div class="catalog-meta-row">
              <div id="audioStats" class="catalog-stats" role="status" aria-live="polite">
                Exibindo todas as {{ CATALOG_COUNTS.audios }} gravações históricas
              </div>
              <button id="btnResetAudioFilters" type="button" class="btn-reset-filters is-hidden" hidden>
                Limpar filtros
              </button>
            </div>
          </div>

          <div id="playlistContainer" class="playlist-container" role="list" aria-label="Lista de aulas gravadas">
            <button
              v-for="track in AUDIOS"
              :key="track.id"
              type="button"
              role="listitem"
              class="audio-track-item"
              :class="{ active: track.id === defaultTrack?.id }"
              :data-audio-id="track.id"
              :data-category="track.categoria"
              :data-audio-code="track.displayCode"
              :data-audio-raw-code="track.codigo"
              :data-audio-title="track.displayTitle"
              :data-audio-series="track.serie"
              :data-audio-url="track.url_stream"
              :data-search="normalizeText(`${track.displayTitle} ${track.titulo} ${track.displayCode} ${track.codigo} ${track.serie}`)"
            >
              <div class="track-info">
                <span class="track-indicator" aria-hidden="true">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
                <div class="track-text">
                  <span class="track-name">{{ track.displayTitle }}</span>
                  <span class="track-sub">
                    <span class="track-code">{{ track.displayCode }}</span>
                    <span aria-hidden="true">•</span>
                    <span>{{ track.serie }}</span>
                  </span>
                </div>
              </div>
              <span class="track-dur">{{ track.tamanho_formatado }}</span>
            </button>

            <div id="audiosEmptyState" class="empty-state is-hidden">
              <p>Nenhuma aula encontrada com os filtros selecionados.</p>
              <button id="btnEmptyResetAudios" type="button" class="btn btn-outline btn-sm">
                Mostrar todas as aulas
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
