/**
 * Serviço de Carregamento e Gestão de Dados do Acervo.
 * Encapsula a recuperação assíncrona dos catálogos estruturados.
 */

export const DataService = {
  _cache: {},

  async fetchJson(endpoint) {
    if (this._cache[endpoint]) {
      return this._cache[endpoint];
    }
    try {
      const response = await fetch(endpoint);
      if (!response.ok) {
        throw new Error(`Erro HTTP ${response.status} ao carregar ${endpoint}`);
      }
      const data = await response.json();
      this._cache[endpoint] = data;
      return data;
    } catch (err) {
      console.error(`Falha no carregamento dos dados de ${endpoint}:`, err);
      return [];
    }
  },

  getObras() {
    return this.fetchJson('data/obras.json');
  },

  getAudios() {
    return this.fetchJson('data/audios.json');
  },

  getArtigos() {
    return this.fetchJson('data/artigos_teses.json');
  },

  getJornais() {
    return this.fetchJson('data/jornais.json');
  },

  getGuiaEstudos() {
    return this.fetchJson('data/guia_estudos.json');
  },

  getCronologia() {
    return this.fetchJson('data/cronologia.json');
  }
};
