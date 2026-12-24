import { describe, expect, it } from 'vitest';
import { buildPdfViewerUrl, nextPdfRotation } from '../app/client/reader';

describe('app/client/reader', () => {
  const samplePdf =
    'https://storage.googleapis.com/marioferreiradossantos/Textos/36.%20%5BMFS%5D%20Filosofia%20e%20Cosmovis%C3%A3o.pdf';

  it('abre o PDF no visualizador nativo, sem miniaturas e ajustado à largura', () => {
    expect(buildPdfViewerUrl(samplePdf)).toBe(
      `${samplePdf}#toolbar=0&navpanes=0&scrollbar=1&view=FitH`,
    );
  });

  it('substitui um fragmento anterior em vez de empilhar parâmetros', () => {
    expect(buildPdfViewerUrl(`${samplePdf}#view=FitH`)).toBe(
      `${samplePdf}#toolbar=0&navpanes=0&scrollbar=1&view=FitH`,
    );
  });

  it('gira a página de 90 em 90 graus e volta ao início', () => {
    expect(nextPdfRotation(0)).toBe(90);
    expect(nextPdfRotation(90)).toBe(180);
    expect(nextPdfRotation(180)).toBe(270);
    expect(nextPdfRotation(270)).toBe(0);
  });
});
