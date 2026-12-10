import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Check, X, FileImage, Mail, MessageCircle, Copy } from 'lucide-react';
import type { Tables } from '@/integrations/supabase/types';

type Order = Tables<'pix_orders'>;
const money = (n: number) => `R$ ${Number(n).toFixed(2).replace('.', ',')}`;

const keyMessage = (o: Order) =>
  `Olá, ${o.customer_name}! Seu pagamento de ${money(o.amount)} (${o.plan === 'anual' ? 'Plano Anual' : 'Plano Mensal'}) do Mamãe Zen foi confirmado.\n\nSua chave de ativação: ${o.license_key}\n\nPara ativar: abra o app, toque em "Já possui uma chave? Ativar acesso" e cole a chave.\nhttps://mamaezen.app/login?access=license\n\nObrigada por confiar no Mamãe Zen!`;

const AdminPixOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  const load = async () => {
    const { data } = await supabase.from('pix_orders').select('*').order('created_at', { ascending: false }).limit(200);
    if (data) setOrders(data);
  };
  useEffect(() => { load(); }, []);

  const viewReceipt = async (o: Order) => {
    const { data, error } = await supabase.storage.from('pix-receipts').createSignedUrl(o.receipt_path, 300);
    if (error || !data) return toast.error('Não foi possível abrir o comprovante');
    window.open(data.signedUrl, '_blank', 'noopener');
  };

  const approve = async (o: Order) => {
    setBusy(o.id);
    const { data, error } = await supabase.rpc('admin_approve_pix_order', { p_order_id: o.id });
    setBusy(null);
    if (error) return toast.error('Erro ao aprovar pedido');
    toast.success(`Pagamento confirmado. Chave: ${(data as { key?: string })?.key}`);
    await sendEmail(o);
    load();
  };

  const reject = async (o: Order) => {
    setBusy(o.id);
    const { error } = await supabase.from('pix_orders').update({ status: 'recusado', reviewed_at: new Date().toISOString() }).eq('id', o.id);
    setBusy(null);
    if (error) return toast.error('Erro ao recusar');
    load();
  };

  const sendEmail = async (o: Order) => {
    const { data, error } = await supabase.functions.invoke('send-license-email', { body: { orderId: o.id } });
    if (error) return toast.error('Não foi possível enviar o e-mail. Use o WhatsApp ou copie a mensagem.');
    if ((data as { sent?: boolean })?.sent === false) return toast.warning('Este e-mail está bloqueado para envio. Use o WhatsApp.');
    toast.success(`E-mail com a chave enviado para ${o.customer_email}`);
  };
  const sendWhats = (o: Order) => {
    const phone = (o.customer_phone || '').replace(/\D/g, '');
    const num = phone.length <= 11 ? `55${phone}` : phone;
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(keyMessage(o))}`, '_blank', 'noopener');
  };

  const pending = orders.filter(o => o.status === 'pendente').length;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2"><h2 className="text-lg font-semibold">Pedidos Pix</h2><Badge>{pending} pendente(s)</Badge></div>
      {orders.length === 0 && <p className="text-sm text-muted-foreground">Nenhum pedido ainda.</p>}
      {orders.map(o => (
        <Card key={o.id} className="p-4 space-y-3">
          <div className="flex flex-wrap justify-between gap-2">
            <div>
              <p className="font-semibold">{o.customer_name}</p>
              <p className="text-xs text-muted-foreground break-all">{o.customer_email}{o.customer_phone ? ` · ${o.customer_phone}` : ''}</p>
              <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString('pt-BR')}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold">{money(o.amount)}</p>
              <p className="text-xs">{o.plan === 'anual' ? 'Anual · 360 dias' : 'Mensal · 30 dias'}</p>
              <Badge variant={o.status === 'aprovado' ? 'default' : o.status === 'recusado' ? 'destructive' : 'secondary'}>{o.status}</Badge>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => viewReceipt(o)}><FileImage /> Ver comprovante</Button>
            {o.status === 'pendente' && <>
              <Button size="sm" disabled={busy === o.id} onClick={() => approve(o)}><Check /> Confirmar pagamento e gerar chave</Button>
              <Button size="sm" variant="ghost" disabled={busy === o.id} onClick={() => reject(o)}><X /> Recusar</Button>
            </>}
          </div>
          {o.status === 'aprovado' && o.license_key && (
            <div className="rounded-md border border-border p-3 space-y-2">
              <p className="text-xs text-muted-foreground">Chave liberada</p>
              <p className="font-mono text-sm break-all">{o.license_key}</p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => sendEmail(o)}><Mail /> Enviar por e-mail</Button>
                {o.customer_phone && <Button size="sm" variant="outline" onClick={() => sendWhats(o)}><MessageCircle /> Enviar no WhatsApp</Button>}
                <Button size="sm" variant="ghost" onClick={() => { navigator.clipboard.writeText(keyMessage(o)); toast.success('Mensagem copiada'); }}><Copy /> Copiar mensagem</Button>
              </div>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
};
export default AdminPixOrders;
