/// <reference types="npm:@types/react@18.3.1" />
import * as React from "npm:react@18.3.1"
import { Layout, P, Cta, Note, Code } from "./layout.tsx"
interface MagicLinkEmailProps { siteName: string; confirmationUrl: string }
export const MagicLinkEmail = ({ confirmationUrl }: MagicLinkEmailProps) => (
  <Layout preview="Seu link de acesso ao Mamãe Zen" title="Seu link de acesso">
    <P>Toque no botão abaixo para entrar na sua conta. O link expira em pouco tempo.</P>
    <Cta href={confirmationUrl}>Entrar no Mamãe Zen</Cta>
    <Note>Se você não pediu este acesso, pode ignorar esta mensagem.</Note>
  </Layout>
)
export default MagicLinkEmail
