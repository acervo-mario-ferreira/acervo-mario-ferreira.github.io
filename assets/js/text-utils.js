/**
 * Utilitários puros de texto, normalização de busca, sanitização HTML e rótulos do catálogo.
 */

const BOOK_CATEGORY_LABELS = {
  todas: 'Todos os Volumes',
  'filosofia-concreta': 'Filosofia Concreta',
  'mathesis-megiste': 'Mathesis & Pitagorismo',
  'logica-dialetica': 'Lógica & Dialética',
  'teoria-mente': 'Psicologia & Conhecimento',
  'cultura-sociedade': 'Cultura & Sociedade',
  'traducoes-comentadas': 'Traduções Comentadas',
  'teologia-religiao': 'Teologia Racional',
  'ensaios-gerais': 'Ensaios Gerais',
};

const AUDIO_CATEGORY_LABELS = {
  todas: 'Todas as Aulas',
  conferencias: 'Conferências MFS',
  matese: 'Curso de Matese',
  dialetica: 'Dialética Concreta',
  psicologia: 'Psicologia',
  economia: 'Economia Moderna',
  geral: 'Aulas Avulsas',
};

const HASH_TITLE_RE = /^[a-f0-9]{24,}$/i;

/**
 * Remove acentos (diacríticos) e normaliza para caixa baixa, permitindo busca tolerante em português.
 * @param {string} value
 * @returns {string}
 */
export function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Escapa caracteres HTML sensíveis para interpolação segura em templates.
 * @param {string} value
 * @returns {string}
 */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Formata segundos em MM:SS ou H:MM:SS para aulas longas.
 * @param {number} totalSeconds
 * @returns {string}
 */
export function formatTime(totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return '00:00';
  }
  const rounded = Math.floor(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const mins = Math.floor((rounded % 3600) / 60);
  const secs = rounded % 60;

  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Retorna rótulo legível em português para categorias de obras.
 * @param {string} slug
 * @returns {string}
 */
export function getBookCategoryLabel(slug) {
  return BOOK_CATEGORY_LABELS[slug] || slug.replace(/-/g, ' ');
}

/**
 * Retorna rótulo legível em português para categorias de áudios.
 * @param {string} slug
 * @returns {string}
 */
export function getAudioCategoryLabel(slug) {
  return AUDIO_CATEGORY_LABELS[slug] || slug.replace(/-/g, ' ');
}

/**
 * Verifica se o título bruto é um hash hexadecimal sem catalogação humana.
 * @param {string} title
 * @returns {boolean}
 */
export function isHashTitle(title) {
  return HASH_TITLE_RE.test(String(title ?? '').trim());
}
