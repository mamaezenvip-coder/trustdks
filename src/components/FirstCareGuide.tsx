import { HeartPulse, Phone, Thermometer, Wind, ExternalLink, TriangleAlert } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { useCountry } from '@/contexts/CountryContext';

export default function FirstCareGuide() {
  const { isUSA } = useCountry();
  const number = isUSA ? '911' : '192';
  const steps = isUSA ? [
    ['Call for help', 'If the baby cannot breathe, cry or cough effectively, ask someone to call 911. If alone with a phone, use speakerphone and follow the dispatcher’s instructions.'],
    ['Up to 5 back blows', 'For a conscious baby under 1 year: support the head and jaw, face down along your forearm supported on your thigh, with the head lower than the body. Give firm blows between the shoulder blades, checking after each one.'],
    ['Up to 5 chest thrusts', 'If the blockage remains, turn the baby face up, supporting the head lower than the body. Place two fingers in the center of the chest, just below the nipple line, and give up to 5 sharp chest thrusts, checking after each one.'],
    ['Reassess', 'Alternate back blows and chest thrusts while the baby is conscious and still choking. Stop when breathing returns. If the baby becomes unresponsive, place them on a firm, flat surface and follow the dispatcher’s CPR instructions immediately.'],
  ] : [
    ['Peça ajuda', 'Se o bebê não consegue respirar, chorar ou tossir de forma eficaz, peça para alguém ligar 192. Se estiver sozinha com um telefone, use o viva-voz e siga as instruções do atendente.'],
    ['Até 5 golpes nas costas', 'Para bebê consciente com menos de 1 ano: apoie a cabeça e a mandíbula, de bruços sobre seu antebraço apoiado na coxa, com a cabeça abaixo do corpo. Dê golpes firmes entre as escápulas, verificando após cada um se desengasgou.'],
    ['Até 5 compressões no tórax', 'Se continuar engasgado, vire o bebê de barriga para cima, apoiando a cabeça abaixo do corpo. Posicione dois dedos no centro do peito, logo abaixo da linha dos mamilos, e faça até 5 compressões rápidas, verificando após cada uma.'],
    ['Reavalie', 'Alterne os golpes e as compressões enquanto o bebê estiver consciente e engasgado. Pare quando voltar a respirar. Se ficar inconsciente, coloque-o em uma superfície firme e plana e siga imediatamente as instruções de reanimação do atendente do 192.'],
  ];
  return <section aria-label={isUSA ? 'First care' : 'Primeiros cuidados'} className="mb-6 border-y border-primary/25 py-5 space-y-4">
    <header className="flex items-start gap-3"><HeartPulse className="w-6 h-6 text-primary shrink-0"/><div><h2 className="text-lg font-semibold">{isUSA ? 'First care' : 'Primeiros cuidados'}</h2><p className="text-xs text-muted-foreground leading-5 mt-1">{isUSA ? 'Recognize warning signs and seek help.' : 'Reconheça sinais de alerta e saiba quando buscar ajuda.'}</p></div></header>
    <Button asChild variant="outline" className="w-full min-h-11 border-primary/40"><a href={`tel:${number}`}><Phone className="w-4 h-4"/>{isUSA ? 'Medical emergency · 911' : 'Emergência médica · SAMU 192'}</a></Button>
    <Accordion type="single" collapsible>
      <AccordionItem value="choking" className="border-primary/20">
        <AccordionTrigger className="gap-3 text-left"><span className="flex items-center gap-2"><Wind className="w-4 h-4 text-primary"/>{isUSA ? 'Choking · Baby under 1 year' : 'Engasgo · Bebê com menos de 1 ano'}</span></AccordionTrigger>
        <AccordionContent className="space-y-4 leading-6">
          <p className="text-muted-foreground">{isUSA ? 'If the baby is coughing strongly, crying or breathing, allow them to cough and watch closely. Do not perform these maneuvers while the cough is effective.' : 'Se o bebê tosse com força, chora ou respira, deixe-o tossir e observe de perto. Não faça as manobras enquanto a tosse for eficaz.'}</p>
          <ol className="space-y-4">{steps.map(([title, description], index) => <li key={title} className="flex gap-3"><span className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 text-xs font-semibold" aria-hidden="true">{index + 1}</span><div><h3 className="font-semibold">{title}</h3><p className="mt-1 text-muted-foreground">{description}</p></div></li>)}</ol>
          <p className="flex gap-2 border-l-2 border-primary pl-3"><TriangleAlert className="w-4 h-4 shrink-0 mt-1 text-primary"/>{isUSA ? 'Never shake the baby, perform abdominal thrusts or put your fingers blindly into the mouth. Seek medical evaluation after a severe choking episode.' : 'Não sacuda o bebê, não faça compressões na barriga e não coloque os dedos às cegas na boca. Procure avaliação médica após um engasgo grave.'}</p>
          <Button asChild variant="link" className="h-auto p-0 whitespace-normal text-left"><a href="https://www.redcross.org.uk/first-aid/learn-first-aid-for-babies-and-children/choking-baby" target="_blank" rel="noopener noreferrer">{isUSA ? 'Source and demonstration · British Red Cross' : 'Fonte e demonstração · Cruz Vermelha Britânica'}<ExternalLink className="w-3 h-3 shrink-0"/></a></Button>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="fever" className="border-primary/20">
        <AccordionTrigger className="gap-3 text-left"><span className="flex items-center gap-2"><Thermometer className="w-4 h-4 text-primary"/>{isUSA ? 'Fever · What to watch for' : 'Febre · O que observar'}</span></AccordionTrigger>
        <AccordionContent className="space-y-4 leading-6">
          <p className="font-semibold">{isUSA ? 'Baby under 3 months with a temperature of 38°C (100.4°F) or higher: seek medical care immediately.' : 'Bebê com menos de 3 meses e temperatura de 38 °C ou mais: procure atendimento médico imediatamente.'}</p>
          <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
            <li>{isUSA ? 'Use a digital thermometer according to its instructions. Note the temperature, measurement method and time.' : 'Use um termômetro digital conforme as instruções. Anote a temperatura, o local da medição e o horário.'}</li>
            <li>{isUSA ? 'Offer breastfeeds or usual feeds more often. Avoid excessive clothes and blankets.' : 'Ofereça o peito ou a alimentação habitual com mais frequência. Evite excesso de roupas e cobertores.'}</li>
            <li>{isUSA ? 'Do not use cold baths or alcohol rubs. Do not give medication without age-appropriate professional advice; doses depend on the product and the child.' : 'Não use banho frio nem álcool na pele. Não dê medicamentos sem orientação profissional adequada à idade; a dose depende do produto e da criança.'}</li>
          </ul>
          <p className="border-l-2 border-primary pl-3">{isUSA ? 'At any age: difficulty breathing, blue skin, seizure, hard to wake, rash that does not fade when pressed or signs of dehydration need urgent care. Call 911 for severe symptoms.' : 'Em qualquer idade: dificuldade para respirar, pele arroxeada, convulsão, dificuldade para acordar, manchas que não desaparecem à pressão ou sinais de desidratação exigem atendimento urgente. Em sinais graves, ligue 192.'}</p>
          <Button asChild variant="link" className="h-auto p-0"><a href="https://www.healthiertogether.nhs.uk/new-parent-and-baby/fever" target="_blank" rel="noopener noreferrer">{isUSA ? 'Source · NHS Healthier Together' : 'Fonte · NHS Healthier Together'}<ExternalLink className="w-3 h-3"/></a></Button>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
    <p className="text-xs text-muted-foreground leading-5">{isUSA ? 'Educational guidance, not a diagnosis or a substitute for first-aid training. Do not delay emergency care to read this guide.' : 'Orientações educativas, sem diagnóstico; não substituem treinamento em primeiros socorros. Não adie o socorro para ler este guia.'}</p>
  </section>;
}