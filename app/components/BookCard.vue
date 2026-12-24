<script setup lang="ts">
import type { Obra } from '~/utils/catalog';
import { getBookCategoryLabel, normalizeText } from '~/utils/text';

const props = withDefaults(
  defineProps<{
    obra: Obra;
    edicoes?: Obra[];
    hiddenInitially?: boolean;
  }>(),
  {
    edicoes: () => [],
    hiddenInitially: false,
  }
);

const editions = computed(() => (props.edicoes.length > 0 ? props.edicoes : [props.obra]));
const readablePdf = computed(
  () => editions.value.find((item) => item.formato === 'PDF' && item.preferida) ??
    editions.value.find((item) => item.formato === 'PDF') ??
    null
);
const downloadTarget = computed(() => readablePdf.value ?? props.obra);
const isTomo = computed(() => Boolean(props.obra.tomo_enciclopedia));
const categoryLabel = computed(() => getBookCategoryLabel(props.obra.categoria));
const badgeLabel = computed(() =>
  props.obra.tomo_enciclopedia
    ? `Tomo ${props.obra.tomo_enciclopedia} — Enciclopédia`
    : categoryLabel.value
);
const formats = computed(() => [...new Set(editions.value.map((item) => item.formato.toLowerCase()))].join(','));
const otherEditions = computed(() => editions.value.filter((item) => item.id !== downloadTarget.value.id));

const searchBlob = computed(() =>
  normalizeText(
    [
      props.obra.titulo,
      categoryLabel.value,
      props.obra.edicao,
      ...editions.value.map((item) => `${item.titulo} ${item.edicao} ${item.formato}`),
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
    :data-format="readablePdf ? 'pdf' : obra.formato.toLowerCase()"
    :data-formats="formats"
    :data-tomo="obra.tomo_enciclopedia ?? 9999"
    :data-size="downloadTarget.tamanho_bytes"
    :data-title="obra.titulo"
    :data-search="searchBlob"
  >
    <div>
      <div class="book-card-top">
        <span class="book-badge">{{ badgeLabel }}</span>
        <span class="format-badge" :class="{ 'format-alt': !readablePdf }">
          {{ readablePdf ? 'PDF' : obra.formato }}
        </span>
      </div>
      <h3 class="book-title">{{ obra.titulo }}</h3>
      <p class="book-meta">
        <span>{{ downloadTarget.tamanho_formatado }}</span>
        <span aria-hidden="true">/</span>
        <span>{{ categoryLabel }}</span>
        <template v-if="editions.length > 1">
          <span aria-hidden="true">/</span>
          <span>{{ editions.length }} edições</span>
        </template>
      </p>
    </div>

    <div class="book-actions">
      <template v-if="readablePdf">
        <button
          type="button"
          class="btn btn-primary btn-sm btn-read"
          :data-open-pdf-url="readablePdf.url_download"
          :data-open-pdf-title="obra.titulo"
          :data-open-pdf-size="readablePdf.tamanho_bytes"
        >
          <IconEye :size="15" />
          Ler Online
        </button>
        <a
          class="btn btn-outline btn-sm"
          :href="readablePdf.url_download"
          download
          target="_blank"
          rel="noopener noreferrer"
        >
          <IconDownload :size="15" />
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
          <IconDownload :size="15" />
          Baixar {{ obra.formato }}
        </a>
      </template>
    </div>

    <details v-if="otherEditions.length > 0" class="book-editions">
      <summary>Outras edições e formatos</summary>
      <ul>
        <li v-for="edicao in otherEditions" :key="edicao.id">
          <span>{{ edicao.edicao }} · {{ edicao.formato }} · {{ edicao.tamanho_formatado }}</span>
          <span class="book-edition-actions">
            <button
              v-if="edicao.formato === 'PDF'"
              type="button"
              class="btn btn-outline btn-sm"
              :data-open-pdf-url="edicao.url_download"
              :data-open-pdf-title="`${obra.titulo} (${edicao.edicao})`"
              :data-open-pdf-size="edicao.tamanho_bytes"
            >
              Ler
            </button>
            <a
              class="btn btn-outline btn-sm"
              :href="edicao.url_download"
              download
              target="_blank"
              rel="noopener noreferrer"
            >
              Baixar
            </a>
          </span>
        </li>
      </ul>
    </details>
  </article>
</template>
