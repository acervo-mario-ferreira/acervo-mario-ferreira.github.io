import { describe, expect, it } from 'vitest';
import { buildPdfViewerUrl } from '../app/client/reader';

describe('app/client/reader', () => {
  const samplePdf =
    'https://storage.googleapis.com/marioferreiradossantos/Textos/36.%20%5BMFS%5D%20Filosofia%20e%20Cosmovis%C3%A3o.pdf';

  it('gera URL do Google Docs Viewer no modo compatível com mobile', () => {
    const url = buildPdfViewerUrl(samplePdf, 'google');
    expect(url).toBe(`https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(samplePdf)}`);
  });

  it('gera URL nativa com ajuste de largura no modo desktop', () => {
    expect(buildPdfViewerUrl(samplePdf, 'native')).toBe(`${samplePdf}#view=FitH`);
  });
});
