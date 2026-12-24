<script setup lang="ts">
import { AUDIOS, CATALOG_COUNTS, OBRAS } from '~/utils/catalog';

usePageSeo({
  title: 'Acervo Mário Ferreira dos Santos | Filosofia Concreta',
  description:
    `Portal de pesquisa, biblioteca digital com ${CATALOG_COUNTS.books} obras, fonoteca com ${CATALOG_COUNTS.audios} aulas gravadas, fortuna crítica e guia de estudos de Mário Ferreira dos Santos.`,
  path: '/',
});

const featuredIds = [
  'filosofia-e-cosmovisao-pdf',
  'logica-e-dialetica-livro-completo-pdf',
  'teoria-do-conhecimento-livro-completo-pdf',
  'ontologia-e-cosmologia-pdf',
  'filosofia-concreta-vol-1-logos-pdf',
  'a-sabedoria-dos-principios-pdf',
];

const featuredBooks = featuredIds
  .map((id) => OBRAS.find((o) => o.id === id))
  .filter((o): o is NonNullable<typeof o> => Boolean(o));

const featuredAudioCodes = ['MFS04', 'MFS10', 'MFS13', 'MFS32'];
const featuredAudios = featuredAudioCodes
  .map((code) => AUDIOS.find((a) => a.codigo === code))
  .filter((a): a is NonNullable<typeof a> => Boolean(a));
</script>

