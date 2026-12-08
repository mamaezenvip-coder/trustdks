import { trackStep } from '@/lib/funnel';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import QRCode from 'qrcode';
import { ArrowLeft, ArrowRight, Copy, Check, X, Upload, LockKeyhole, Loader2, QrCode, FileCheck2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import logo from '@/assets/mamae-zen-logo.png';
import { buildPixPayload, formatPixPhone, pixCustomerSchema, PIX_PLANS, type PixPlan } from '@/lib/pix';

type Step = 'contact' | 'generating' | 'payment' | 'done';

const PixCheckout = ({ plan, onClose }: { plan: PixPlan; onClose: () => void }) => {
  const info = PIX_PLANS[plan];
  const [step, setStep] = useState<Step>('contact');
  const [payload, setPayload] = useState('');
  const [qr, setQr] = useState('');
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [file, setFile] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const price = `R$ ${info.amount.toFixed(2).replace('.', ',')}`;

  useEffect(() => {
    if (step !== 'generating') return;
    let cancelled = false;
    const generate = async () => {
      try {
        const code = buildPixPayload(info.amount, `MZ${crypto.randomUUID().replace(/-/g, '').slice(0, 20)}`);
        const [image] = await Promise.all([
          QRCode.toDataURL(code, { width: 360, margin: 4, errorCorrectionLevel: 'M' }),
          new Promise(resolve => setTimeout(resolve, 1100)),
        ]);
        if (cancelled) return;
        setPayload(code);
        setQr(image);
        setStep('payment');
      } catch {
        if (cancelled) return;
        setError('Não foi possível gerar o código Pix. Tente novamente.');
        setStep('contact');
      }
    };
    void generate();
    return () => { cancelled = true; };
  }, [step, info.amount]);

  const generate = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = pixCustomerSchema.safeParse(form);
    if (!parsed.success) { setError(parsed.error.issues[0].message); return; }
    setError('');
    setStep('generating');
    trackStep('pix');
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      toast.success('Código Pix copiado.');
    } catch { toast.error('Não foi possível copiar. Use o QR Code para pagar.'); }
  };

  const selectFile = (selected: File | null) => {
    if (selected && (!/^(image\/|application\/pdf$)/.test(selected.type) || selected.size > 8 * 1024 * 1024)) {
      toast.error('Envie uma foto ou PDF de até 8 MB.');
      return;
    }
    setFile(selected);
  };

  const submit = async () => {
    if (sending || step !== 'payment') return;
    const parsed = pixCustomerSchema.safeParse(form);
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    if (!file) return toast.error('Anexe o comprovante do Pix');
    setSending(true);
    try {
      const rawExt = (file.name.split('.').pop() || '').toLowerCase();
      const ext = ['jpg', 'jpeg', 'png', 'webp', 'heic', 'pdf'].includes(rawExt) ? rawExt : (file.type === 'application/pdf' ? 'pdf' : 'jpg');
      const { data: sess } = await supabase.auth.getSession();
      const folder = sess.session?.user.id ?? 'guest';
      const path = `${folder}/${crypto.randomUUID()}.${ext}`;
      const up = await supabase.storage.from('pix-receipts').upload(path, file, { contentType: file.type });
      if (up.error) throw new Error('Não foi possível enviar o comprovante. Tente novamente.');
      const { error: orderError } = await supabase.from('pix_orders').insert({
        customer_name: parsed.data.name, customer_email: parsed.data.email,
        customer_phone: parsed.data.phone, plan, amount: info.amount, receipt_path: path,
      });
      if (orderError) throw new Error('Não foi possível registrar o pedido. Tente novamente.');
      setStep('done');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Não foi possível enviar seu pedido.');
    } finally { setSending(false); }
  };

  return createPortal(
    <div className="healthtech fixed inset-0 z-[110] bg-background text-foreground overflow-y-auto" role="dialog" aria-modal="true" aria-label="Pagamento via Pix">
      <main className="mx-auto w-full max-w-lg px-5 py-6 sm:px-8">
        <header className="flex items-center justify-between gap-4 border-b border-border pb-5">
          <div className="flex items-center gap-3"><img src={logo} alt="" className="h-10 w-10 object-contain" /><div><p className="font-semibold">Mamãe Zen</p><p className="text-xs text-muted-foreground">Pagamento via Pix</p></div></div>
          <Button variant="ghost" size="icon" aria-label="Fechar pagamento" onClick={onClose}><X className="h-5 w-5" /></Button>
        </header>
        <ol aria-label="Etapas do pagamento" className="my-6 grid grid-cols-3 gap-2 text-xs">
          {['Seus dados', 'Pagamento', 'Confirmação'].map((label, index) => {
            const active = step === 'contact' ? 0 : step === 'done' ? 2 : 1;
            return <li key={label} aria-current={index === active ? 'step' : undefined} className={`flex items-center gap-2 ${index <= active ? 'text-foreground' : 'text-muted-foreground'}`}><span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${index <= active ? 'border-primary text-primary' : 'border-border'}`}>{index < active ? <Check className="h-3 w-3" /> : index + 1}</span>{label}</li>;
          })}
        </ol>
        {step === 'done' ? (
          <section className="py-8 text-center">
            <FileCheck2 className="mx-auto h-12 w-12 text-primary" />
            <h1 className="mt-5 text-2xl font-semibold">Comprovante recebido</h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">Seu pedido está aguardando a conferência do pagamento pela nossa equipe. O envio do comprovante não libera o acesso automaticamente.</p>
            <div className="mt-6 border-y border-border py-4 text-left text-sm"><p className="font-medium">{form.name}</p><p className="mt-1 break-all text-muted-foreground">{form.email}</p><p className="mt-3">{info.label} · {price}</p></div>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">Após a aprovação, a equipe enviará sua chave pelo contato informado.</p>
            <Button className="mt-6 min-h-12 w-full" onClick={onClose}>Concluir</Button>
          </section>
        ) : (
          <>
            <section className="mb-7 flex items-center justify-between gap-4 border-b border-border pb-5">
              <div><p className="text-xs text-muted-foreground">Sua assinatura</p><h2 className="mt-1 font-semibold">{info.label}</h2><p className="mt-1 text-xs text-muted-foreground">{info.days} dias de acesso</p></div>
              <p className="shrink-0 text-2xl font-semibold">{price}</p>
            </section>
            {step === 'contact' && <form onSubmit={generate} className="space-y-5">
              <div><h1 className="text-2xl font-semibold">Vamos começar pelos seus dados</h1><p className="mt-2 text-sm leading-6 text-muted-foreground">Informe o contato para receber sua chave após a confirmação do pagamento.</p></div>
              <div className="space-y-4">
                <div><label htmlFor="pix-name" className="mb-2 block text-sm font-medium">Nome completo</label><Input id="pix-name" autoComplete="name" required maxLength={120} placeholder="Seu nome completo" className="h-12" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
                <div><label htmlFor="pix-email" className="mb-2 block text-sm font-medium">E-mail</label><Input id="pix-email" autoComplete="email" type="email" required maxLength={200} placeholder="voce@exemplo.com" className="h-12" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
                <div><label htmlFor="pix-phone" className="mb-2 block text-sm font-medium">WhatsApp com DDD</label><Input id="pix-phone" autoComplete="tel-national" type="tel" inputMode="tel" required placeholder="(98) 99999-9999" className="h-12" value={form.phone} onChange={e => setForm({ ...form, phone: formatPixPhone(e.target.value) })} /></div>
              </div>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="min-h-12 w-full font-semibold">Gerar Pix <ArrowRight className="h-4 w-4" /></Button>
              <p className="text-center text-xs leading-5 text-muted-foreground">Sem cobrança nesta etapa. Você confirma o Pix no aplicativo do seu banco.</p>
            </form>}
            {step === 'generating' && <section className="py-8 text-center" role="status" aria-live="polite">
              <div className="pix-generation-grid relative mx-auto flex h-48 w-48 items-center justify-center overflow-hidden rounded-lg border border-border"><QrCode className="h-24 w-24 text-muted-foreground/30" /><div className="pix-generation-scan absolute h-0.5 w-full bg-primary" /></div>
              <h1 className="mt-6 text-xl font-semibold">Gerando seu QR Code Pix</h1><p className="mt-2 text-sm text-muted-foreground">Preparando o código para pagamento.</p><Loader2 className="mx-auto mt-4 h-5 w-5 animate-spin text-primary motion-reduce:animate-none" />
            </section>}
            {step === 'payment' && <section>
              <h1 className="text-2xl font-semibold">Seu Pix está pronto</h1>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Escaneie o QR Code ou copie o código para pagar no seu banco.</p>
              <div className="pix-qr-surface mx-auto my-5 w-60 max-w-full rounded-lg p-1"><img src={qr} alt="QR Code Pix" className="aspect-square w-full" /></div>
              <Button variant="outline" className="min-h-12 w-full" onClick={copy}>{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? 'Código copiado' : 'Copiar Pix Copia e Cola'}</Button>
              <div className="mt-7 border-t border-border pt-6">
                <h2 className="font-semibold">Já fez o pagamento?</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">Anexe o comprovante para a equipe conferir e liberar sua chave.</p>
                <label className="mt-4 flex min-h-24 cursor-pointer items-center gap-3 rounded-lg border border-dashed border-border p-4 text-sm focus-within:ring-2 focus-within:ring-ring"><Upload className="h-5 w-5 shrink-0 text-primary" /><span className="min-w-0"><span className="block break-all font-medium">{file ? file.name : 'Anexar comprovante'}</span><span className="mt-1 block text-xs text-muted-foreground">Foto ou PDF · até 8 MB</span></span><input type="file" accept="image/*,application/pdf" className="sr-only" aria-label="Comprovante" onChange={e => { selectFile(e.target.files?.[0] ?? null); e.target.value = ''; }} /></label>
                <Button className="mt-4 min-h-12 w-full font-semibold" disabled={sending || !file} onClick={submit}>{sending ? <><Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />Enviando comprovante...</> : 'Já paguei, enviar comprovante'}</Button>
                <Button variant="ghost" className="mt-2 w-full text-xs text-muted-foreground" disabled={sending} onClick={() => { setError(''); setStep('contact'); }}><ArrowLeft className="h-3 w-3" />Alterar meus dados</Button>
              </div>
            </section>}
          </>
        )}
        <footer className="mt-7 flex items-start justify-center gap-2 border-t border-border pt-5 text-xs leading-5 text-muted-foreground"><LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0" /><p>Seus dados e comprovante ficam disponíveis apenas para a equipe Mamãe Zen.</p></footer>
      </main>
    </div>, document.body,
  );
};
export default PixCheckout;
