import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Download, MoreVertical, Share, ShieldCheck, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import logo from '@/assets/mamae-zen-logo.png';
import guide from '@/assets/welcome-guide.asset.json';

interface InstallPrompt extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function Install() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  useEffect(() => {
    setInstalled(window.matchMedia('(display-mode: standalone)').matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
    const ready = (event: Event) => { event.preventDefault(); setPrompt(event as InstallPrompt); };
    const done = () => { setInstalled(true); setPrompt(null); setMessage('Mamãe Zen adicionado à sua tela inicial.'); };
    window.addEventListener('beforeinstallprompt', ready);
    window.addEventListener('appinstalled', done);
    return () => { window.removeEventListener('beforeinstallprompt', ready); window.removeEventListener('appinstalled', done); };
  }, []);

  const install = async () => {
    if (!prompt) return;
    setBusy(true);
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      setMessage(choice.outcome === 'accepted' ? 'Pedido de instalação aceito. Aguarde a confirmação do navegador.' : 'Tudo bem. Você pode adicionar o app depois pelo menu do navegador.');
    } catch { setMessage('Use as instruções abaixo para adicionar o aplicativo.'); }
    finally { setPrompt(null); setBusy(false); }
  };

  const steps = ios
    ? ['Abra mamaezen.app no Safari do iPhone.', 'Toque em Compartilhar: o quadrado com a seta para cima.', 'Escolha “Adicionar à Tela de Início”.', 'Confirme em “Adicionar”.']
    : ['Abra mamaezen.app no Chrome do Android.', 'Toque nos três pontos do navegador.', 'Escolha “Instalar aplicativo” ou “Adicionar à tela inicial”.', 'Confirme para criar o ícone no celular.'];

  return (
    <main className="min-h-[100dvh] bg-background text-foreground px-5 py-8 sm:py-12">
      <div className="mx-auto max-w-2xl">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground"><ArrowLeft className="h-4 w-4" />Voltar ao aplicativo</Link>
        <header className="mt-10 flex items-center gap-4">
          <img src={logo} alt="Mamãe Zen" className="h-16 w-16 rounded-2xl object-contain" />
          <div><p className="text-xs uppercase tracking-[.18em] text-primary">Sempre por perto</p><h1 className="mt-2 text-3xl font-semibold leading-tight">Mamãe Zen na sua tela inicial</h1></div>
        </header>
        <p className="mt-6 text-muted-foreground leading-7">Um ícone no celular para voltar com facilidade. Sem baixar pela loja e sem informar dados da criança.</p>
        <section className="mt-8 rounded-2xl border border-border/25 bg-card p-6">
          <div className="flex items-center gap-3"><Smartphone className="text-primary" /><h2 className="text-xl font-semibold">{installed ? 'O aplicativo já está instalado' : 'Adicionar ao celular'}</h2></div>
          {prompt && !installed && <Button className="mt-6 min-h-12 w-full whitespace-normal" disabled={busy} onClick={install}>{busy ? 'Aguardando o navegador…' : 'Instalar Mamãe Zen'}</Button>}
          {installed ? <p className="mt-4 text-muted-foreground">Abra pelo ícone Mamãe Zen na sua tela inicial.</p> : <>
            <p className="mt-4 text-sm text-muted-foreground">{ios ? 'No iPhone, confirme pelo menu do Safari.' : 'Se o navegador não oferecer o botão de instalação, siga estes passos:'}</p>
            <ol className="mt-6 space-y-5">{steps.map((step, index) => <li key={step} className="flex items-start gap-4"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold">{index + 1}</span><span className="flex-1 pt-1 text-sm leading-6">{step}</span>{index === 1 && (ios ? <Share className="h-5 w-5 text-primary" /> : <MoreVertical className="h-5 w-5 text-primary" />)}</li>)}</ol>
          </>}
          <p role="status" className="mt-4 text-sm text-muted-foreground">{message}</p>
          <p className="mt-5 border-t border-border/20 pt-5 text-xs leading-5 text-muted-foreground">Abriu pelo Gmail, Instagram ou WhatsApp? Use a opção “Abrir no navegador”. Os nomes dos menus variam entre aparelhos. O Mamãe Zen precisa de internet.</p>
        </section>
        <section className="mt-6 rounded-2xl border border-border/25 bg-card p-6">
          <p className="text-xs uppercase tracking-[.15em] text-primary">Seu guia de boas-vindas</p>
          <h2 className="mt-3 text-xl font-semibold">Pequenos passos. Mais clareza para cuidar.</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">Cinco páginas visuais: instalação, sono seguro, primeiros cuidados e sinais para procurar ajuda. Sem cadastro adicional.</p>
          <Button asChild variant="outline" className="mt-5 min-h-12 w-full whitespace-normal"><a href={guide.url} download="guia-visual-mamae-zen.pdf"><Download className="h-4 w-4" />Baixar guia visual em PDF</a></Button>
          <p className="mt-3 flex gap-2 text-xs leading-5 text-muted-foreground"><ShieldCheck className="h-4 w-4 shrink-0" />Conteúdo educativo com fontes. Não substitui orientação médica.</p>
        </section>
        <Button asChild className="mt-6 min-h-12 w-full"><Link to="/">Abrir Mamãe Zen<ArrowRight /></Link></Button>
      </div>
    </main>
  );
}