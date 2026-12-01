import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Corretora } from '../core/models/domain.models';
import { CorretoraService } from '../core/services/corretora.service';
import { FeedbackService } from '../core/services/feedback.service';
import { OperacaoService } from '../core/services/operacao.service';
import { UsuarioService } from '../core/services/usuario.service';
import { AccessDeniedPage } from './acesso/access-denied.page';
import { CorretoraLookupPage } from './corretoras/corretora-lookup.page';
import { OperacaoDetailPage } from './operacoes/operacao-detail.page';
import { UsuarioFormPage } from './usuarios/usuario-form.page';

describe('small feature pages', () => {
  it('provides a recovery link on access denied', async () => {
    await TestBed.configureTestingModule({ imports: [AccessDeniedPage], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(AccessDeniedPage);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Acesso negado');
    expect(fixture.nativeElement.querySelector('a').getAttribute('href')).toBe('/inicio');
  });

  describe('CorretoraLookupPage', () => {
    const service = { getByCnpj: vi.fn() };
    let fixture: ComponentFixture<CorretoraLookupPage>;

    beforeEach(async () => {
      service.getByCnpj.mockReset();
      await TestBed.configureTestingModule({ imports: [CorretoraLookupPage], providers: [provideRouter([]), { provide: CorretoraService, useValue: service }] }).compileComponents();
      fixture = TestBed.createComponent(CorretoraLookupPage);
      fixture.detectChanges();
    });

    it('requires a CNPJ before searching', () => {
      (fixture.nativeElement.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
      expect(service.getByCnpj).not.toHaveBeenCalled();
    });

    it('shows a found broker and trims the search value', () => {
      const broker = { cnpj: '12.345.678/0001-90', nomeFantasia: 'XP', razaoSocial: '', registroCvm: '123' } as Corretora;
      service.getByCnpj.mockReturnValue(of(broker));
      const input = fixture.nativeElement.querySelector('#cnpj-search') as HTMLInputElement;
      input.value = ' 12.345.678/0001-90 ';
      (fixture.componentInstance as unknown as { cnpj: { setValue(value: string): void } }).cnpj.setValue(input.value);
      (fixture.componentInstance as unknown as { search(): void }).search();
      fixture.detectChanges();
      expect(service.getByCnpj).toHaveBeenCalledWith('12.345.678/0001-90');
      expect(fixture.nativeElement.textContent).toContain('XP');
      expect(fixture.nativeElement.textContent).toContain('123');
    });

    it('shows the API message when lookup fails', () => {
      service.getByCnpj.mockReturnValue(throwError(() => ({ message: 'CNPJ não encontrado.' })));
      const input = fixture.nativeElement.querySelector('#cnpj-search') as HTMLInputElement;
      input.value = '12.345.678/0001-90';
      (fixture.componentInstance as unknown as { cnpj: { setValue(value: string): void } }).cnpj.setValue(input.value);
      (fixture.componentInstance as unknown as { search(): void }).search();
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toContain('CNPJ não encontrado.');
    });
  });

  describe('OperacaoDetailPage', () => {
    const service = { get: vi.fn() };
    const route = { snapshot: { paramMap: { get: vi.fn(() => '9') } } };

    beforeEach(() => {
      service.get.mockReset();
      TestBed.configureTestingModule({ imports: [OperacaoDetailPage], providers: [{ provide: OperacaoService, useValue: service }, { provide: ActivatedRoute, useValue: route }] });
    });

    it('renders authoritative operation values', () => {
      service.get.mockReturnValue(of({ id: 9, carteiraId: 3, acaoId: 7, ticker: 'PETR4', nomeEmpresa: 'Petrobras', mercado: 'BRASIL', moeda: 'BRL', tipo: 'COMPRA', quantidade: 2, precoUnitario: 10, valorBruto: 20, corretagem: 1, impostos: 2, valorAdicional: 3, valorLiquido: 26, dataHora: '2026-01-02T10:00:00Z', createdAt: '2026-01-02T10:00:00Z' }));
      const fixture = TestBed.createComponent(OperacaoDetailPage);
      fixture.detectChanges();
      expect(service.get).toHaveBeenCalledWith(9);
      expect(fixture.nativeElement.textContent).toContain('PETR4');
      expect(fixture.nativeElement.textContent).toContain('Referência da operação: #9');
    });

    it('shows a friendly fallback when the detail request has no message', () => {
      service.get.mockReturnValue(throwError(() => ({})));
      const fixture = TestBed.createComponent(OperacaoDetailPage);
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toContain('Não foi possível carregar a operação.');
    });
  });

  describe('UsuarioFormPage', () => {
    const service = { create: vi.fn() };

    beforeEach(() => {
      service.create.mockReset();
      TestBed.configureTestingModule({ imports: [UsuarioFormPage], providers: [provideRouter([]), { provide: UsuarioService, useValue: service }] });
    });

    it('blocks invalid submission and reports field errors', () => {
      const fixture = TestBed.createComponent(UsuarioFormPage);
      fixture.detectChanges();
      (fixture.nativeElement.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
      fixture.detectChanges();
      expect(service.create).not.toHaveBeenCalled();
      expect(fixture.nativeElement.textContent).toContain('Revise os campos destacados');
    });

    it('submits a valid user and navigates', () => {
      service.create.mockReturnValue(of({}));
      const fixture = TestBed.createComponent(UsuarioFormPage);
      fixture.detectChanges();
      const values = { nome: 'Ana', email: 'ana@example.com', senha: 'Senha123' };
      (fixture.componentInstance as unknown as { form: { setValue(value: typeof values): void } }).form.setValue(values);
      const navigateByUrl = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
      (fixture.nativeElement.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
      expect(service.create).toHaveBeenCalledWith(values);
      expect(navigateByUrl).toHaveBeenCalledWith('/usuarios');
    });

    it('keeps the form and displays an API error', () => {
      service.create.mockReturnValue(throwError(() => ({ message: 'E-mail já cadastrado.' })));
      const fixture = TestBed.createComponent(UsuarioFormPage);
      fixture.detectChanges();
      const values = { nome: 'Ana', email: 'ana@example.com', senha: 'Senha123' };
      (fixture.componentInstance as unknown as { form: { setValue(value: typeof values): void } }).form.setValue(values);
      (fixture.nativeElement.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toContain('E-mail já cadastrado.');
    });
  });
});
