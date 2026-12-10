/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Section, Text } from 'npm:@react-email/components@0.0.22'
import { Layout, P, Cta, Note, BRAND } from '../email-templates/layout.tsx'
import type { TemplateEntry } from './registry.ts'

interface Props { name?: string; planLabel?: string; amount?: string; licenseKey?: string }

const LicenseKeyEmail = ({ name, planLabel, amount, licenseKey }: Props) => (
  <Layout preview="Pagamento confirmado: sua chave de acesso ao Mamãe Zen" title="Pagamento confirmado">
    <P>{name ? `Olá, ${name}!` : 'Olá!'} Recebemos seu pagamento e seu acesso Premium ao Mamãe Zen já está liberado.</P>
    <Section style={summary}>
      <Text style={row}><strong>Plano:</strong> {planLabel || 'Premium'}</Text>
      {amount ? <Text style={row}><strong>Valor:</strong> {amount}</Text> : null}
    </Section>
    <Text style={label}>Sua chave de ativação</Text>
    <Text style={keyBox}>{licenseKey || '—'}</Text>
    <P>Para ativar: abra o app, toque em "Já possui uma chave? Ativar acesso" e cole a chave acima.</P>
    <Cta href={`${BRAND.url}/login?access=license`}>Ativar meu acesso</Cta>
    <Note>Guarde este e-mail. A chave é pessoal e vale para uma conta.</Note>
    <Note>Obrigada por confiar no Mamãe Zen.</Note>
  </Layout>
)

export const template = {
  component: LicenseKeyEmail,
  subject: 'Pagamento confirmado: sua chave do Mamãe Zen',
  displayName: 'Chave de licença (Pix aprovado)',
  previewData: { name: 'Maria', planLabel: 'Plano Anual · 360 dias', amount: 'R$ 29,90', licenseKey: 'XXXXX-XXXXX-XXXXX' },
} satisfies TemplateEntry

const summary = { backgroundColor: BRAND.soft, borderRadius: '14px', padding: '12px 16px', margin: '0 0 18px' }
const row = { fontSize: '14px', color: BRAND.ink, margin: '4px 0' }
const label = { fontSize: '12px', color: BRAND.muted, textTransform: 'uppercase' as const, letterSpacing: '1px', margin: '0 0 6px', textAlign: 'center' as const }
const keyBox = { fontSize: '18px', fontWeight: 'bold' as const, fontFamily: 'Courier, monospace', letterSpacing: '1px', color: BRAND.pink, backgroundColor: BRAND.soft, border: `1px dashed ${BRAND.pink}`, borderRadius: '14px', padding: '14px', textAlign: 'center' as const, margin: '0 0 20px', wordBreak: 'break-all' as const }
