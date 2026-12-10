/// <reference types="npm:@types/react@18.3.1" />
import * as React from "npm:react@18.3.1"
import { Layout, P, Cta, Note, Code } from "./layout.tsx"
interface InviteEmailProps { siteName: string; siteUrl: string; confirmationUrl: string }
export const InviteEmail = ({ confirmationUrl }: InviteEmailProps) => (
  <Layout preview="Você recebeu um convite para o Mamãe Zen" title="Você foi convidada">
    <P>Você recebeu um convite para usar o Mamãe Zen: hospitais próximos com um toque, guia de cuidados, sons para o bebê e muito mais.</P>
    <Cta href={confirmationUrl}>Aceitar convite</Cta>
    <Note>Se não esperava este convite, pode ignorar esta mensagem.</Note>
  </Layout>
)
export default InviteEmail
