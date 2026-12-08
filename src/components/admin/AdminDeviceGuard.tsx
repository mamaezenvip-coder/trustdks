import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { getVisitorId, describeDevice } from '@/lib/funnel';
import { ShieldCheck, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Dev = { id: string; device_id: string; label: string | null; trusted: boolean; last_seen_at: string };

/** Registers the current admin device and lists all devices that opened the panel. */
const AdminDeviceGuard = () => {
  const { user } = useAuth();
  const [devices, setDevices] = useState<Dev[]>([]);
  const myId = getVisitorId();

  const load = async () => {
    const { data } = await supabase.from('admin_devices').select('id, device_id, label, trusted, last_seen_at').order('last_seen_at', { ascending: false });
    setDevices((data as Dev[]) || []);
  };

  useEffect(() => {
    if (!user) return;
    (async () => {
      const now = new Date().toISOString();
      const { data: existing } = await supabase.from('admin_devices').select('id').eq('user_id', user.id).eq('device_id', myId).maybeSingle();
      if (existing) await supabase.from('admin_devices').update({ last_seen_at: now }).eq('id', existing.id);
      else await supabase.from('admin_devices').insert({ user_id: user.id, device_id: myId, label: describeDevice(), user_agent: navigator.userAgent.slice(0, 300) });
      load();
    })();
  }, [user?.id]);

  const trust = async (id: string, trusted: boolean) => {
    await supabase.from('admin_devices').update({ trusted }).eq('id', id);
    load();
  };

  const me = devices.find(d => d.device_id === myId);
  const unknown = devices.filter(d => !d.trusted);

  return (
    <div className="space-y-2">
      <div className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${me?.trusted ? 'border-primary/40 bg-primary/10' : 'border-destructive/50 bg-destructive/10'}`}>
        {me?.trusted ? <ShieldCheck className="w-4 h-4 text-primary" /> : <ShieldAlert className="w-4 h-4 text-destructive" />}
        <span className="text-foreground flex-1">{me?.trusted ? `Aparelho autorizado: ${me.label}` : `Aparelho não autorizado: ${me?.label || describeDevice()}`}</span>
        {me && !me.trusted && <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => trust(me.id, true)}>Autorizar este</Button>}
      </div>
      {unknown.filter(d => d.device_id !== myId).length > 0 && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 px-3 py-2 text-xs space-y-1">
          <p className="text-foreground font-semibold">Outros aparelhos abriram o painel:</p>
          {unknown.filter(d => d.device_id !== myId).map(d => (
            <div key={d.id} className="flex items-center gap-2">
              <span className="text-foreground">{d.label}</span>
              <span className="text-muted-foreground">{new Date(d.last_seen_at).toLocaleString('pt-BR')}</span>
              <Button size="sm" variant="ghost" className="ml-auto h-6 text-xs" onClick={() => trust(d.id, true)}>É meu</Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminDeviceGuard;
