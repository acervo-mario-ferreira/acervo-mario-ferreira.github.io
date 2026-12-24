/**
 * Controlador de filtros da página Fortuna Crítica & Hemeroteca (/fortuna-critica/).
 */

import { readParam, writeParams } from './urlState';

export function bindCriticaPage(): void {
  const moduleEl = document.querySelector<HTMLElement>('[data-page-module="critica"]');
  if (!moduleEl || moduleEl.dataset.bound === '1') return;
  moduleEl.dataset.bound = '1';

  const chips = Array.from(moduleEl.querySelectorAll<HTMLButtonElement>('#criticaFilters .chip'));
  const cards = Array.from(moduleEl.querySelectorAll<HTMLElement>('#articlesGrid [data-critica-kind]'));

  const applyFilter = (filter: string): void => {
    chips.forEach((chip) => {
      const active = (chip.dataset.filter || 'todos') === filter;
      chip.classList.toggle('active', active);
      chip.setAttribute('aria-pressed', String(active));
    });

    cards.forEach((card) => {
      const show = filter === 'todos' || card.dataset.criticaKind === filter;
      card.classList.toggle('is-hidden', !show);
    });

    writeParams({ filtro: filter === 'todos' ? null : filter });
  };

  const initial = readParam('filtro');
  applyFilter(initial === 'academicos' || initial === 'imprensa' ? initial : 'todos');

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      applyFilter(chip.dataset.filter || 'todos');
    });
  });
}
