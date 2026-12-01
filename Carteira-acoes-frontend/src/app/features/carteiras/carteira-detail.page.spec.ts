import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import axe from 'axe-core';
import { Subject, of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AcaoService } from '../../core/services/acao.service';
import { AuthService } from '../../core/services/auth.service';
import { CarteiraService } from '../../core/services/carteira.service';
import { FeedbackService } from '../../core/services/feedback.service';
import { Page, PosicaoAcao } from '../../core/models/domain.models';
import { CarteiraDetailPage } from './carteira-detail.page';

describe('CarteiraDetailPage', () => {
  const refresh = new Subject<{ total: number; atualizadas: number; falhas: number; dataHora: string }>();
  const carteiraService = {
    get: vi.fn(() => of({ id: 7 })),
    summary: vi.fn(() => of({ carteiraId: 7, nome: 'Longo prazo', quantidadeAtivos: 2, resumosPorMoeda: [{ moeda: 'BRL', valorAtual: 10, lucroPrejuizo: 2 }, { moeda: 'USD', valorAtual: 10, lucroPrejuizo: -1 }] })),
    positions: vi.fn(() => of({ content: [], totalElements: 0, totalPages: 0, size: 10, number: 0, first: true, last: true, numberOfElements: 0, empty: true } as Page<PosicaoAcao>)),
    allPositions: vi.fn(() => of([
      { carteiraId: 7, acaoId: 1, ticker: 'PETR4', nomeEmpresa: 'Petrobras', mercado: 'BRASIL', moeda: 'BRL', quantidade: 1, cotacaoAtual: 10, dataHoraCotacao: '2026-09-03T00:00:00Z', valorAtual: 10, precoMedio: 8, valorInvestidoAtual: 8, precoMedioVenda: null, lucroPrejuizoRealizado: null, lucroPrejuizoNaoRealizado: 2, lucroPrejuizo: 2 },
      { carteiraId: 7, acaoId: 2, ticker: 'AAPL', nomeEmpresa: 'Apple', mercado: 'EUA', moeda: 'USD', quantidade: 1, cotacaoAtual: 10, dataHoraCotacao: '2026-09-03T00:00:00Z', valorAtual: 10, precoMedio: 12, valorInvestidoAtual: 12, precoMedioVenda: null, lucroPrejuizoRealizado: null, lucroPrejuizoNaoRealizado: -1, lucroPrejuizo: -1 },
    ] as PosicaoAcao[])),
  };
  const acaoService = { updateAllQuotes: vi.fn(() => refresh) };
  const auth = { hasAuthority: vi.fn(() => true) };

  beforeEach(() => {
    carteiraService.get.mockClear(); carteiraService.summary.mockClear(); carteiraService.positions.mockClear(); carteiraService.allPositions.mockClear();
    acaoService.updateAllQuotes.mockClear();
    auth.hasAuthority.mockReset(); auth.hasAuthority.mockReturnValue(true);
    TestBed.configureTestingModule({ providers: [
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: new Map([['id', '7']]) } } },
      { provide: CarteiraService, useValue: carteiraService },
      { provide: AcaoService, useValue: acaoService },
      { provide: AuthService, useValue: auth },
      { provide: FeedbackService, useValue: { success: vi.fn(), error: vi.fn() } },
    ] });
  });

  it('reloads the portfolio summary and positions after a quote refresh', () => {
    const fixture: ComponentFixture<CarteiraDetailPage> = TestBed.createComponent(CarteiraDetailPage);
    fixture.detectChanges();
    const page = fixture.componentInstance as unknown as { refreshQuotes(): void };

    page.refreshQuotes();
    expect(acaoService.updateAllQuotes).toHaveBeenCalledOnce();
    refresh.next({ total: 2, atualizadas: 2, falhas: 0, dataHora: '2026-09-03T00:00:00Z' });
    refresh.complete();

    expect(carteiraService.get).toHaveBeenCalledTimes(2);
    expect(carteiraService.summary).toHaveBeenCalledTimes(2);
    expect(carteiraService.positions).toHaveBeenCalledTimes(2);
    expect(carteiraService.allPositions).toHaveBeenCalledTimes(2);
  });

  it('renders an independent accessible chart pair for each currency', () => {
    const fixture = TestBed.createComponent(CarteiraDetailPage);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.analytics-currency-group')).toHaveLength(2);
    expect(fixture.nativeElement.querySelectorAll('.chart-grid app-chart-panel')).toHaveLength(10);
    expect(fixture.nativeElement.textContent).toContain('- US$');
    const page = fixture.componentInstance as unknown as { resultPlotOptions: { bar: { colors: { ranges: unknown[] } } } };
    expect(page.resultPlotOptions.bar.colors.ranges).toHaveLength(3);
  });

  it('hides quote refresh from a common user', () => {
    auth.hasAuthority.mockReturnValue(false);
    const fixture = TestBed.createComponent(CarteiraDetailPage);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).not.toContain('Atualizar cotações');
    expect(fixture.nativeElement.querySelector('button[mat-stroked-button]')).toBeNull();
  });

  it('keeps quote refresh available to an administrator', () => {
    const fixture = TestBed.createComponent(CarteiraDetailPage);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Atualizar cotações');
  });

  it('formats chart axes, labels and negative tooltips as financial values', () => {
    const fixture = TestBed.createComponent(CarteiraDetailPage);
    fixture.detectChanges();
    const page = fixture.componentInstance as unknown as {
      chartDataLabels(currency: 'BRL', signed?: boolean): { formatter(value: number): string };
      chartYAxis(currency: 'BRL', signed?: boolean): { labels: { formatter(value: number): string } };
      financialTooltip(currency: 'BRL', signed?: boolean): { y: { formatter(value: number): string } };
    };

    expect(page.chartDataLabels('BRL').formatter(59.05846154)).toContain('59,06');
    expect(page.chartYAxis('BRL').labels.formatter(60)).toContain('60,00');
    expect(page.financialTooltip('BRL', true).y.formatter(-7.52)).toContain('- R$');
  });

  it('scopes analytics to the selected market without combining currencies', () => {
    const fixture = TestBed.createComponent(CarteiraDetailPage);
    fixture.detectChanges();
    const page = fixture.componentInstance as unknown as { market: { set(value: 'EUA'): void } };
    page.market.set('EUA');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Exibindo dados de EUA sem conversão.');
    expect(fixture.nativeElement.textContent).toContain('AAPL');
    expect(fixture.nativeElement.textContent).not.toContain('PETR4:');
  });

  it('renders authoritative investment totals with distinct labels', () => {
    carteiraService.positions.mockReturnValueOnce(of({ content: [{ carteiraId: 7, acaoId: 1, ticker: 'PETR4', nomeEmpresa: 'Petrobras', mercado: 'BRASIL', moeda: 'BRL', quantidade: 15, cotacaoAtual: 45, dataHoraCotacao: '2026-09-03T00:00:00Z', valorAtual: 675, precoMedio: 35, valorInvestidoAtual: 525, valorTotalComprado: 700, valorTotalVendido: 225, precoMedioVenda: 45, lucroPrejuizoRealizado: 50, lucroPrejuizoNaoRealizado: 150, lucroPrejuizo: 200 }], totalElements: 1, totalPages: 1, size: 10, number: 0, first: true, last: true, numberOfElements: 1, empty: false } as Page<PosicaoAcao>));
    const fixture = TestBed.createComponent(CarteiraDetailPage);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent.replace(/\u00a0/g, ' ');
    expect(text).toContain('Investido atualmente');
    expect(text).toContain('Total comprado');
    expect(text).toContain('Total vendido');
    expect(text).toContain('Resultado realizado');
    expect(text).toContain('Resultado não realizado');
    expect(text).toContain('Resultado total');
    expect(text).toContain('R$ 525,00');
    expect(text).toContain('R$ 225,00');
    expect(text).toContain('+ R$ 50,00');
  });

  it('renders complete invested totals independently for each currency', () => {
    const fixture = TestBed.createComponent(CarteiraDetailPage);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent.replace(/\u00a0/g, ' ');
    expect(text).toContain('Total investido · BRL');
    expect(text).toContain('R$ 8,00');
    expect(text).toContain('Total investido · USD');
    expect(text).toContain('US$ 12,00');
    expect(text).not.toContain('R$ 20,00');
  });

  it('keeps invested totals unavailable when a currency has incomplete data', () => {
    carteiraService.allPositions.mockReturnValueOnce(of([
      { carteiraId: 7, acaoId: 1, ticker: 'PETR4', nomeEmpresa: 'Petrobras', mercado: 'BRASIL', moeda: 'BRL', quantidade: 1, cotacaoAtual: 10, dataHoraCotacao: '2026-09-03T00:00:00Z', valorAtual: 10, precoMedio: 8, valorInvestidoAtual: null, precoMedioVenda: null, lucroPrejuizoRealizado: null, lucroPrejuizoNaoRealizado: 2, lucroPrejuizo: 2 },
    ] as PosicaoAcao[]));
    const fixture = TestBed.createComponent(CarteiraDetailPage);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent.replace(/\u00a0/g, ' ');
    expect(text).toContain('Total investido · BRL');
    expect(text).toContain('total indisponível');
    expect(text).toContain('—');
  });

  it('offers the first purchase action when the portfolio has no positions', () => {
    const fixture = TestBed.createComponent(CarteiraDetailPage);
    fixture.detectChanges();

    const action = fixture.nativeElement.querySelector('.portfolio-empty-state a') as HTMLAnchorElement;
    expect(action.textContent).toContain('Comprar primeira ação');
    expect(action.getAttribute('href')).toBe('/carteiras/7/comprar');
  });

  it('has no automated accessibility violations in the detail shell', async () => {
    const fixture = TestBed.createComponent(CarteiraDetailPage);
    fixture.detectChanges();

    const results = await axe.run(fixture.nativeElement as HTMLElement, { rules: { 'color-contrast': { enabled: false } } });
    expect(results.violations).toEqual([]);
  });
});
