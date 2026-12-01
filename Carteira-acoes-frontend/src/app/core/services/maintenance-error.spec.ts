import { describe, expect, it } from 'vitest';
import { maintenanceError } from './maintenance-error';

describe('maintenanceError', () => {
  const fallback = 'Não foi possível concluir.';
  const unavailable = 'Registro indisponível.';

  it('uses the unavailable message for not found responses', () => {
    expect(maintenanceError({ status: 404, message: 'technical detail' }, fallback, unavailable)).toBe(unavailable);
  });

  it('keeps a safe backend message', () => {
    expect(maintenanceError({ status: 400, message: 'CNPJ inválido.' }, fallback, unavailable)).toBe('CNPJ inválido.');
  });

  it('hides technical backend details and handles unknown errors', () => {
    expect(maintenanceError({ status: 500, message: 'DataIntegrityViolationException: constraint' }, fallback, unavailable)).toBe(fallback);
    expect(maintenanceError(null, fallback, unavailable)).toBe(fallback);
  });
});
