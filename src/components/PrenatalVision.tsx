import { lazy, Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Expand, Info, Loader2, Play, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useCountry } from '@/contexts/CountryContext';
import { prenatalPhases, prenatalPhaseForWeek } from '@/data/prenatalPhases';
import ovulation from '@/assets/prenatal-ovulation.webp.asset.json';
import fertilization from '@/assets/prenatal-fertilization.webp.asset.json';
import implantation from '@/assets/prenatal-implantation.webp.asset.json';
import embryo from '@/assets/prenatal-embryo.webp.asset.json';
import early from '@/assets/prenatal-fetus-early.webp.asset.json';
import late from '@/assets/prenatal-fetus-late.webp.asset.json';
import bellyEarly from '@/assets/prenatal-belly-early.webp.asset.json';
import bellyMiddle from '@/assets/prenatal-belly-middle.webp.asset.json';
import bellyLate from '@/assets/prenatal-belly-late.webp.asset.json';
import bellyDetail from '@/assets/prenatal-belly-detail.webp.asset.json';

const bellyViews = [
  { id: 'early', title: 'Barriga · Visão inicial', en: 'Belly · Early view', image: bellyEarly },
  { id: 'middle', title: 'Barriga · Visão intermediária', en: 'Belly · Middle view', image: bellyMiddle },
  { id: 'late', title: 'Barriga · Visão avançada', en: 'Belly · Later view', image: bellyLate },
  { id: 'detail', title: 'Barriga · Rosto e mãos', en: 'Belly · Face and hands', image: bellyDetail },
];

const Baby3D = lazy(() => import('./Baby3D'));
const images = { ovulation, fertilization, implantation, embryo, 'fetus-early': early, 'fetus-late': late };

