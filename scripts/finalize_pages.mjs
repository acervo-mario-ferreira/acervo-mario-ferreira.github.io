#!/usr/bin/env node
/**
 * Pós-processamento do diretório estático `dist/` gerado pelo Nuxt + nuxt-lite:
 * 1. Garante `.nojekyll` para o GitHub Pages servir `_payload.json`.
 * 2. Ajusta `src="/lite.js"` para `NUXT_APP_BASE_URL` quando publicado em subcaminho.
 * 3. Preserva o stylesheet do Google Fonts (removido pela purga de <link rel="stylesheet"> do nuxt-lite).
 * 4. Decodifica entidades HTML (&amp;, &rarr;, &larr;, &nbsp;) em nós de texto de `_payload.json`
 *    para que `document.createTextNode` do runtime SPA exiba o texto exato.
 */

import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const rawBase = process.env.NUXT_APP_BASE_URL || '/';
const baseURL = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
const GOOGLE_FONTS_LINK =
  '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700;800&family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=Inter:wght@400;500;600;700&display=swap">';

function walkFiles(dir, ext, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      walkFiles(full, ext, results);
    } else if (entry.endsWith(ext)) {
      results.push(full);
    }
  }
  return results;
}

function decodeHtmlEntities(str) {
  return str
    .replaceAll('&amp;', '&')
    .replaceAll('&rarr;', '→')
    .replaceAll('&larr;', '←')
    .replaceAll('&nbsp;', '\u00a0')
    .replaceAll('&copy;', '©')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'");
}

function decodePayloadNodes(nodes) {
  if (!Array.isArray(nodes)) return;
  for (const node of nodes) {
    if (!node || typeof node !== 'object') continue;
    if (node.t === 't' && typeof node.v === 'string') {
      node.v = decodeHtmlEntities(node.v);
    }
    if (Array.isArray(node.c)) {
      decodePayloadNodes(node.c);
    }
  }
}

if (!fs.existsSync(distDir)) {
  console.error('[finalize_pages] Diretório dist/ não encontrado.');
  process.exit(1);
}

fs.writeFileSync(path.join(distDir, '.nojekyll'), '\n', 'utf-8');

const htmlFiles = walkFiles(distDir, '.html');
let patchedHtml = 0;

for (const file of htmlFiles) {
  let html = fs.readFileSync(file, 'utf-8');
  const before = html;

  if (baseURL !== '/') {
    html = html.replaceAll('src="/lite.js"', `src="${baseURL}lite.js"`);
  }

  if (!html.includes('fonts.googleapis.com/css2?family=Cinzel') && html.includes('</head>')) {
    html = html.replace('</head>', `${GOOGLE_FONTS_LINK}</head>`);
  }

  if (html !== before) {
    fs.writeFileSync(file, html, 'utf-8');
    patchedHtml += 1;
  }
}

const payloadFiles = walkFiles(distDir, '_payload.json');
for (const file of payloadFiles) {
  const payload = JSON.parse(fs.readFileSync(file, 'utf-8'));
  decodePayloadNodes(payload.dom);
  if (payload.meta?.title) payload.meta.title = decodeHtmlEntities(payload.meta.title);
  if (payload.meta?.description) {
    payload.meta.description = decodeHtmlEntities(payload.meta.description);
  }
  fs.writeFileSync(file, JSON.stringify(payload), 'utf-8');
}

process.stdout.write(
  `[finalize_pages] Finalizado: ${patchedHtml} HTML(s) ajustados, ${payloadFiles.length} payload(s) decodificados (baseURL="${baseURL}").\n`
);
