<script setup lang="ts">
import { AUDIO_CATEGORIES, AUDIOS, CATALOG_COUNTS } from '~/utils/catalog';
import { normalizeText } from '~/utils/text';

usePageSeo({
  title: 'Fonoteca Histórica | Acervo Mário Ferreira dos Santos',
  description:
    'Ouça as 90 aulas e conferências históricas gravadas da voz de Mário Ferreira dos Santos (1950–1967), com velocidade ajustável e áudio contínuo.',
  path: '/fonoteca/',
});

const defaultTrack = AUDIOS.find((a) => a.codigo === 'MFS01') ?? AUDIOS[0];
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
        <!-- Playlist e Filtros -->
        <div class="audio-list-panel">
          <div class="catalog-controls">
            <search class="search-box">
              <label for="searchAudioInput" class="sr-only">Pesquisar aulas em áudio</label>
              <IconSearch :size="20" class="search-icon" />
              <input
                id="searchAudioInput"
                type="search"
                name="busca"
                class="search-input"
                placeholder="Buscar tema, série ou código (ex: metafisica, MFS04, matese)..."
                autocomplete="off"
                autocorrect="off"
                autocapitalize="none"
                spellcheck="false"
                enterkeyhint="search"
              >
              <button
                id="btnClearAudioSearch"
                type="button"
                class="btn-clear-search is-hidden"
                aria-label="Limpar busca de áudios"
                hidden
              >
                <IconClose :size="15" />
              </button>
            </search>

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
                <span class="track-indicator">
                  <IconPlay :size="13" />
                </span>
                <div class="track-text">
                  <span class="track-name">{{ track.displayTitle }}</span>
                  <span class="track-sub">
                    <span class="track-code">{{ track.displayCode }}</span>
                    <span aria-hidden="true">/</span>
                    <span>{{ track.serie }}</span>
                  </span>
                </div>
              </div>
              <span class="track-dur">{{ track.duracao_formatada }}</span>
            </button>

            <div id="audiosEmptyState" class="empty-state is-hidden">
              <p>Nenhuma aula encontrada com os filtros selecionados.</p>
              <button id="btnEmptyResetAudios" type="button" class="btn btn-outline btn-sm">
                Mostrar todas as aulas
              </button>
            </div>
          </div>
        </div>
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
                <IconPrev :size="20" />
              </button>
              <button id="btnRewind15" type="button" class="btn-ctrl" title="Voltar 15 segundos" aria-label="Voltar 15 segundos">
                <IconRewind15 :size="22" />
              </button>
              <button id="btnPlayPause" type="button" class="btn-ctrl btn-play-pause" title="Reproduzir ou Pausar" aria-label="Reproduzir">
                <IconPlay :size="24" />
              </button>
              <button id="btnForward15" type="button" class="btn-ctrl" title="Avançar 15 segundos" aria-label="Avançar 15 segundos">
                <IconForward15 :size="22" />
              </button>
              <button id="btnNextTrack" type="button" class="btn-ctrl" title="Próxima aula" aria-label="Próxima aula">
                <IconNext :size="20" />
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
                  <IconVolume :size="18" />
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
                <IconDownload :size="14" />
                MP3
              </a>
            </div>
          </div>
        </div>

      </div>
    </section>
  </div>
</template>
