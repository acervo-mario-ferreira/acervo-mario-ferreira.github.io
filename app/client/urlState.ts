/**
 * Sincroniza filtros de catálogo com a query string sem recarregar a página.
 */

export function readParam(name: string): string {
  return new URLSearchParams(window.location.search).get(name)?.trim() ?? '';
}

export function writeParams(values: Record<string, string | null>): void {
  const url = new URL(window.location.href);
  for (const [key, value] of Object.entries(values)) {
    if (!value) {
      url.searchParams.delete(key);
    } else {
      url.searchParams.set(key, value);
    }
  }
  const next = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next !== current) {
    window.history.replaceState(window.history.state, '', next);
  }
}
