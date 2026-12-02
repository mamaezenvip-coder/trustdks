import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import QRCode from 'qrcode';
import { z } from 'zod';
import { Copy, Check, X, Upload, LockKeyhole } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { buildPixPayload, PIX_BANK, PIX_HOLDER, PIX_KEY, PIX_PLANS, type PixPlan } from '@/lib/pix';

const schema = z.object({
  name: z.string().trim().min(2, 'Informe seu nome').max(120),
  email: z.string().trim().email('E-mail inválido').max(200),
  phone: z.string().trim().max(30).optional(),
});

const PixCheckout = ({ plan, onClose }: { plan: PixPlan; onClose: () => void }) => {
  const info = PIX_PLANS[plan];
  const payload = useMemo(() => buildPixPayload(info.amount, `MZ${plan.toUpperCase()}`), [info.amount, plan]);
  const [qr, setQr] = useState('');
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [file, setFile] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => { QRCode.toDataURL(payload, { width: 360, margin: 1 }).then(setQr); }, [payload]);

  const copy = async () => {
    await navigator.clipboard.writeText(payload);
    setCopied(true);
    toast.success('Código Pix copiado! Cole no app do seu banco.');
    setTimeout(() => setCopied(false), 2500);
  };

  const submit = async () => {
    const parsed = schema.safeParse(form);
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    if (!file) return toast.error('Anexe o comprovante do Pix');
    if (file.size > 8 * 1024 * 1024) return toast.error('Arquivo muito grande (máx. 8 MB)');
    setSending(true);
    const ext = (file.name.split('.').pop() || 'jpg').replace(/[^a-z0-9]/gi, '').slice(0, 5);
    const path = `${crypto.randomUUID()}.${ext}`;
    const up = await supabase.storage.from('pix-receipts').upload(path, file, { contentType: file.type });
    if (up.error) { setSending(false); return toast.error('Não foi possível enviar o comprovante'); }
    const { error } = await supabase.from('pix_orders').insert({
      customer_name: parsed.data.name, customer_email: parsed.data.email,
      customer_phone: parsed.data.phone || null, plan, amount: info.amount, receipt_path: path,
    });
    setSending(false);
    if (error) return toast.error('Não foi possível registrar o pedido');
    setDone(true);
  };

  return createPortal(
    <div className="healthtech fixed inset-0 z-[110] bg-background overflow-y-auto">
      <main className="mx-auto w-full max-w-lg px-6 py-6">
        <div className="flex items-center justify-between mb-5">
          <h1 className="text-xl font-semibold">Pagamento via Pix</h1>
          <Button variant="ghost" size="icon" aria-label="Fechar" onClick={onClose}><X /></Button>
        </div>
        {done ? (
          <section className="rounded-lg border border-border bg-card p-6 text-center">
            <Check className="w-10 h-10 text-primary mx-auto" />
            <h2 className="text-lg font-semibold mt-3">Comprovante enviado</h2>
            <p className="text-sm text-muted-foreground mt-2 leading-6">Estamos conferindo seu pagamento. Assim que for confirmado, você recebe sua chave de ativação no e-mail ou WhatsApp informado.</p>
            <Button className="w-full mt-5" onClick={onClose}>Entendi</Button>
          </section>
        ) : (
          <>
            <section className="rounded-lg border border-primary/40 bg-card p-5">
              <div className="flex justify-between items-baseline"><p className="text-sm font-semibold">{info.label}</p><p className="text-2xl font-semibold">R$ {info.amount.toFixed(2).replace('.', ',')}</p></div>
              {qr && <img src={qr} alt="QR Code Pix" className="mx-auto mt-5 w-56 h-56 rounded-md bg-white p-2" />}
              <Button variant="outline" className="w-full mt-4 min-h-11" onClick={copy}>{copied ? <Check /> : <Copy />} {copied ? 'Copiado' : 'Copiar código Pix Copia e Cola'}</Button>
              <dl className="mt-4 text-xs space-y-1 text-muted-foreground">
                <div className="flex justify-between gap-2"><dt>Titular</dt><dd className="text-foreground text-right">{PIX_HOLDER}</dd></div>
                <div className="flex justify-between gap-2"><dt>Banco</dt><dd className="text-foreground">{PIX_BANK}</dd></div>
                <div className="flex justify-between gap-2"><dt>Chave Pix</dt><dd className="text-foreground break-all text-right">{PIX_KEY}</dd></div>
              </dl>
            </section>
            <section className="mt-6 space-y-3">
              <h2 className="text-sm font-semibold">Depois de pagar, envie o comprovante</h2>
              <Input aria-label="Seu nome" placeholder="Seu nome" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              <Input aria-label="Seu e-mail" type="email" placeholder="E-mail para receber a chave" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              <Input aria-label="WhatsApp" type="tel" placeholder="WhatsApp com DDD (opcional)" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              <label className="flex items-center gap-3 rounded-lg border border-dashed border-border p-4 cursor-pointer text-sm text-muted-foreground">
                <Upload className="w-4 h-4 text-primary shrink-0" />
                <span className="truncate">{file ? file.name : 'Anexar comprovante (foto ou PDF)'}</span>
                <input type="file" accept="image/*,application/pdf" className="sr-only" aria-label="Comprovante" onChange={e => setFile(e.target.files?.[0] ?? null)} />
              </label>
              <Button className="w-full min-h-12 font-semibold" disabled={sending} onClick={submit}>{sending ? 'Enviando...' : 'Enviar comprovante'}</Button>
              <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground"><LockKeyhole className="w-3.5 h-3.5" />Seu comprovante fica visível apenas para a equipe Mamãe Zen</p>
            </section>
          </>
        )}
      </main>
    </div>, document.body
  );
};
export default PixCheckout;
