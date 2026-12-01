import { useEffect, useState } from 'react';
import { ArrowRight, Clock, HeartPulse, MapPin, Music } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useCountry } from '@/contexts/CountryContext';
import { getGuestStart, guestRemainingMs } from '@/lib/guestTrial';
import { shouldShowGuestWelcome } from '@/lib/guestWelcome';
import logo from '@/assets/mamae-zen-logo.png';
import mother from '@/assets/pg-calming.jpg';

const DISMISSED = 'mz_guest_welcome_dismissed';

export default function GuestWelcome({ onSelect, onOpenChange }: { onSelect: (tab: string) => void; onOpenChange: (open: boolean) => void }) {
  const { isUSA } = useCountry();
  const start = getGuestStart();
  const [open, setOpen] = useState(() => {
    try { return shouldShowGuestWelcome(start, guestRemainingMs(start), localStorage.getItem(DISMISSED)); }
    catch { return shouldShowGuestWelcome(start, guestRemainingMs(start), null); }
  });
  useEffect(() => { onOpenChange(open); }, [open, onOpenChange]);
  const close = () => {
    setOpen(false);
    try { if (start !== null) localStorage.setItem(DISMISSED, String(start)); } catch { /* optional preference */ }
  };
  const shortcuts = [
    { tab: 'emergency', icon: MapPin, title: isUSA ? 'Emergency & hospitals' : 'Emergência e hospitais', detail: isUSA ? 'Nearby care, phone numbers and directions' : 'Unidades próximas, telefones e rotas' },
    { tab: 'guides', icon: HeartPulse, title: isUSA ? 'First care' : 'Primeiros cuidados', detail: isUSA ? 'Choking, fever and warning signs' : 'Engasgo, febre e sinais de alerta' },
    { tab: 'sounds', icon: Music, title: isUSA ? 'Music & lullabies' : 'Músicas e cantigas', detail: isUSA ? 'Sounds for time with your baby' : 'Sons para os momentos com seu bebê' },
  ];
  return <Dialog open={open} onOpenChange={value => { if (!value) close(); }}>
    <DialogContent className="w-[calc(100%-2rem)] max-w-md max-h-[90dvh] overflow-y-auto rounded-lg p-0 gap-0 border-primary/25">
      <img src={mother} alt={isUSA ? 'Mother holding her baby' : 'Mãe acolhendo seu bebê'} className="w-full aspect-[16/6] object-cover" />
      <div className="p-5 space-y-4">
        <DialogHeader className="text-left">
          <div className="flex items-center gap-2 mb-3"><img src={logo} alt="" className="w-8 h-8 object-contain"/><span className="text-sm font-semibold">Mamãe Zen</span></div>
          <DialogTitle className="text-2xl leading-tight tracking-normal">{isUSA ? 'Welcome. You are not alone.' : 'Bem-vinda. Você não está sozinha.'}</DialogTitle>
          <DialogDescription className="leading-6">{isUSA ? 'Care and information for your everyday life with your baby.' : 'Cuidado e informação para o dia a dia com seu bebê.'}</DialogDescription>
        </DialogHeader>
        <p className="flex items-center gap-2 text-xs text-primary"><Clock className="w-4 h-4 shrink-0"/>{isUSA ? 'Your 30-minute trial has started · No card required' : 'Seu teste de 30 minutos começou · Sem cartão'}</p>
        <div className="divide-y divide-primary/15">
          {shortcuts.map(({ tab, icon: Icon, title, detail }) => <Button key={tab} variant="ghost" className="w-full h-auto min-h-20 px-0 py-3 justify-start gap-3 whitespace-normal text-left hover:bg-primary/5" onClick={() => { close(); onSelect(tab); }}>
            <Icon className="w-5 h-5 shrink-0 text-primary"/>
            <span className="flex-1 min-w-0"><span className="block font-semibold text-sm">{title}</span><span className="block mt-1 text-xs font-normal text-muted-foreground leading-5">{detail}</span></span><ArrowRight className="w-4 h-4 shrink-0"/>
          </Button>)}
        </div>
        <Button variant="outline" className="w-full min-h-11" onClick={close}>{isUSA ? 'Explore freely' : 'Explorar livremente'}</Button>
        <p className="text-xs leading-5 text-muted-foreground">{isUSA ? 'Educational support. In a medical emergency, call 911.' : 'Apoio educativo. Em uma emergência médica, ligue 192.'}</p>
      </div>
    </DialogContent>
  </Dialog>;
}