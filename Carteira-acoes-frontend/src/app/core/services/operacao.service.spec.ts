import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { OperacaoService } from './operacao.service';

const operation = (id: number, ticker: string) => ({ id, carteiraId: 3, acaoId: id, ticker, nomeEmpresa: 'Empresa', mercado: 'BRASIL' as const, moeda: 'BRL' as const, tipo: 'COMPRA' as const, quantidade: 1, precoUnitario: 10, valorBruto: 10, corretagem: 0, impostos: 0, valorAdicional: 0, valorLiquido: 10, dataHora: '2026-01-02T10:00:00Z', createdAt: '2026-01-02T10:00:00Z' });
const page = (content: ReturnType<typeof operation>[], totalPages: number, number: number) => ({ content, totalElements: content.length, totalPages, size: 100, number, first: number === 0, last: number === totalPages - 1, numberOfElements: content.length, empty: content.length === 0 });

describe('OperacaoService', () => {
  let service: OperacaoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(OperacaoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('normalizes operation tickers and sends purchase payloads', () => {
    service.buy({ carteiraId: 3, acaoId: 7, quantidade: 2 }).subscribe((item) => expect(item.ticker).toBe('PETR4'));
    const request = http.expectOne('/api/operacoes/compras');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ carteiraId: 3, acaoId: 7, quantidade: 2 });
    request.flush(operation(7, 'petr4'));
  });

  it('loads all operation pages with ascending history order', () => {
    service.allHistory(3).subscribe((items) => expect(items.map((item) => item.ticker)).toEqual(['PETR4', 'VALE3']));
    const first = http.expectOne((item) => item.url === '/api/operacoes/carteiras/3' && item.params.get('page') === '0' && item.params.get('sort') === 'dataHora,asc');
    first.flush(page([operation(1, 'petr4')], 2, 0));
    const second = http.expectOne((item) => item.url === '/api/operacoes/carteiras/3' && item.params.get('page') === '1' && item.params.get('sort') === 'dataHora,asc');
    second.flush(page([operation(2, 'vale3')], 2, 1));
  });

  it('does not request another page when history fits in one page', () => {
    service.allHistory(3).subscribe((items) => expect(items).toHaveLength(1));
    const request = http.expectOne((item) => item.url === '/api/operacoes/carteiras/3' && item.params.get('page') === '0' && item.params.get('sort') === 'dataHora,asc');
    request.flush(page([operation(1, 'petr4')], 1, 0));
  });

  it('sends sale and detail requests with normalized responses', () => {
    service.sell({ carteiraId: 3, acaoId: 7, quantidade: 1 }).subscribe((item) => expect(item.ticker).toBe('PETR4'));
    const sale = http.expectOne('/api/operacoes/vendas');
    expect(sale.request.body).toEqual({ carteiraId: 3, acaoId: 7, quantidade: 1 });
    sale.flush(operation(7, 'petr4'));

    service.get(7).subscribe();
    const detail = http.expectOne('/api/operacoes/7');
    expect(detail.request.method).toBe('GET');
    detail.flush(operation(7, 'petr4'));
  });

  it('loads a paginated history with descending defaults', () => {
    service.history(3).subscribe((result) => expect(result.content[0].ticker).toBe('PETR4'));
    const request = http.expectOne((item) => item.url === '/api/operacoes/carteiras/3' && item.params.get('sort') === 'dataHora,desc');
    request.flush(page([operation(1, 'petr4')], 1, 0));
  });
});
