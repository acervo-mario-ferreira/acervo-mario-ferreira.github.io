<template>
  <aside id="miniPlayer" class="mini-player is-hidden" aria-label="Mini-player de áudio persistente" hidden>
    <div class="mini-player-inner">
      <div class="mini-player-track">
        <span id="miniPlayerTitle" class="mini-player-title">Nenhuma aula em reprodução</span>
        <span id="miniPlayerSeries" class="mini-player-series">Fonoteca Histórica</span>
      </div>

      <div class="mini-player-controls">
        <button id="miniPrevBtn" type="button" class="btn-ctrl" aria-label="Aula anterior" title="Aula anterior">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
          </svg>
        </button>

        <button
          id="miniPlayPauseBtn"
          type="button"
          class="btn-ctrl btn-play-pause"
          aria-label="Reproduzir ou pausar"
          title="Reproduzir ou pausar"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
        </button>

        <button id="miniNextBtn" type="button" class="btn-ctrl" aria-label="Próxima aula" title="Próxima aula">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
          </svg>
        </button>
      </div>

      <div class="mini-player-progress">
        <span id="miniCurrentTime" class="mini-player-time">00:00</span>
        <label for="miniSeekSlider" class="sr-only">Progresso do áudio no mini-player</label>
        <input
          id="miniSeekSlider"
          type="range"
          class="audio-slider"
          min="0"
          max="100"
          value="0"
          step="0.1"
          aria-label="Progresso no mini-player"
        >
        <span id="miniTotalTime" class="mini-player-time">00:00</span>
      </div>

      <div class="mini-player-actions">
        <NuxtLink to="/fonoteca/" class="btn btn-outline btn-sm" title="Abrir página da Fonoteca">Fonoteca</NuxtLink>
        <button
          id="miniCloseBtn"
          type="button"
          class="btn btn-ghost btn-icon"
          aria-label="Fechar mini-player"
          title="Pausar e ocultar mini-player"
        >
          ✕
        </button>
      </div>
    </div>
  </aside>
</template>