<template>
  <div>
    <!-- Hero Editorial (sem foto vertical) -->
    <section class="hero-section">
      <div class="hero-container">
        <div class="hero-text">
          <span class="hero-quote-badge">Filosofia Brasileira Universal (1907 – 1968)</span>
          <h1 class="hero-title">O Pensamento Vivo de Mário Ferreira dos Santos</h1>
          <blockquote class="hero-quote">
            "Podes perder até a tua última esperança, mas nunca deves perder a tua dignidade."
          </blockquote>
          <p class="hero-desc">
            Portal dedicado à preservação, pesquisa e estudo do maior corpus filosófico das Américas.
            Explore a <em>Enciclopédia de Ciências Filosóficas</em>, ouça as aulas históricas gravadas
            pelo filósofo com áudio contínuo entre páginas e siga um roteiro estruturado de estudos.
          </p>

          <div class="hero-cta">
            <NuxtLink to="/biblioteca/" class="btn btn-primary">
              <IconBook :size="18" />
              Explorar Biblioteca
            </NuxtLink>
            <NuxtLink to="/fonoteca/" class="btn btn-outline">
              <IconAudio :size="18" />
              Ouvir Fonoteca
            </NuxtLink>
            <NuxtLink to="/guia-estudos/" class="btn btn-ghost">
              <span>Começar pelo Guia</span>
              <IconArrowRight :size="16" />
            </NuxtLink>
          </div>

          <div class="hero-metrics" aria-label="Resumo quantitativo do acervo">
            <div class="hero-metric">
              <span class="hero-metric-value">{{ CATALOG_COUNTS.books }}</span>
              <span class="hero-metric-label">Obras &amp; Textos</span>
            </div>
            <div class="hero-metric">
              <span class="hero-metric-value">{{ CATALOG_COUNTS.audios }}</span>
              <span class="hero-metric-label">Aulas Gravadas</span>
            </div>
            <div class="hero-metric">
              <span class="hero-metric-value">{{ CATALOG_COUNTS.critica }}</span>
              <span class="hero-metric-label">Estudos &amp; Imprensa</span>
            </div>
            <div class="hero-metric">
              <span class="hero-metric-value">{{ CATALOG_COUNTS.niveis }}</span>
              <span class="hero-metric-label">Níveis de Estudo</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Pilares Filosóficos -->
    <section class="pillars-section" aria-label="Pilares da Filosofia Concreta">
      <div class="pillar-card">
        <div class="pillar-num">I. Demonstração Apodítica</div>
        <h2 class="pillar-title">Filosofia Concreta</h2>
        <p class="pillar-desc">
          Edifício ontológico construído segundo o método geométrico a partir do postulado incontestável:
          <em>se algo é, algo há</em>. Uma defesa rigorosa da verdade contra o ceticismo e o niilismo.
        </p>
      </div>

      <div class="pillar-card">
        <div class="pillar-num">II. Instrumental Lógico</div>
        <h2 class="pillar-title">A Decadialética</h2>
        <p class="pillar-desc">
          Método de análise sob dez campos de tensão capaz de examinar qualquer objeto do real em sua
          totalidade orgânica, sem reducionismos conceituais.
        </p>
      </div>

      <div class="pillar-card">
        <div class="pillar-num">III. Suprema Sabedoria</div>
        <h2 class="pillar-title">Mathesis Megiste</h2>
        <p class="pillar-desc">
          O coroamento metafísico da obra, onde o pitagorismo, a ontologia tradicional e a teoria das
          tensões revelam os números como arquétipos constitutivos da inteligibilidade.
        </p>
      </div>
    </section>

    <!-- Hub de Seções Dedicadas -->
    <section class="section section-bordered">
      <div class="section-header">
        <span class="section-tag">Navegação por Módulos</span>
        <h2 class="section-title">Explore o Acervo por Seção</h2>
        <p class="section-subtitle">
          Cada área do portal conta com página própria, filtros otimizados e navegação instantânea mantendo o áudio em reprodução contínua.
        </p>
      </div>

      <div class="hub-grid">
        <NuxtLink to="/biblioteca/" class="hub-card">
          <div>
            <div class="hub-card-top">
              <span class="hub-icon"><IconBook :size="22" /></span>
              <span class="hub-count">{{ CATALOG_COUNTS.books }} obras</span>
            </div>
            <h3 class="hub-title">Biblioteca Digital</h3>
            <p class="hub-desc">
              Tomos da Enciclopédia de Ciências Filosóficas, tratados de metafísica, lógica, psicologia e traduções comentadas.
            </p>
          </div>
          <span class="hub-cta">
            <span>Acessar Biblioteca</span>
            <IconArrowRight :size="15" />
          </span>
        </NuxtLink>

        <NuxtLink to="/fonoteca/" class="hub-card">
          <div>
            <div class="hub-card-top">
              <span class="hub-icon"><IconAudio :size="22" /></span>
              <span class="hub-count">{{ CATALOG_COUNTS.audios }} aulas</span>
            </div>
            <h3 class="hub-title">Fonoteca Histórica</h3>
            <p class="hub-desc">
              Gravações originais da voz do filósofo (1950–1967), incluindo conferências MFS01–32 e cursos completos de Matese e Dialética.
            </p>
          </div>
          <span class="hub-cta">
            <span>Ouvir Conferências</span>
            <IconArrowRight :size="15" />
          </span>
        </NuxtLink>

        <NuxtLink to="/guia-estudos/" class="hub-card">
          <div>
            <div class="hub-card-top">
              <span class="hub-icon"><IconAcademicCap :size="22" /></span>
              <span class="hub-count">{{ CATALOG_COUNTS.niveis }} níveis</span>
            </div>
            <h3 class="hub-title">Guia de Estudos</h3>
            <p class="hub-desc">
              Trilha pedagógica progressiva desde a propedêutica filosófica até a demonstração ontológica e a alta metafísica.
            </p>
          </div>
          <span class="hub-cta">
            <span>Seguir Roteiro</span>
            <IconArrowRight :size="15" />
          </span>
        </NuxtLink>

        <NuxtLink to="/fortuna-critica/" class="hub-card">
          <div>
            <div class="hub-card-top">
              <span class="hub-icon"><IconDocument :size="22" /></span>
              <span class="hub-count">{{ CATALOG_COUNTS.critica }} registros</span>
            </div>
            <h3 class="hub-title">Fortuna Crítica &amp; Hemeroteca</h3>
            <p class="hub-desc">
              Dissertações, artigos universitários, imprensa histórica de época e o ensaio seminal de Olavo de Carvalho.
            </p>
          </div>
          <span class="hub-cta">
            <span>Consultar Pesquisas</span>
            <IconArrowRight :size="15" />
          </span>
        </NuxtLink>

        <NuxtLink to="/cronologia/" class="hub-card">
          <div>
            <div class="hub-card-top">
              <span class="hub-icon"><IconClock :size="22" /></span>
              <span class="hub-count">1907 – 1968</span>
            </div>
            <h3 class="hub-title">Cronologia Biográfica</h3>
            <p class="hub-desc">
              A trajetória de Tietê a São Paulo, os dois milagres intelectuais, a Editora Logos e o legado filosófico universal.
            </p>
          </div>
          <span class="hub-cta">
            <span>Ver Linha do Tempo</span>
            <IconArrowRight :size="15" />
          </span>
        </NuxtLink>

        <NuxtLink to="/mario-ferreira-dos-santos-e-o-nosso-futuro/" class="hub-card">
          <div>
            <div class="hub-card-top">
              <span class="hub-icon"><IconBookmark :size="22" /></span>
              <span class="hub-count">Ensaio Completo</span>
            </div>
            <h3 class="hub-title">Mário Ferreira e o Nosso Futuro</h3>
            <p class="hub-desc">
              Leia integralmente o célebre ensaio de Olavo de Carvalho (<em>Dicta &amp; Contradicta</em>, 2009) sobre a estatura de MFS.
            </p>
          </div>
          <span class="hub-cta">
            <span>Ler Ensaio</span>
            <IconArrowRight :size="15" />
          </span>
        </NuxtLink>
      </div>
    </section>

    <!-- Obras Fundamentais -->
    <section class="section section-bordered">
      <div class="section-header-row">
        <div>
          <span class="section-tag">Destaques da Biblioteca</span>
          <h2 class="section-title">Obras Fundamentais</h2>
          <p class="section-subtitle">
            Volumes essenciais para iniciar ou aprofundar o estudo sistemático da Filosofia Concreta.
          </p>
        </div>
        <NuxtLink to="/biblioteca/" class="btn btn-outline btn-sm">
          <span>Ver todas as {{ CATALOG_COUNTS.books }} obras</span>
          <IconArrowRight :size="15" />
        </NuxtLink>
      </div>

      <div class="books-grid">
        <BookCard v-for="obra in featuredBooks" :key="obra.id" :obra="obra" />
      </div>
    </section>

    <!-- Conferências Clássicas -->
    <section class="section">
      <div class="section-header-row">
        <div>
          <span class="section-tag">Destaques da Fonoteca</span>
          <h2 class="section-title">Conferências Históricas</h2>
          <p class="section-subtitle">
            Toque em qualquer conferência abaixo para iniciar imediatamente no player contínuo.
          </p>
        </div>
        <NuxtLink to="/fonoteca/" class="btn btn-outline btn-sm">
          <span>Ver todas as {{ CATALOG_COUNTS.audios }} aulas</span>
          <IconArrowRight :size="15" />
        </NuxtLink>
      </div>

      <div class="books-grid">
        <button
          v-for="audio in featuredAudios"
          :key="audio.id"
          type="button"
          class="audio-track-item"
          :data-play-audio-id="audio.id"
          :data-audio-code="audio.displayCode"
          :data-audio-title="audio.displayTitle"
          :data-audio-series="audio.serie"
          :data-audio-url="audio.url_stream"
        >
          <div class="track-info">
            <span class="track-indicator">
              <IconPlay :size="14" />
            </span>
            <div class="track-text">
              <span class="track-name">{{ audio.displayTitle }}</span>
              <span class="track-sub">
                <span class="track-code">{{ audio.displayCode }}</span>
                <span aria-hidden="true">/</span>
                <span>{{ audio.serie }}</span>
              </span>
            </div>
          </div>
          <span class="track-dur">{{ audio.duracao_formatada }}</span>
        </button>
      </div>
    </section>
  </div>
</template>
