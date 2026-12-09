import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Flag, Music, ShoppingCart, QrCode, Trophy, Radio, Smartphone } from 'lucide-react';

type Ev = { id: string; visitor_id: string; step: string; device: string | null; created_at: string };

const STOPS = [
  { key: 'arrived', label: 'Chegaram no app', Icon: Flag },
  { key: 'music', label: 'Ouviram música', Icon: Music },
  { key: 'offer', label: 'Viram os planos', Icon: ShoppingCart },
  { key: 'pix', label: 'Geraram Pix', Icon: QrCode },
  { key: 'purchase', label: 'Compraram', Icon: Trophy },
] as const;

const RANGES = [{ d: 1, l: 'Hoje' }, { d: 7, l: '7 dias' }, { d: 30, l: '30 dias' }];

const AdminFunnelRoad = () => {
  const [days, setDays] = useState(1);
  const [events, setEvents] = useState<Ev[]>([]);
  const [purchases, setPurchases] = useState(0);
  const [flash, setFlash] = useState<string | null>(null);

  useEffect(() => {
    const since = new Date();
    if (days === 1) since.setHours(0, 0, 0, 0); else since.setDate(since.getDate() - days);
    const iso = since.toISOString();
    supabase.from('funnel_events').select('*').gte('created_at', iso).order('created_at', { ascending: false }).limit(2000)
      .then(({ data }) => setEvents((data as Ev[]) || []));
    supabase.from('pix_orders').select('id', { count: 'exact', head: true }).eq('status', 'aprovado').gte('created_at', iso)
      .then(({ count }) => setPurchases(count || 0));
  }, [days]);

  useEffect(() => {
    const ch = supabase.channel(`funnel-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'funnel_events' }, (p) => {
        const ev = p.new as Ev;
        setEvents(prev => [ev, ...prev]);
        setFlash(ev.step);
        setTimeout(() => setFlash(null), 2500);
      }).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);

  const counts = useMemo(() => {
    const m: Record<string, Set<string>> = {};
    events.forEach(e => { (m[e.step] ||= new Set()).add(e.visitor_id); });
    const c: Record<string, number> = {};
    STOPS.forEach(s => { c[s.key] = m[s.key]?.size || 0; });
    c.purchase = purchases;
    return c;
  }, [events, purchases]);

  const stops = useMemo(() => {
    const order = STOPS.map(s => s.key as string);
    const last: Record<string, number> = {};
    events.forEach(e => { const i = order.indexOf(e.step); if (i >= 0 && (last[e.visitor_id] ?? -1) < i) last[e.visitor_id] = i; });
    const c = order.map(() => 0);
    Object.values(last).forEach(i => { c[i]++; });
    const total = Object.keys(last).length;
    const worst = c.slice(0, -1).reduce((b, n, i) => (n > c[b] ? i : b), 0);
    return { c, total, worst };
  }, [events]);

  const max = Math.max(1, counts.arrived);
  const recent = events.slice(0, 15);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Radio className="w-4 h-4 text-primary animate-pulse" />
        <span className="text-sm font-semibold text-foreground">Estrada ao vivo</span>
        <div className="ml-auto flex gap-1">
          {RANGES.map(r => (
            <button key={r.d} onClick={() => setDays(r.d)}
              className={`text-xs px-2 py-1 rounded-md border ${days === r.d ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground'}`}>{r.l}</button>
          ))}
        </div>
      </div>

      <Card className="bg-card/80 border border-primary/30 overflow-hidden">
        <CardContent className="p-4">
          <div className="relative pl-8">
            <div className="absolute left-[15px] top-2 bottom-2 w-1.5 rounded-full bg-muted overflow-hidden">
              <div className="w-full h-full bg-[repeating-linear-gradient(to_bottom,hsl(var(--primary))_0_10px,transparent_10px_20px)] opacity-60 animate-[roadflow_1.2s_linear_infinite]" />
            </div>
            {STOPS.map((s, i) => {
              const n = counts[s.key];
              const prev = i === 0 ? n : counts[STOPS[i - 1].key];
              const rate = i === 0 || !prev ? null : Math.round((n / prev) * 100);
              const active = flash === s.key;
              return (
                <div key={s.key} className="relative flex items-center gap-3 py-3">
                  <div className={`absolute -left-8 w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all ${active ? 'bg-primary border-primary scale-125 shadow-[0_0_20px_hsl(var(--primary))]' : 'bg-background border-primary/60'}`}>
                    <s.Icon className={`w-4 h-4 ${active ? 'text-primary-foreground' : 'text-primary'}`} />
                  </div>
                  <div className="flex-1 ml-4">
                    <div className="flex items-baseline justify-between">
                      <p className="text-sm text-foreground">{s.label}</p>
                      <p className="text-xl font-bold text-foreground">{n}</p>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted mt-1">
                      <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.min(100, (n / max) * 100)}%` }} />
                    </div>
                    {rate !== null && <p className="text-[11px] text-muted-foreground mt-1">{rate}% da etapa anterior</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card/80 border border-border">
        <CardContent className="p-4 space-y-3">
          <p className="text-sm font-semibold text-foreground">Onde os visitantes pararam</p>
          {stops.total === 0 ? <p className="text-xs text-muted-foreground">Sem dados neste período.</p> : <>
            {stops.c[stops.worst] > 0 && <p className="text-xs text-primary">Maior ponto de saída: {Math.round(stops.c[stops.worst] / stops.total * 100)}% pararam em "{STOPS[stops.worst].label.toLowerCase()}".</p>}
            {STOPS.map((s, i) => (
              <div key={s.key} className="flex items-center gap-2 text-xs">
                <s.Icon className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="text-foreground w-32 shrink-0">{i === STOPS.length - 1 ? 'Chegaram à compra' : `Pararam em: ${s.label.toLowerCase()}`}</span>
                <div className="flex-1 h-1.5 rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${stops.c[i] / stops.total * 100}%` }} /></div>
                <span className="text-muted-foreground w-14 text-right">{stops.c[i]} ({Math.round(stops.c[i] / stops.total * 100)}%)</span>
              </div>
            ))}
          </>}
        </CardContent>
      </Card>

      <Card className="bg-card/80 border border-border">
        <CardContent className="p-4 space-y-2">
          <p className="text-sm font-semibold text-foreground">Últimos movimentos</p>
          {recent.length === 0 && <p className="text-xs text-muted-foreground">Nenhum movimento neste período ainda. Os registros começam a partir de agora.</p>}
          {recent.map(e => {
            const st = STOPS.find(s => s.key === e.step);
            return (
              <div key={e.id} className="flex items-center gap-2 text-xs">
                {st && <st.Icon className="w-3.5 h-3.5 text-primary" />}
                <span className="text-foreground">Visitante {e.visitor_id.slice(0, 4).toUpperCase()}</span>
                <span className="text-muted-foreground">{st?.label.toLowerCase()}</span>
                <span className="ml-auto flex items-center gap-1 text-muted-foreground"><Smartphone className="w-3 h-3" />{e.device}</span>
                <span className="text-muted-foreground">{new Date(e.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminFunnelRoad;
