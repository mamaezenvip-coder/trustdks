import * as React from 'npm:react@18.3.1';
import { Section, Text, Button } from 'npm:@react-email/components@0.0.22';
import { Layout, P, Cta, Note, BRAND } from '../email-templates/layout.tsx';
import type { TemplateEntry } from './registry.ts';

export const GUIDE_URL = 'https://mamaezen.app/__l5e/assets-v1/178b1d8e-f437-4341-8ae8-fa73d150bc49/guia-visual-mamae-zen.pdf';

const GoogleWelcome = ({ name, trialDays }: { name?: string; trialDays?: number }) => (
  <Layout preview="Sua conta está pronta. Veja como instalar o app e receba seu guia visual de cuidados." title="Seu primeiro passo com o Mamãe Zen">
    <P>{name ? `Olá, ${name}!` : 'Olá!'} Sua conta foi conectada com o Google. Seja bem-vinda ao Mamãe Zen.</P>
    {trialDays && trialDays > 0 ? <Section style={{ backgroundColor: BRAND.soft, padding: '14px 18px', borderRadius: '12px', marginBottom: '20px' }}><Text style={{ color: BRAND.ink, fontSize: '14px', lineHeight: '1.6', margin: 0 }}>Seu período gratuito está ativo: <strong>{trialDays} {trialDays === 1 ? 'dia restante' : 'dias restantes'}</strong>. Consulte o prazo atualizado dentro do aplicativo.</Text></Section> : null}
    <P>Deixe o Mamãe Zen na tela inicial do celular para voltar com facilidade. O botão abaixo abre as instruções e, quando disponível, a confirmação de instalação do navegador.</P>
    <Cta href={`${BRAND.url}/instalar`}>Instalar Mamãe Zen no celular</Cta>
    <Section style={{ border: '1px solid #F1E3EA', borderRadius: '14px', padding: '20px', marginBottom: '20px' }}>
      <Text style={{ color: BRAND.pink, fontSize: '11px', letterSpacing: '1px', margin: '0 0 8px' }}>SEU GUIA VISUAL DE BOAS-VINDAS</Text>
      <Text style={{ color: BRAND.ink, fontSize: '18px', fontWeight: 'bold', margin: '0 0 12px', lineHeight: '1.4' }}>Pequenos passos. Mais clareza para cuidar.</Text>
      <P>Um PDF ilustrado com instalação no Android e iPhone, sono seguro, primeiros cuidados e sinais para procurar ajuda. Pronto para salvar, sem informar dados da criança.</P>
      <Button href={GUIDE_URL} style={{ color: BRAND.pink, border: `1px solid ${BRAND.pink}`, borderRadius: '10px', padding: '12px 18px', fontSize: '14px', fontWeight: 'bold', textDecoration: 'none' }}>Baixar meu guia em PDF</Button>
    </Section>
    <Note>O guia também está anexado a este e-mail. Guarde-o para consultar e compartilhar com quem cuida do bebê.</Note>
    <Note>Não precisa responder com dados pessoais. Em uma emergência, procure atendimento; não espere uma resposta do chat.</Note>
  </Layout>
);

export const template = {
  component: GoogleWelcome,
  subject: 'Bem-vinda ao Mamãe Zen: seu app e seu guia visual',
  displayName: 'Boas-vindas Google + guia visual',
  previewData: { name: 'Maria', trialDays: 7 },
} satisfies TemplateEntry;