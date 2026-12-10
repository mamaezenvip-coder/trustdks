/**
 * Assinatura anônima do aparelho, usada só para impedir que o teste gratuito
 * de 30 minutos recomece toda vez que a pessoa limpa os dados do navegador.
 * Nenhum dado pessoal entra aqui: apenas características do aparelho.
 */
const fnv1a = (s: string, seed: number) => {
  let h = seed >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
};

/** Duas passagens FNV-1a sobre a mesma string: 16 caracteres de a-f0-9. */
export const fingerprintFrom = (signals: string): string =>
  fnv1a(signals, 0x811c9dc5) + fnv1a(signals, 0x01000193);

export const deviceFingerprint = (): string => {
  const nav = typeof navigator !== 'undefined' ? navigator : ({} as Navigator);
  const scr = typeof screen !== 'undefined' ? `${screen.width}x${screen.height}x${screen.colorDepth}` : '0';
  const signals = [
    nav.userAgent || '',
    nav.language || '',
    scr,
    String(new Date().getTimezoneOffset()),
    String(nav.hardwareConcurrency ?? 0),
    String((nav as unknown as { deviceMemory?: number }).deviceMemory ?? 0),
    String(nav.platform || ''),
    String(nav.maxTouchPoints ?? 0),
  ].join('|');
  return fingerprintFrom(signals);
};
