import logo from '@/assets/mamae-zen-logo.png';

const steps = [
  ['Abra o menu do Safari', 'Com mamaezen.app aberto no Safari, toque no menu ao lado do endereço. Em outras versões, Compartilhar já aparece na barra.'],
  ['Toque em Compartilhar', 'Escolha o quadrado com a seta para cima no menu do Safari.'],
  ['Veja mais opções', 'Toque em Ver Mais ou deslize a lista para cima para encontrar as opções abaixo.'],
  ['Escolha Adicionar à Tela de Início', 'Essa opção cria o ícone do Mamãe Zen no seu iPhone.'],
  ['Confirme em Adicionar', 'Se aparecer “Abrir como app web”, deixe ativado. Toque em Adicionar no canto superior direito.'],
];

// Source-drawn illustrations preserve readable labels at every size without private screenshot data.
function Illustration({ step }: { step: number }) {
  const highlight = { fill: 'hsl(var(--primary) / .12)', stroke: 'hsl(var(--primary))', strokeWidth: 2 };
  return <svg viewBox="0 0 340 220" role="img" aria-label={`Ilustração do passo ${step + 1}: ${steps[step][0]}`} className="w-full rounded-xl bg-background text-foreground" style={{ fontFamily: 'system-ui, sans-serif' }}>
    <rect x="12" y="12" width="316" height="196" rx="24" fill="hsl(var(--card))" stroke="hsl(var(--border) / .5)" />
    {step === 0 && <>
      <image href={logo} x="140" y="35" width="60" height="60" />
      <text x="170" y="127" textAnchor="middle" fill="currentColor" fontSize="18">Mamãe Zen</text>
      <rect x="30" y="150" width="280" height="44" rx="22" fill="hsl(var(--muted))" />
      <rect x="35" y="153" width="43" height="38" rx="12" {...highlight} />
      <path d="M48 165h18m-18 7h18m-18 7h18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <text x="175" y="178" textAnchor="middle" fill="currentColor" fontSize="16">mamaezen.app</text>
      <path d="M57 140v-22m-6 16 6 6 6-6" fill="none" stroke="hsl(var(--primary))" strokeWidth="3" />
    </>}
    {step === 1 && <>
      <text x="170" y="50" textAnchor="middle" fill="currentColor" fontSize="13">MENU DO SAFARI</text>
      <rect x="28" y="78" width="284" height="57" rx="12" {...highlight} />
      <path d="M45 107v14h22v-14 M56 113V92 M49 99l7-7 7 7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="84" y="112" fill="currentColor" fontSize="18">Compartilhar</text>
      <text x="43" y="164" fill="hsl(var(--muted-foreground))" fontSize="15">Adicionar a Favoritos</text>
      <text x="43" y="192" fill="hsl(var(--muted-foreground))" fontSize="15">Buscar na Página</text>
    </>}
    {step === 2 && <>
      <image href={logo} x="32" y="31" width="42" height="42" />
      <text x="86" y="49" fill="currentColor" fontSize="16">Mamãe Zen</text>
      <text x="86" y="69" fill="hsl(var(--muted-foreground))" fontSize="13">mamaezen.app</text>
      <text x="40" y="110" fill="hsl(var(--muted-foreground))" fontSize="13">Opções de compartilhamento</text>
      {[65, 135, 205].map(x => <circle key={x} cx={x} cy="151" r="19" fill="hsl(var(--muted))" />)}
      <rect x="246" y="124" width="65" height="70" rx="12" {...highlight} />
      <path d="m268 147 10 10 10-10" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <text x="278" y="181" textAnchor="middle" fill="currentColor" fontSize="12">Ver Mais</text>
    </>}
    {step === 3 && <>
      <text x="36" y="49" fill="hsl(var(--muted-foreground))" fontSize="15">Adicionar a Favoritos</text>
      <text x="36" y="87" fill="hsl(var(--muted-foreground))" fontSize="15">Adicionar à Nota Rápida</text>
      <text x="36" y="125" fill="hsl(var(--muted-foreground))" fontSize="15">Buscar na Página</text>
      <rect x="25" y="144" width="290" height="51" rx="12" {...highlight} />
      <rect x="38" y="159" width="20" height="20" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M48 163v12m-6-6h12" stroke="currentColor" strokeWidth="2" />
      <text x="69" y="174" fill="currentColor" fontSize="14">Adicionar à Tela de Início</text>
    </>}
    {step === 4 && <>
      <text x="32" y="49" fill="currentColor" fontSize="14">Tela de Início</text>
      <rect x="212" y="25" width="105" height="39" rx="19" {...highlight} />
      <text x="264" y="50" textAnchor="middle" fill="currentColor" fontSize="15" fontWeight="600">Adicionar</text>
      <image href={logo} x="33" y="87" width="55" height="55" />
      <text x="103" y="108" fill="currentColor" fontSize="19">Mamãe Zen</text>
      <text x="103" y="132" fill="hsl(var(--muted-foreground))" fontSize="13">mamaezen.app</text>
      <text x="32" y="179" fill="currentColor" fontSize="15">Abrir como app web</text>
      <rect x="254" y="159" width="51" height="29" rx="14" fill="hsl(var(--primary))" />
      <circle cx="290" cy="173.5" r="11" fill="hsl(var(--primary-foreground))" />
    </>}
  </svg>;
}

export default function IphoneInstallGuide() {
  return <div className="mt-6">
    <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm leading-6">
      <strong>Abriu pelo e-mail, WhatsApp ou Instagram?</strong>
      <p className="mt-1 text-muted-foreground">Primeiro, abra este link no Safari. Procure “Abrir no navegador” no menu do aplicativo. Depois siga as imagens abaixo.</p>
    </div>
    <ol className="mt-6 grid gap-5 sm:grid-cols-2">
      {steps.map(([title, description], index) => <li key={title} className="min-w-0 rounded-2xl border border-border/30 bg-background/50 p-3">
        <Illustration step={index} />
        <div className="mt-4 flex items-start gap-3 px-1">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">{index + 1}</span>
          <div><h3 className="text-base font-semibold leading-6">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p></div>
        </div>
      </li>)}
    </ol>
    <div className="mt-5 flex items-center gap-4 rounded-xl border border-primary/25 bg-primary/5 p-4">
      <img src={logo} alt="Ícone Mamãe Zen na tela inicial" className="h-14 w-14 shrink-0 rounded-xl object-contain" />
      <div><p className="font-semibold">Pronto: procure este ícone</p><p className="mt-1 text-sm leading-6 text-muted-foreground">Na tela inicial do iPhone, toque em Mamãe Zen para abrir o aplicativo.</p></div>
    </div>
    <p className="mt-4 text-xs leading-5 text-muted-foreground">Ilustrações explicativas. A posição dos botões pode mudar conforme a versão do iOS.</p>
  </div>;
}
