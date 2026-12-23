/**
 * Utilitários puros compartilhados entre SSG (Nuxt) e runtime cliente (TypeScript estrito).
 */

export const BOOK_CATEGORY_LABELS: Record<string, string> = {
  todas: 'Todos os Volumes',
  'filosofia-concreta': 'Filosofia Concreta',
  'mathesis-megiste': 'Mathesis & Pitagorismo',
  'logica-dialetica': 'Lógica & Dialética',
  'teoria-mente': 'Psicologia & Conhecimento',
  'cultura-sociedade': 'Cultura, Sociedade & Política',
  'traducoes-comentadas': 'Traduções Comentadas',
  'teologia-religiao': 'Teologia Racional',
  'ensaios-gerais': 'Ensaios & Obras Gerais',
};

export const AUDIO_CATEGORY_LABELS: Record<string, string> = {
  todas: 'Todas as Aulas',
  conferencias: 'Conferências MFS01–32',
  matese: 'Curso de Matese',
  dialetica: 'Dialética Concreta',
  psicologia: 'Psicologia',
  economia: 'Economia Moderna',
  geral: 'Aulas Avulsas',
};

const HASH_TITLE_RE = /^[a-f0-9]{24,}$/i;

export function normalizeText(value: string | null | undefined): string {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function escapeHtml(value: string | number | null | undefined): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatTime(totalSeconds: number): string {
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

export function getBookCategoryLabel(slug: string): string {
  return BOOK_CATEGORY_LABELS[slug] ?? slug.replace(/-/g, ' ');
}

export function getAudioCategoryLabel(slug: string): string {
  return AUDIO_CATEGORY_LABELS[slug] ?? slug.replace(/-/g, ' ');
}

export function isHashTitle(title: string): boolean {
  return HASH_TITLE_RE.test(String(title ?? '').trim());
}
