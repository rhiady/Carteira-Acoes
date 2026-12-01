import { describe, expect, it } from 'vitest';
import { quoteHistoryPoints, quoteHistorySeries } from './quote-history.mapper';

describe('quote history mapper', () => {
  it('maps valid dates and ignores malformed points', () => {
    const points = quoteHistoryPoints([
      { id: 1, acaoId: 7, cotacao: 10.5, dataHora: '2026-01-02T10:00:00Z' },
      { id: 2, acaoId: 7, cotacao: 11, dataHora: 'not-a-date' },
    ]);

    expect(points).toEqual([{ x: Date.parse('2026-01-02T10:00:00Z'), y: 10.5 }]);
  });

  it('uses the currency-specific chart label', () => {
    const history = [{ id: 1, acaoId: 7, cotacao: 10.5, dataHora: '2026-01-02T10:00:00Z' }];

    expect(quoteHistorySeries(history, 'BRL').name).toBe('Cotação (R$)');
    expect(quoteHistorySeries(history, 'USD').name).toBe('Quote (US$)');
  });
});
