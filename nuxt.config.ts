import { defineNuxtConfig } from 'nuxt/config';

const rawBase = process.env.NUXT_APP_BASE_URL || '/';
const baseURL = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
const siteUrl = (
  process.env.NUXT_PUBLIC_SITE_URL || 'https://acervo-mario-ferreira.github.io'
).replace(/\/+$/, '');

const antiFoucScript = `(function(){try{var s=localStorage.getItem('mfs_theme');if(s==='light'||s==='dark'){document.documentElement.setAttribute('data-theme',s);var m=document.querySelector('meta[name="color-scheme"]');if(m)m.setAttribute('content',s);}}catch(e){}})();`;

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',

  ssr: true,

  // Vue 3.5 ainda trata <search> como componente; sem isto o SSR descarta o campo.
  vue: {
    compilerOptions: {
      isCustomElement: (tag) => tag === 'search',
    },
  },

  devtools: {
    enabled: false,
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },

  experimental: {
    defaults: {
      nuxtLink: {
        trailingSlash: 'append',
      },
    },
  },

  features: {
    inlineStyles: false,
  },

  runtimeConfig: {
    public: {
      siteUrl,
      baseURL,
    },
  },

  app: {
    baseURL,
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      htmlAttrs: {
        lang: 'pt-BR',
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'color-scheme', content: 'light dark' },
        { name: 'acervo-base-url', content: baseURL },
        { name: 'author', content: 'Acervo Mário Ferreira dos Santos' },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'Acervo Mário Ferreira dos Santos' },
        { property: 'og:image', content: `${siteUrl}/imagens/mario-ferreira.jpg` },
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700;800&family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=Inter:wght@400;500;600;700&display=swap',
        },
        { rel: 'shortcut icon', href: `${baseURL}imagens/mario-ferreira.jpg`, type: 'image/jpeg' },
      ],
      script: [
        {
          innerHTML: antiFoucScript,
          tagPosition: 'head',
        },
        {
          src: `${baseURL}js/acervo.js`,
          defer: true,
        },
      ],
    },
  },

  css: ['~/assets/css/main.css'],

  modules: ['nuxt-lite', '@nuxt/eslint'],

  nitro: {
    output: {
      publicDir: 'dist',
    },
    prerender: {
      crawlLinks: true,
      routes: [
        '/',
        '/biblioteca/',
        '/fonoteca/',
        '/fortuna-critica/',
        '/guia-estudos/',
        '/cronologia/',
        '/mario-ferreira-dos-santos-e-o-nosso-futuro/',
        '/busca/',
        '/404/',
        '/404.html',
      ],
    },
  },

  nuxtLite: {
    optimizeCss: true,
    cleanHtml: true,
    pruneOutput: true,
    optimizeSeo: {
      optimizeSeo: 'analyze',
      failOnError: false,
      writeReport: false,
    },
    safelist: [
      'dark',
      'light',
      'active',
      'open',
      'playing',
      'is-hidden',
      'is-tomo',
      'is-press',
      'is-loading',
      'is-error',
      'format-alt',
      'has-mini-player',
      'fullscreen-active',
      'pdf-rotate-90',
      'pdf-rotate-180',
      'pdf-rotate-270',
      'nav-current',
      'chip-count',
      'empty-state',
      'btn-reset-filters',
      'search-hit',
      'btn-header-search',
      'page-enter-active',
      'page-leave-active',
      'page-enter-from',
      'page-leave-to',
      'page-enter-to',
      'page-leave-from',
    ],
  },
});
