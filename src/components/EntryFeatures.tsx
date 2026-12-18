import { MapPin, Music, HeartPulse, CalendarDays, ArrowRight, Check } from 'lucide-react';
import emergency from '@/assets/entry-emergency.webp.asset.json';
import music from '@/assets/entry-music.webp.asset.json';
import care from '@/assets/entry-care.webp.asset.json';
import routine from '@/assets/entry-routine.webp.asset.json';

const features = [
  {
    icon: MapPin, label: '01 / SEGURANÇA E EMERGÊNCIA', title: 'Na hora da dúvida, saiba onde buscar atendimento.',
    description: 'Com um clique, inicie a busca de hospitais, UPAs e prontos-socorros próximos. Veja as unidades encontradas, consulte os telefones disponíveis e escolha como chegar: GPS, Uber ou 99.',
    points: ['Busca a partir da sua localização', 'Telefones e opções de rota em um só lugar'],
    note: 'Requer internet e permissão de localização. Resultados dependem dos dados do mapa; confirme o atendimento da unidade. Em uma emergência, ligue 192.',
    image: emergency, alt: 'Tela real da busca de unidades de saúde do Mamãe Zen',
  },
  {
    icon: Music, label: '02 / DIVERSÃO E MOMENTOS DE CALMA', title: 'Uma trilha para os momentos de vocês.',
    description: 'Explore as seis faixas da biblioteca e pesquise músicas e vídeos no YouTube: cantigas de roda, canções de ninar e conteúdos como Galinha Pintadinha e Patati Patatá. Escolha o que combina com o momento e acompanhe seu pequeno.',
    points: ['Biblioteca organizada de sons relaxantes', 'Busca de músicas e vídeos em um só player'],
    note: 'Os conteúdos vêm do YouTube e dependem de internet e disponibilidade. Anúncios e reprodução com a tela bloqueada seguem as condições do YouTube e do aparelho.',
    image: music, alt: 'Tela real das seis faixas de sons relaxantes do Mamãe Zen',
  },
  {
    icon: HeartPulse, label: '03 / INFORMAÇÃO E PRIMEIROS CUIDADOS', title: 'Entenda o que observar. Saiba quando pedir ajuda.',
    description: 'Consulte orientações educativas sobre febre, cólicas, engasgo e cuidados do dia a dia, informações sobre medicamentos e o guia do autismo. Organize suas dúvidas para conversar melhor com os profissionais que acompanham sua criança.',
    points: ['Primeiros cuidados com fontes para consultar', 'Guia do autismo e informação sobre medicamentos'],
    note: 'Conteúdo educativo: não faz diagnóstico, não prescreve e não substitui uma consulta ou treinamento em primeiros socorros.',
    image: care, alt: 'Tela real das orientações de primeiros cuidados do Mamãe Zen',
  },
  {
    icon: CalendarDays, label: '04 / GRAVIDEZ E ROTINA', title: 'Menos coisas para guardar de cabeça.',
    description: 'Acompanhe a gravidez semana a semana, registre mamadas e sono e organize os compromissos na agenda. Tenha também guias práticos e e-books para consultar no seu ritmo, da espera pelo bebê ao dia a dia com ele.',
    points: ['Acompanhamento da gravidez e agenda de rotina', 'Registros de sono e mamadas, guias e e-books'],
    note: 'Use os registros como apoio à sua organização e às conversas com quem cuida da sua família.',
    image: routine, alt: 'Tela real da ferramenta de acompanhamento do sono do Mamãe Zen',
  },
];

export default function EntryFeatures() {
  return <section id="platform-features" aria-labelledby="features-title" className="py-12 sm:py-16">
    <div className="max-w-2xl mb-8 sm:mb-12">
      <p className="text-xs font-semibold tracking-[0.16em] text-primary mb-3">O QUE VOCÊ ENCONTRA AQUI</p>
      <h2 id="features-title" className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">Não é só ter mais funções.<br/><span className="text-muted-foreground">É saber para que cada uma serve.</span></h2>
      <p className="mt-4 text-muted-foreground leading-7">Do cuidado à brincadeira, veja como as ferramentas do Mamãe Zen podem fazer parte da sua rotina.</p>
    </div>
    <div className="space-y-6">
      {features.map(({icon: Icon, label, title, description, points, note, image, alt}, index) => <article key={label} className="rounded-2xl border border-border bg-card overflow-hidden grid md:grid-cols-2">
        <div className={`p-6 sm:p-9 flex flex-col justify-center ${index % 2 ? 'md:order-2' : ''}`}>
          <div className="flex items-center gap-3 mb-5"><Icon className="w-5 h-5 text-primary shrink-0"/><p className="text-[10px] sm:text-xs font-semibold tracking-[0.1em] text-primary">{label}</p></div>
          <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight leading-tight">{title}</h3>
          <p className="text-sm sm:text-base text-muted-foreground leading-7 mt-4">{description}</p>
          <ul className="space-y-3 mt-5">{points.map(point => <li key={point} className="flex gap-2.5 text-sm leading-6"><Check className="w-4 h-4 text-primary shrink-0 mt-1"/>{point}</li>)}</ul>
          <p className="mt-5 text-xs leading-5 text-muted-foreground border-t border-border pt-4">{note}</p>
        </div>
        <figure className="bg-background p-6 sm:p-9 flex flex-col items-center justify-center border-t md:border-t-0 border-border">
          <div className="w-full max-w-[330px] h-[340px] sm:h-[400px] overflow-hidden rounded-xl border border-primary/25 bg-card">
            <img src={image.url} alt={alt} loading="lazy" width="716" height="1000" className="w-full h-full object-contain object-top"/>
          </div>
          <figcaption className="mt-4 flex gap-2 items-center text-[11px] text-muted-foreground"><ArrowRight className="w-3 h-3 text-primary"/>Captura real do aplicativo · imagem demonstrativa</figcaption>
        </figure>
      </article>)}
    </div>
  </section>;
}