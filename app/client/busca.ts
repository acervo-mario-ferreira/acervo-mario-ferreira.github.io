/**
 * Controlador da busca global (/busca/).
 */

import { normalizeText } from '../utils/text';
import { readParam, writeParams } from './urlState';

export function bindBuscaPage(): void {
  const moduleEl = document.querySelector<HTMLElement>('[data-page-module="busca"]');
  if (!moduleEl || moduleEl.dataset.bound === '1') return;
  moduleEl.dataset.bound = '1';

  const input = moduleEl.querySelector<HTMLInputElement>('#searchGlobalInput');
  const statsEl = moduleEl.querySelector<HTMLElement>('#buscaStats');
  const emptyState = moduleEl.querySelector<HTMLElement>('#buscaEmptyState');
  const hits = Array.from(moduleEl.querySelectorAll<HTMLAnchorElement>('.search-hit'));

  const applySearch = (raw: string): void => {
    const query = normalizeText(raw);
    let visible = 0;

    hits.forEach((hit) => {
      const show = query.length > 0 && (hit.dataset.search || '').includes(query);
      hit.classList.toggle('is-hidden', !show);
      if (show) visible += 1;
    });

    emptyState?.classList.toggle('is-hidden', query.length === 0 || visible > 0);
    if (statsEl) {
      statsEl.textContent =
        query.length === 0
          ? `Digite um termo para pesquisar ${hits.length} registros.`
          : `${visible} ${visible === 1 ? 'resultado encontrado' : 'resultados encontrados'}.`;
    }
    writeParams({ q: raw.trim() || null });
  };

  const initial = readParam('q') || readParam('busca');
  if (input && initial) input.value = initial;
  applySearch(initial);

  input?.addEventListener('input', (event) => {
    applySearch((event.target as HTMLInputElement).value);
  });
}
