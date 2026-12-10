import { supabase } from '@/integrations/supabase/client';

export const GUEST_TRIAL_MINUTES = 30;
const KEY = 'mz_guest_trial_start';
const COOKIE = 'mz_gtrial';
const DB_NAME = 'mz_guest_guard';
const STORE = 'trial';
/** Registro do aparelho vale 7 dias; depois disso um teste novo é liberado. */
const LOCK_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

export const PLAN_MONTHLY_URL = 'https://pay.cakto.com.br/c88zju2_683076';
export const PLAN_YEARLY_URL = 'https://pay.cakto.com.br/g8cdz94';

/* ---------- assinatura anônima do aparelho (sem dado pessoal) ---------- */
const fnv1a = (s: string, seed: number) => {
  let h = seed >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
};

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
  return fnv1a(signals, 0x811c9dc5) + fnv1a(signals, 0x01000193);
};

/* ---------- três camadas locais ---------- */
const num = (v: unknown): number | null => {
  const n = Number(v);
  return v !== null && v !== undefined && v !== '' && Number.isFinite(n) ? n : null;
};

const readCookie = (): number | null => {
  try {
    const m = document.cookie.match(/(?:^|;\s*)mz_gtrial=(\d+)/);
    return m ? num(m[1]) : null;
  } catch { return null; }
};

const writeCookie = (v: number) => {
  try {
    document.cookie = `${COOKIE}=${v}; path=/; max-age=31536000; SameSite=Lax`;
  } catch { /* cookies bloqueados */ }
};

const openDb = () =>
  new Promise<IDBDatabase | null>((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch { resolve(null); }
  });

const readIdb = async (): Promise<number | null> => {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const req = db.transaction(STORE, 'readonly').objectStore(STORE).get('start');
      req.onsuccess = () => resolve(num(req.result));
      req.onerror = () => resolve(null);
    } catch { resolve(null); }
  });
};

const writeIdb = async (v: number) => {
  const db = await openDb();
  if (!db) return;
  try {
    db.transaction(STORE, 'readwrite').objectStore(STORE).put(String(v), 'start');
  } catch { /* armazenamento indisponível */ }
};

const earliest = (values: (number | null)[]) => {
  const found = values.filter((v): v is number => v !== null);
  return found.length ? Math.min(...found) : null;
};

/** Leitura síncrona: localStorage + cookie. O mais antigo vence. */
export const getGuestStart = (): number | null => {
  let local: number | null = null;
  try { local = num(localStorage.getItem(KEY)); } catch { /* ignorado */ }
  return earliest([local, readCookie()]);
};

/** Grava em todas as camadas para o aparelho não "esquecer" o início. */
const persist = (v: number) => {
  try { localStorage.setItem(KEY, String(v)); } catch { /* ignorado */ }
  writeCookie(v);
  void writeIdb(v);
  window.dispatchEvent(new Event('mz-guest-change'));
};

export const startGuestTrial = () => {
  if (getGuestStart() === null) persist(Date.now());
};

export const guestRemainingMs = (start: number | null, now = Date.now()) =>
  start === null ? 0 : Math.max(0, start + GUEST_TRIAL_MINUTES * 60_000 - now);

/* ---------- camada no servidor ---------- */
const withTimeout = <T,>(p: Promise<T>, ms: number, fallback: T) =>
  new Promise<T>((resolve) => {
    const t = setTimeout(() => resolve(fallback), ms);
    p.then((v) => { clearTimeout(t); resolve(v); }).catch(() => { clearTimeout(t); resolve(fallback); });
  });

const serverStart = async (): Promise<number | null> => {
  try {
    const { data, error } = await supabase.rpc('guest_trial_claim', { p_fingerprint: deviceFingerprint() });
    if (error || data === null || data === undefined) return null;
    const t = Date.parse(String(data));
    if (!Number.isFinite(t)) return null;
    if (Date.now() - t > LOCK_WINDOW_MS) return null;
    return t;
  } catch { return null; }
};

/**
 * Descobre o início real do teste somando as camadas locais e o registro do
 * aparelho no servidor. Devolve null apenas quando nada foi encontrado.
 */
export const resolveGuestStart = async (timeoutMs = 3500): Promise<number | null> => {
  let best = getGuestStart();
  const idb = await withTimeout(readIdb(), 1200, null);
  best = earliest([best, idb]);
  const srv = await withTimeout(serverStart(), timeoutMs, null);
  best = earliest([best, srv]);
  if (best !== null) persist(best);
  return best;
};
