import { describe, expect, it } from 'vitest';
import {
  escapeHtml,
  formatTime,
  getAudioCategoryLabel,
  getBookCategoryLabel,
  isHashTitle,
  normalizeText,
} from '../app/utils/text';

describe('app/utils/text', () => {
  it('normaliza acentos e maiúsculas corretamente', () => {
    expect(normalizeText('Lógica e Dialética')).toBe('logica e dialetica');
    expect(normalizeText('  Metafísica & Pitágoras  ')).toBe('metafisica & pitagoras');
    expect(normalizeText(null)).toBe('');
  });

  it('escapa caracteres HTML potencialmente perigosos', () => {
    expect(escapeHtml('<script>"x" & \'y\'</script>')).toBe(
      '&lt;script&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/script&gt;'
    );
  });

  it('formata tempos curtos e longos (> 1h)', () => {
    expect(formatTime(0)).toBe('00:00');
    expect(formatTime(65)).toBe('01:05');
    expect(formatTime(3661)).toBe('1:01:01');
    expect(formatTime(Number.NaN)).toBe('00:00');
  });

  it('detecta títulos brutos em hash hexadecimal', () => {
    expect(isHashTitle('11795239530f2c68a261ffabcd312cacb945fb1c08')).toBe(true);
    expect(isHashTitle('Filosofia Concreta')).toBe(false);
    expect(isHashTitle('MFS04')).toBe(false);
  });

  it('retorna rótulos amigáveis em português para categorias', () => {
    expect(getBookCategoryLabel('ensaios-gerais')).toBe('Ensaios & Obras Gerais');
    expect(getAudioCategoryLabel('geral')).toBe('Aulas Avulsas');
  });
});
