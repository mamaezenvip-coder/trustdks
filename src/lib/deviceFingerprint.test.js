import { test, expect } from 'bun:test';
import { fingerprintFrom } from './deviceFingerprint';

// A trava no servidor só aceita a assinatura se ela tiver exatamente este formato.
const RPC_FORMAT = /^[a-f0-9]{16}$/;

test('assinatura do aparelho tem o formato exigido pela trava do servidor', () => {
  expect(fingerprintFrom('Motorola|pt-BR|1080x2400|-180')).toMatch(RPC_FORMAT);
});

test('o mesmo aparelho devolve sempre a mesma assinatura', () => {
  const signals = 'Motorola|pt-BR|1080x2400|-180|8|8|Linux|5';
  expect(fingerprintFrom(signals)).toBe(fingerprintFrom(signals));
});

test('aparelhos diferentes produzem assinaturas diferentes', () => {
  const a = fingerprintFrom('Motorola|pt-BR|1080x2400|-180');
  const b = fingerprintFrom('iPhone|en-US|1170x2532|0');
  expect(a).not.toBe(b);
});

test('assinatura vazia não confunde com a de um aparelho real', () => {
  expect(fingerprintFrom('')).toMatch(RPC_FORMAT);
  expect(fingerprintFrom('')).not.toBe(fingerprintFrom('Motorola|pt-BR'));
});
