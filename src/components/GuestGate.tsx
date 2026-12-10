import { trackStep } from '@/lib/funnel';
import { useEffect, useState } from 'react';
import PixCheckout from '@/components/PixCheckout';
import type { PixPlan } from '@/lib/pix';
import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { Clock, Check, ArrowRight, LockKeyhole } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { openInApp } from '@/lib/inAppBrowser';
import { getGuestStart, guestRemainingMs, PLAN_MONTHLY_URL, PLAN_YEARLY_URL } from '@/lib/guestTrial';
import logo from '@/assets/mamae-zen-logo.png';
import mother from '@/assets/pg-calming.jpg';

const pay = (url: string) => openInApp(url, 'Pagamento Mamãe Zen');

export const PlanOffer = () => {
  const navigate = useNavigate();
  const [pix, setPix] = useState<PixPlan | null>(null);
  if (pix) return <PixCheckout plan={pix} onClose={() => setPix(null)} />;
  return createPortal(
    <div className="healthtech fixed inset-0 z-[100] bg-background overflow-y-auto">
      <main className="mx-auto w-full max-w-lg px-6 pt-6 pb-8">
        <header>
          <div className="flex items-center gap-3 mb-5"><img src={logo} alt="" className="w-10 h-10 rounded-lg"/><p className="text-lg font-semibold">Mamãe Zen</p></div>
          <div className="relative -mx-6 aspect-[16/7] overflow-hidden"><img src={mother} alt="Mãe acolhendo seu bebê" className="w-full h-full object-cover"/><div className="absolute inset-0 healthtech-photo-fade"/></div>
          <p className="text-xs text-primary font-medium mt-2 mb-3">Seu período gratuito terminou</p>
          <h1 className="text-[28px] font-semibold leading-tight">Tenha o Mamãe Zen sempre ao seu lado, 24 horas por dia.</h1>
          <p className="text-sm text-muted-foreground leading-6 mt-4">Continue com os recursos de cuidado, informação e sono em um só lugar. Escolha o acesso que combina com você.</p>
        </header>
        <section className="mt-7 border-y border-border py-5" aria-label="Comparação de valores">
          <p className="text-xs font-semibold mb-4">Um cuidado diário que cabe no seu orçamento</p>
          <dl className="text-sm space-y-3">
            <div className="flex justify-between gap-3 text-muted-foreground"><dt>Consulta particular*</dt><dd className="shrink-0">R$ 180,00</dd></div>
            <div className="flex justify-between gap-3 text-muted-foreground"><dt>Deslocamento de urgência*</dt><dd className="shrink-0">R$ 45,00</dd></div>
            <div className="flex justify-between gap-3 font-semibold"><dt>Mamãe Zen · 360 dias</dt><dd className="shrink-0 text-primary">R$ 29,90</dd></div>
          </dl>
          <p className="text-xs leading-5 text-muted-foreground mt-4">*Valores ilustrativos, variam por região e serviço. O aplicativo não substitui consulta médica nem transporte.</p>
        </section>
        <section className="mt-6" aria-label="Planos de acesso">
          <article className="rounded-lg border border-primary/40 bg-card p-5">
            <div className="flex justify-between items-center gap-3"><h2 className="text-sm font-semibold">Plano Anual</h2><span className="text-xs text-primary">Recomendado</span></div>
            <p className="text-[36px] leading-tight font-semibold mt-4">R$ 29,90 <span className="text-sm font-normal text-muted-foreground">/ ano</span></p>
            <p className="text-xs text-muted-foreground mt-2">Equivale a R$ 2,49/mês · 360 dias de acesso</p>
            <p className="text-sm text-primary mt-2">Menos de R$ 0,09 por dia</p>
            <Button className="w-full mt-5 h-auto min-h-12 py-3 whitespace-normal font-semibold" onClick={()=>setPix('anual')}>Ativar Acesso Anual com Pix <ArrowRight/></Button>
            <Button variant="link" className="w-full mt-1 text-xs text-muted-foreground" onClick={()=>pay(PLAN_YEARLY_URL)}>Pagar com cartão</Button>
          </article>
          <article className="rounded-lg border border-border p-5 mt-3">
            <div className="flex justify-between items-baseline gap-3"><h2 className="text-sm font-semibold">Plano Mensal</h2><p className="text-xl font-semibold">R$ 9,90 <span className="text-xs text-muted-foreground font-normal">/ mês</span></p></div>
            <Button variant="outline" className="w-full mt-4 min-h-11" onClick={()=>setPix('mensal')}>Assinar Plano Mensal com Pix</Button>
            <Button variant="link" className="w-full mt-1 text-xs text-muted-foreground" onClick={()=>pay(PLAN_MONTHLY_URL)}>Pagar com cartão</Button>
          </article>
        </section>
        <section className="mt-7" aria-label="Recursos incluídos">
          <h2 className="text-sm font-semibold mb-4">Seu acesso completo inclui</h2>
          <ul className="space-y-3 text-sm text-muted-foreground">
            {['Localizador de hospitais, telefones e rotas', 'Guias de sintomas e informações sobre medicamentos', 'Músicas e sons para a rotina de sono', 'Acompanhamento da gravidez e guias de cuidados'].map(text=><li key={text} className="flex gap-3"><Check className="w-4 h-4 text-primary shrink-0 mt-0.5"/>{text}</li>)}
          </ul>
        </section>
        <footer className="mt-7 pt-5 border-t border-border">
          <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground"><LockKeyhole className="w-3.5 h-3.5"/>Pix direto ou cartão via Cakto</p>
          <Button variant="link" className="w-full h-auto py-4 whitespace-normal text-sm text-foreground" onClick={()=>navigate('/login?access=license')}>Já possui uma chave? Ativar acesso</Button>
          <Button variant="ghost" className="w-full text-sm text-muted-foreground" onClick={()=>navigate('/login?access=signup')}>Criar cadastro ou entrar</Button>
          <p className="text-xs leading-5 text-muted-foreground text-center mt-4">Confira as condições de pagamento no checkout. A licença é vinculada à sua conta.</p>
        </footer>
      </main>
    </div>, document.body
  );
};

