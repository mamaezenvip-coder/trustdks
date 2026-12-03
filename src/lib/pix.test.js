import { test, expect } from 'bun:test';
import { buildPixPayload, crc16, pixCustomerSchema, PIX_PLANS } from './pix';

const customer = { name: 'Cliente Teste', email: 'cliente@example.com', phone: '(98) 99999-1234' };

test('contact requires name before generating Pix', () => {
  expect(pixCustomerSchema.safeParse({ ...customer, name: '' }).success).toBe(false);
});
test('contact requires a valid email before generating Pix', () => {
  expect(pixCustomerSchema.safeParse({ ...customer, email: 'invalido' }).success).toBe(false);
});
test('contact requires WhatsApp with DDD before generating Pix', () => {
  expect(pixCustomerSchema.safeParse({ ...customer, phone: '' }).success).toBe(false);
  expect(pixCustomerSchema.parse(customer).phone).toBe('98999991234');
});
test('Pix encodes the supplied destination key', () => {
  expect(buildPixPayload(9.9)).toContain('julialeticiabarondks@gmail.com');
});
test('Pix merchant city is São Luís in normalized BR Code format', () => {
  expect(buildPixPayload(9.9)).toContain('6008SAO LUIS');
});
test('monthly Pix stays R$ 9,90 for 30 days', () => {
  expect(PIX_PLANS.mensal).toMatchObject({ amount: 9.9, days: 30 });
  expect(buildPixPayload(PIX_PLANS.mensal.amount)).toContain('54049.90');
});
test('annual Pix stays R$ 29,90 for 360 days', () => {
  expect(PIX_PLANS.anual).toMatchObject({ amount: 29.9, days: 360 });
  expect(buildPixPayload(PIX_PLANS.anual.amount)).toContain('540529.90');
});
test('generated BR Code contains a valid checksum', () => {
  const payload = buildPixPayload(29.9);
  expect(payload.slice(-4)).toBe(crc16(payload.slice(0, -4)));
});