<template>
  <footer class="site-footer" role="contentinfo">
    <div class="footer-container">
      <div>
        <h2 class="footer-brand-title">Acervo Mário Ferreira dos Santos</h2>
        <p class="footer-brand-desc">
          Iniciativa cultural sem fins lucrativos dedicada à salvaguarda, difusão e pesquisa acadêmica
          da vida e obra do grande pensador brasileiro. Todos os textos e áudios mantidos para livre estudo.
        </p>
      </div>

      <div>
        <h3 class="footer-heading">Seções do Acervo</h3>
        <ul class="footer-links">
          <li><NuxtLink to="/">Página Inicial</NuxtLink></li>
          <li><NuxtLink to="/biblioteca/">Biblioteca de Livros</NuxtLink></li>
          <li><NuxtLink to="/fonoteca/">Fonoteca de Aulas</NuxtLink></li>
          <li><NuxtLink to="/fortuna-critica/">Fortuna Crítica &amp; Teses</NuxtLink></li>
          <li><NuxtLink to="/guia-estudos/">Roteiro de Estudos</NuxtLink></li>
          <li><NuxtLink to="/cronologia/">Linha do Tempo Biográfica</NuxtLink></li>
        </ul>
      </div>

      <div>
        <h3 class="footer-heading">Contato &amp; Acervo</h3>
        <ul class="footer-links">
          <li><strong>Mantido por:</strong> <a href="https://heleno.dev" target="_blank" rel="noopener noreferrer">heleno.dev</a></li>
          <li><strong>E-mail:</strong> <a href="mailto:contato@heleno.dev">contato@heleno.dev</a></li>
          <li><strong>Código-fonte:</strong> <a href="https://github.com/acervo-mario-ferreira/acervo-mario-ferreira.github.io" target="_blank" rel="noopener noreferrer">GitHub Repository</a></li>
          <li><strong>Downloader CLI:</strong> <code>uv run python scripts/download_acervo.py</code></li>
        </ul>
      </div>
    </div>

    <div class="footer-bottom">
      <span>&copy; Acervo Mário Ferreira dos Santos. Mantido por heleno.dev. Preservação cultural para o Brasil e o mundo.</span>
      <span>Compilado com Nuxt + nuxt-lite, rigor estático e respeito à tradição clássica.</span>
    </div>
  </footer>
</template>