export const TrialInvite = ({ onPlans }: { onPlans: () => void }) => {
  const navigate = useNavigate();
  return createPortal(
    <div className="healthtech fixed inset-0 z-[100] bg-background overflow-y-auto">
      <main className="mx-auto w-full max-w-lg px-6 pt-6 pb-8">
        <div className="flex items-center gap-3 mb-5"><img src={logo} alt="" className="w-10 h-10 rounded-lg"/><p className="text-lg font-semibold">Mamãe Zen</p></div>
        <div className="relative -mx-6 aspect-[16/7] overflow-hidden"><img src={mother} alt="Mãe acolhendo seu bebê" className="w-full h-full object-cover"/><div className="absolute inset-0 healthtech-photo-fade"/></div>
        <p className="text-xs text-primary font-medium mt-2 mb-3">Seus 30 minutos de teste terminaram</p>
        <h1 className="text-[28px] font-semibold leading-tight">Gostaria de usar por mais 7 dias grátis?</h1>
        <p className="text-sm text-muted-foreground leading-6 mt-4">Crie seu cadastro e continue usando todos os recursos do Mamãe Zen por mais 7 dias, sem cartão e sem cobrança agora.</p>
        <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
          {['Acesso completo por 7 dias', 'Sem cartão de crédito', 'Cancele quando quiser, sem compromisso'].map(t=><li key={t} className="flex gap-3"><Check className="w-4 h-4 text-primary shrink-0 mt-0.5"/>{t}</li>)}
        </ul>
        <Button className="w-full mt-7 h-auto min-h-12 py-3 whitespace-normal font-semibold" onClick={()=>navigate('/login?access=signup')}>Sim, quero meus 7 dias grátis <ArrowRight/></Button>
        <Button variant="ghost" className="w-full mt-2 text-sm text-muted-foreground" onClick={()=>navigate('/login?access=login')}>Já tenho cadastro, fazer login</Button>
        <Button variant="link" className="w-full mt-1 text-xs text-muted-foreground whitespace-normal h-auto" onClick={onPlans}>Prefiro conhecer os planos de assinatura</Button>
      </main>
    </div>, document.body
  );
};

const GuestGate = () => {
  const [plans, setPlans] = useState(false);
  const [left, setLeft] = useState(() => guestRemainingMs(getGuestStart()));
  useEffect(() => {
    const t = setInterval(() => setLeft(guestRemainingMs(getGuestStart())), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => { if (left <= 0) trackStep('offer'); }, [left <= 0]);
  if (left <= 0) return plans ? <PlanOffer /> : <TrialInvite onPlans={() => setPlans(true)} />;
  const m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
  return (
    <div className="healthtech sticky top-0 z-40 px-3 pt-3">
      <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
        <Clock className="w-4 h-4 text-primary shrink-0" />
        <p className="text-xs text-foreground flex-1">Acesso gratuito: <b>{m}:{String(s).padStart(2, '0')}</b> restantes</p>
      </div>
    </div>
  );
};
export default GuestGate;
