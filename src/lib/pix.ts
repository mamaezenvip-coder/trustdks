import { z } from 'zod';

// Pix estático (BR Code / EMVCo do Banco Central) — sem API de banco.
export const PIX_KEY = 'julialeticiabarondks@gmail.com';
export const PIX_HOLDER = 'Julia Letícia Baron dos Santos';
export const PIX_BANK = 'Nubank';
const MERCHANT_NAME = 'JULIA LETICIA BARON';
const MERCHANT_CITY = 'SAO LUIS';

export const pixCustomerSchema = z.object({
  name: z.string().trim().min(2, 'Informe seu nome completo').max(120),
  email: z.string().trim().email('Informe um e-mail válido').max(200),
  phone: z.string().transform(value => value.replace(/\D/g, '')).refine(
    value => /^\d{10,11}$/.test(value), 'Informe seu WhatsApp com DDD',
  ),
});

export const formatPixPhone = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  const local = digits.slice(2);
  const split = local.length > 8 ? 5 : 4;
  return `(${digits.slice(0, 2)}) ${local.slice(0, split)}${local.length > split ? `-${local.slice(split)}` : ''}`;
};

export const PIX_PLANS = {
  anual: { label: 'Plano Anual', amount: 29.9, days: 360 },
  mensal: { label: 'Plano Mensal', amount: 9.9, days: 30 },
} as const;
export type PixPlan = keyof typeof PIX_PLANS;

const field = (id: string, value: string) => id + String(value.length).padStart(2, '0') + value;

export const crc16 = (payload: string) => {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
};

export const buildPixPayload = (amount: number, txid = 'MAMAEZEN') => {
  const account = field('00', 'br.gov.bcb.pix') + field('01', PIX_KEY);
  const body =
    field('00', '01') +
    field('26', account) +
    field('52', '0000') +
    field('53', '986') +
    field('54', amount.toFixed(2)) +
    field('58', 'BR') +
    field('59', MERCHANT_NAME) +
    field('60', MERCHANT_CITY) +
    field('62', field('05', txid.replace(/[^A-Za-z0-9]/g, '').slice(0, 25) || '***')) +
    '6304';
  return body + crc16(body);
};