export default function PrenatalVision({ week }: { week: number }) {
  const { isBrazil } = useCountry();
  const pt = isBrazil;
  const [params, setParams] = useSearchParams();
  const [expanded, setExpanded] = useState(false);
  const [motion, setMotion] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => { setReducedMotion(preference.matches); if (preference.matches) setMotion(false); };
    sync();
    preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, []);
  const mode = params.get('baby-view') === '3d' ? '3d' : '5d';
  const selected = params.get('baby-phase') || prenatalPhaseForWeek(week);
  const phase = prenatalPhases.find(p => p.id === selected) || prenatalPhases.find(p => p.id === prenatalPhaseForWeek(week))!;
  const belly = bellyViews.find(view => view.id === params.get('baby-belly'));
  const title = belly ? (pt ? belly.title : belly.en) : (pt ? phase.title : phase.en);
  const image = belly?.image || images[phase.id];
  const update = (key: string, value?: string) => setParams(previous => {
    const next = new URLSearchParams(previous);
    if (key === 'baby-phase') next.delete('baby-belly');
    if (value) next.set(key, value); else next.delete(key);
    return next;
  }, { replace: true });
  const disclaimer = pt ? 'Ilustrações geradas por IA. Não são ultrassom, avaliação médica ou previsão da aparência do seu bebê. As imagens representam fases gerais, sem escala e sem validação anatômica clínica.' : 'AI-generated artwork. Not ultrasound, medical assessment or a prediction of your baby’s appearance. Images represent broad stages, without scale or clinically validated anatomy.';

  return <section aria-label={pt ? 'Evolução visual da gestação' : 'Visual pregnancy development'} className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-xs uppercase tracking-widest text-primary">{pt ? 'Da primeira célula ao bebê' : 'From the first cell to baby'}</p><h3 className="mt-1 text-xl font-semibold">{pt ? 'Uma jornada de transformação' : 'A journey of transformation'}</h3></div>
      <div className="flex gap-1 rounded-xl border border-primary/20 p-1" role="group" aria-label={pt ? 'Tipo de visualização' : 'View type'}>
        <Button size="sm" variant={mode === '5d' ? 'default' : 'ghost'} aria-pressed={mode === '5d'} onClick={() => update('baby-view', '5d')}>{pt ? 'Visão 5D HD' : '5D HD view'}</Button>
        <Button size="sm" variant={mode === '3d' ? 'default' : 'ghost'} aria-pressed={mode === '3d'} onClick={() => update('baby-view', '3d')}>{pt ? '3D interativo' : 'Interactive 3D'}</Button>
      </div>
    </div>
    {mode === '3d' ? <Suspense fallback={<div role="status" className="flex h-80 items-center justify-center"><Loader2 className="mr-2 h-5 w-5 animate-spin"/>{pt ? 'Carregando 3D…' : 'Loading 3D…'}</div>}><Baby3D week={week}/></Suspense> : <>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label={pt ? 'Fases principais' : 'Main stages'}>
        {prenatalPhases.map((item, index) => <Button key={item.id} variant={!belly && phase.id === item.id ? 'default' : 'outline'} className="h-auto min-h-11 justify-start gap-2 whitespace-normal px-3 py-2 text-left text-xs" aria-pressed={!belly && phase.id === item.id} onClick={() => update('baby-phase', item.id)}><span className="text-[10px] opacity-70">{String(index + 1).padStart(2, '0')}</span>{pt ? item.title : item.en}</Button>)}
      </div>
      <div className="space-y-2">
        <h4 className="text-sm font-semibold">{pt ? 'Dentro da barriga · Novas perspectivas' : 'Inside the belly · New perspectives'}</h4>
        <p className="text-xs leading-5 text-muted-foreground">{pt ? 'Vistas artísticas do bebê no contexto da barriga materna, sem correspondência exata com semanas ou tamanho real.' : 'Artistic views of baby within the maternal belly, not exact representations of weeks or actual size.'}</p>
        <div className="grid grid-cols-2 gap-2" role="group" aria-label={pt ? 'Perspectivas dentro da barriga' : 'Inside the belly perspectives'}>
          {bellyViews.map(view => <Button key={view.id} variant={belly?.id === view.id ? 'default' : 'outline'} aria-pressed={belly?.id === view.id} className="h-auto min-h-11 whitespace-normal text-xs" onClick={() => update('baby-belly', view.id)}>{pt ? view.title : view.en}</Button>)}
        </div>
      </div>
      <figure className="overflow-hidden rounded-2xl border border-primary/20 bg-background">
        <div className="relative mx-auto max-w-lg overflow-hidden">
          <img key={image.url} src={image.url} width={1817} height={2272} alt={pt ? `Ilustração artística: ${title}` : `Artistic illustration: ${title}`} className={`aspect-[4/5] max-h-[65dvh] w-full object-contain ${motion && !reducedMotion ? 'prenatal-art-motion' : ''}`} decoding="async"/>
          <Button variant="secondary" size="sm" className="absolute bottom-3 right-3 gap-2" onClick={() => setExpanded(true)}><Expand className="h-4 w-4"/>{pt ? 'Ampliar imagem' : 'Enlarge image'}</Button>
        </div>
        <figcaption className="space-y-2 border-t border-primary/15 p-4"><p className="text-xs text-primary">{pt ? 'Visão artística · Estilo 5D HD' : 'Artistic view · 5D HD style'}</p><h4 className="font-semibold">{title}</h4><p className="text-sm leading-6 text-muted-foreground">{belly ? (pt ? 'A transparência da barriga é um recurso visual para mostrar o bebê dentro do útero. Não representa uma janela real, exame ou posição individual do bebê.' : 'The transparent belly is a visual device showing baby within the uterus. It is not a real window, scan or individual fetal position.') : (pt ? phase.detail : phase.english)}</p></figcaption>
      </figure>
      <div className="space-y-2">
        <Button variant="outline" className="gap-2" aria-pressed={motion && !reducedMotion} disabled={reducedMotion} onClick={() => setMotion(value => !value)}>{motion ? <Pause className="h-4 w-4"/> : <Play className="h-4 w-4"/>}{pt ? (motion ? 'Pausar movimento' : 'Ativar movimento suave') : (motion ? 'Pause motion' : 'Enable gentle motion')}</Button>
        <p className="text-xs leading-5 text-muted-foreground">{pt ? (reducedMotion ? 'Movimento desativado conforme a preferência do seu aparelho.' : 'Animação leve da imagem, não um vídeo ou movimentos reais do bebê.') : (reducedMotion ? 'Motion disabled according to your device preference.' : 'Light image animation, not a video or actual fetal movements.')}</p>
      </div>
      {(params.has('baby-phase') || belly) && <Button variant="ghost" size="sm" className="whitespace-normal h-auto min-h-11" onClick={() => update('baby-phase')}>{pt ? 'Voltar à fase da semana selecionada' : 'Return to the selected week’s stage'}</Button>}
      <p className="text-xs leading-5 text-muted-foreground">{pt ? 'As semanas gestacionais são contadas desde o primeiro dia da última menstruação, antes da fecundação. Explorar estas fases não altera sua data ou semana selecionada.' : 'Gestational weeks are counted from the first day of the last period, before fertilization. Exploring these stages does not change your date or selected week.'}</p>
      <p className="flex gap-2 text-xs leading-5 text-muted-foreground"><Info className="mt-0.5 h-4 w-4 shrink-0"/>{disclaimer}</p>
      <a className="inline-block text-xs text-primary underline underline-offset-4" href="https://www.acog.org/womens-health/faqs/how-your-fetus-grows-during-pregnancy" target="_blank" rel="noopener noreferrer">{pt ? 'Fonte educativa: ACOG · Desenvolvimento da gestação' : 'Educational source: ACOG · Fetal development'}</a>
      <Dialog open={expanded} onOpenChange={setExpanded}><DialogContent className="max-h-[95dvh] w-[calc(100%-1rem)] max-w-3xl overflow-y-auto rounded-xl p-4"><DialogTitle className="pr-8">{title}</DialogTitle><DialogDescription>{pt ? 'Ilustração artística gerada por IA — não é ultrassom.' : 'AI-generated artistic illustration — not ultrasound.'}</DialogDescription><img src={image.url} alt={pt ? `Ilustração ampliada: ${title}` : `Enlarged illustration: ${title}`} width={1817} height={2272} className="max-h-[72dvh] w-full object-contain"/></DialogContent></Dialog>
    </>}
  </section>;
}