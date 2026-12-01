import { describe, expect, it } from 'vitest';
import { normalizeTicker, normalizeTickerPage } from './ticker.mapper';

describe('ticker mapper', () => {
  it('normalizes a ticker without mutating the source object', () => {
    const item = { ticker: 'petr4', value: 1 };

    expect(normalizeTicker(item)).toEqual({ ticker: 'PETR4', value: 1 });
    expect(item.ticker).toBe('petr4');
  });

  it('normalizes every item while preserving page metadata', () => {
    const page = {
      content: [{ ticker: 'vale3' }, { ticker: 'aapl' }],
      totalElements: 2,
      totalPages: 1,
      size: 20,
      number: 0,
      first: true,
      last: true,
      numberOfElements: 2,
      empty: false,
    };

    expect(normalizeTickerPage(page)).toEqual({ ...page, content: [{ ticker: 'VALE3' }, { ticker: 'AAPL' }] });
  });
});
