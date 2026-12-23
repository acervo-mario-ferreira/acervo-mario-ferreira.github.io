/**
 * Controlador de filtros da página Fortuna Crítica & Hemeroteca (/fortuna-critica/).
 */

export function bindCriticaPage(): void {
  const moduleEl = document.querySelector<HTMLElement>('[data-page-module="critica"]');
  if (!moduleEl || moduleEl.dataset.bound === '1') return;
  moduleEl.dataset.bound = '1';

  const chips = Array.from(moduleEl.querySelectorAll<HTMLButtonElement>('#criticaFilters .chip'));
  const cards = Array.from(moduleEl.querySelectorAll<HTMLElement>('#articlesGrid [data-critica-kind]'));

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const filter = chip.dataset.filter || 'todos';
      chips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle('active', active);
        c.setAttribute('aria-pressed', String(active));
      });

      cards.forEach((card) => {
        const show = filter === 'todos' || card.dataset.criticaKind === filter;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });
}
