/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Hr, Html, Img, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'

export const BRAND = { pink: '#E6007E', ink: '#111114', muted: '#5B5B66', soft: '#FFF0F7', url: 'https://mamaezen.app' }
export const LOGO_URL = 'https://mamaezen.app/email-logo.png'

export const Layout = ({ preview, title, children }: { preview: string; title: string; children: React.ReactNode }) => (
  <Html lang="pt-BR" dir="ltr">
    <Head />
    <Preview>{preview}</Preview>
    <Body style={main}>
      <Container style={card}>
        <Section style={band}>
          <Img src={LOGO_URL} width="64" height="64" alt="Mamãe Zen" style={{ margin: '0 auto', borderRadius: '16px' }} />
          <Text style={brand}>Mamãe Zen</Text>
        </Section>
        <Section style={{ padding: '28px 28px 8px' }}>
          <Heading style={h1}>{title}</Heading>
          {children}
        </Section>
        <Hr style={{ borderColor: '#EEE', margin: '24px 28px 0' }} />
        <Text style={footer}>
          Mamãe Zen · Apoio e informação para mães, todos os dias.<br />
          Conteúdo educativo. Não substitui orientação médica profissional.<br />
          mamaezen.app
        </Text>
      </Container>
    </Body>
  </Html>
)

export const P = ({ children }: { children: React.ReactNode }) => <Text style={text}>{children}</Text>
export const Cta = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Section style={{ textAlign: 'center', margin: '8px 0 20px' }}>
    <Button href={href} style={button}>{children}</Button>
  </Section>
)
export const Note = ({ children }: { children: React.ReactNode }) => <Text style={note}>{children}</Text>
export const Code = ({ children }: { children: React.ReactNode }) => <Text style={code}>{children}</Text>

const main = { backgroundColor: '#ffffff', fontFamily: 'Helvetica, Arial, sans-serif', padding: '24px 0' }
const card = { maxWidth: '560px', margin: '0 auto', border: '1px solid #F1E3EA', borderRadius: '20px', overflow: 'hidden' as const }
const band = { backgroundColor: BRAND.ink, padding: '28px 20px 18px', textAlign: 'center' as const, borderBottom: `4px solid ${BRAND.pink}` }
const brand = { color: '#ffffff', fontSize: '18px', fontWeight: 'bold' as const, margin: '12px 0 0', letterSpacing: '0.5px' }
const h1 = { fontSize: '22px', fontWeight: 'bold' as const, color: BRAND.ink, margin: '0 0 16px' }
const text = { fontSize: '15px', color: BRAND.muted, lineHeight: '1.6', margin: '0 0 18px' }
const button = { backgroundColor: BRAND.pink, color: '#ffffff', fontSize: '15px', fontWeight: 'bold' as const, borderRadius: '999px', padding: '14px 28px', textDecoration: 'none' }
const note = { fontSize: '13px', color: '#8A8A94', lineHeight: '1.5', margin: '0 0 8px' }
const code = { fontSize: '30px', fontWeight: 'bold' as const, letterSpacing: '8px', color: BRAND.pink, backgroundColor: BRAND.soft, borderRadius: '14px', padding: '16px', textAlign: 'center' as const, margin: '0 0 20px' }
const footer = { fontSize: '12px', color: '#9A9AA3', lineHeight: '1.6', textAlign: 'center' as const, padding: '16px 28px 24px', margin: 0 }
