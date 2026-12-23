<script setup lang="ts">
import type { Obra } from '~/utils/catalog';
import { getBookCategoryLabel, normalizeText } from '~/utils/text';

const props = withDefaults(
  defineProps<{
    obra: Obra;
    hiddenInitially?: boolean;
  }>(),
  {
    hiddenInitially: false,
  }
);

const isTomo = computed(() => Boolean(props.obra.tomo_enciclopedia));
const isPdf = computed(() => props.obra.formato === 'PDF');
const categoryLabel = computed(() => getBookCategoryLabel(props.obra.categoria));
const badgeLabel = computed(() =>
  props.obra.tomo_enciclopedia
    ? `Tomo ${props.obra.tomo_enciclopedia} • Enciclopédia`
    : categoryLabel.value
);

const searchBlob = computed(() =>
  normalizeText(
    [
      props.obra.titulo,
      categoryLabel.value,
      props.obra.formato,
      props.obra.tomo_enciclopedia ? `tomo ${props.obra.tomo_enciclopedia}` : '',
    ].join(' ')
  )
);
</script>

<template>
  <article
    class="book-card"
    :class="{ 'is-tomo': isTomo, 'is-hidden': hiddenInitially }"
    :data-book-id="obra.id"
    :data-category="obra.categoria"
    :data-format="obra.formato.toLowerCase()"
    :data-tomo="obra.tomo_enciclopedia ?? 9999"
    :data-size="obra.tamanho_bytes"
    :data-title="obra.titulo"
    :data-search="searchBlob"
  >
    <div>
      <div class="book-card-top">
        <span class="book-badge">{{ badgeLabel }}</span>
        <span class="format-badge" :class="{ 'format-alt': !isPdf }">{{ obra.formato }}</span>
      </div>
      <h3 class="book-title">{{ obra.titulo }}</h3>
      <p class="book-meta">
        <span>{{ obra.tamanho_formatado }}</span>
        <span aria-hidden="true">•</span>
        <span>{{ categoryLabel }}</span>
      </p>
    </div>

    <div class="book-actions">
      <template v-if="isPdf">
        <button
          type="button"
          class="btn btn-primary btn-sm btn-read"
          :data-open-pdf-url="obra.url_download"
          :data-open-pdf-title="obra.titulo"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
          </svg>
          Ler Online
        </button>
        <a
          class="btn btn-outline btn-sm"
          :href="obra.url_download"
          download
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
          </svg>
          Baixar
        </a>
      </template>

      <template v-else>
        <a
          class="btn btn-primary btn-sm"
          :href="obra.url_download"
          download
          target="_blank"
          rel="noopener noreferrer"
          :title="`Formato ${obra.formato} disponível para download direto`"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
          </svg>
          Baixar {{ obra.formato }}
        </a>
      </template>
    </div>
  </article>
</template>
