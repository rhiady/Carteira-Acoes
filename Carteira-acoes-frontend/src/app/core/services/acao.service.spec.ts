import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AcaoService } from './acao.service';

describe('AcaoService', () => {
  let service: AcaoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(AcaoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lists actions with normalized tickers and supplied pagination', () => {
    service.list({ page: 2, size: 5, sort: ['ticker,asc', 'id,desc'] }).subscribe((page) => {
      expect(page.content[0].ticker).toBe('PETR4');
    });

    const request = http.expectOne((item) => item.url === '/api/acoes' && item.params.get('page') === '2' && (item.params.getAll('sort') ?? []).join('|') === 'ticker,asc|id,desc');
    expect(request.request.method).toBe('GET');
    request.flush({ content: [{ ticker: 'petr4' }], totalElements: 1, totalPages: 1, size: 5, number: 2, first: false, last: true, numberOfElements: 1, empty: false });
  });

  it('sends quote history defaults and optional date filters', () => {
    service.history(7, { inicio: '2026-01-01T00:00:00Z', fim: '2026-01-31T23:59:59Z' }).subscribe();

    const request = http.expectOne((item) => item.url === '/api/acoes/7/historico');
    expect(request.request.params.getAll('sort')).toEqual(['dataHora,asc']);
    expect(request.request.params.get('page')).toBe('0');
    expect(request.request.params.get('size')).toBe('100');
    expect(request.request.params.get('inicio')).toBe('2026-01-01T00:00:00Z');
    expect(request.request.params.get('fim')).toBe('2026-01-31T23:59:59Z');
    request.flush({ content: [], totalElements: 0, totalPages: 0, size: 100, number: 0, first: true, last: true, numberOfElements: 0, empty: true });
  });

  it('uses bodyless requests for individual and global quote refresh', () => {
    service.updateQuote(7).subscribe((action) => expect(action.ticker).toBe('PETR4'));
    const individual = http.expectOne('/api/acoes/7/cotacao');
    expect(individual.request.method).toBe('POST');
    expect(individual.request.body).toEqual({});
    individual.flush({ ticker: 'petr4' });

    service.updateAllQuotes().subscribe();
    const global = http.expectOne('/api/acoes/atualizar-cotacoes');
    expect(global.request.method).toBe('POST');
    expect(global.request.body).toBeNull();
    global.flush({ total: 1, atualizadas: 1, falhas: 0, dataHora: '2026-01-02T10:00:00Z' });
  });

  it('supports create, lookup and delete operations', () => {
    service.create({ ticker: 'PETR4', mercado: 'BRASIL' }).subscribe((action) => expect(action.ticker).toBe('PETR4'));
    const create = http.expectOne('/api/acoes');
    expect(create.request.body).toEqual({ ticker: 'PETR4', mercado: 'BRASIL' });
    create.flush({ ticker: 'petr4' });

    service.get(7).subscribe();
    const get = http.expectOne('/api/acoes/7');
    get.flush({ ticker: 'petr4' });

    service.getByTicker('BRK/B').subscribe();
    const lookup = http.expectOne('/api/acoes/ticker/BRK%2FB');
    lookup.flush({ ticker: 'brk/b' });

    service.delete(7).subscribe();
    const remove = http.expectOne('/api/acoes/7');
    expect(remove.request.method).toBe('DELETE');
    remove.flush(null);
  });
});
