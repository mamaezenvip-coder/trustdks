import { supabase } from '@/integrations/supabase/client';

export type FunnelStep = 'arrived' | 'music' | 'offer' | 'pix' | 'purchase';

const VID_KEY = 'mz_visitor_id';

export const getVisitorId = (): string => {
  try {
    let id = localStorage.getItem(VID_KEY);
    if (!id) { id = crypto.randomUUID(); localStorage.setItem(VID_KEY, id); }
    return id;
  } catch { return 'anon-' + Math.random().toString(36).slice(2, 12); }
};

export const describeDevice = (ua = navigator.userAgent): string => {
  const android = ua.match(/Android[^;)]*;\s*([^;)]+?)(?:\s+Build|\))/);
  if (android) return android[1].trim().slice(0, 60);
  if (/iPhone/.test(ua)) return 'iPhone';
  if (/iPad/.test(ua)) return 'iPad';
  if (/Windows/.test(ua)) return 'Windows';
  if (/Mac OS/.test(ua)) return 'Mac';
  if (/Linux/.test(ua)) return 'Linux';
  return 'Desconhecido';
};

/** Logs each step once per browser session (no personal data). */
export const trackStep = (step: FunnelStep) => {
  try {
    const k = `mz_step_${step}`;
    if (sessionStorage.getItem(k)) return;
    sessionStorage.setItem(k, '1');
  } catch { /* ignore */ }
  void supabase.from('funnel_events').insert({ visitor_id: getVisitorId(), step, device: describeDevice() }).then(() => {});
};
