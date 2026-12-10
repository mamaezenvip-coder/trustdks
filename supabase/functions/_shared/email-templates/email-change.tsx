/// <reference types="npm:@types/react@18.3.1" />
import * as React from "npm:react@18.3.1"
import { Layout, P, Cta, Note, Code } from "./layout.tsx"
interface EmailChangeEmailProps { siteName: string; oldEmail: string; email: string; newEmail: string; confirmationUrl: string }
export const EmailChangeEmail = ({ oldEmail, newEmail, confirmationUrl }: EmailChangeEmailProps) => (
  <Layout preview="Confirme a troca do seu e-mail" title="Confirme seu novo e-mail">
    <P>Recebemos um pedido para trocar o e-mail da sua conta de {oldEmail || 'seu e-mail atual'} para {newEmail || 'um novo endereço'}.</P>
    <Cta href={confirmationUrl}>Confirmar troca</Cta>
    <Note>Se você não pediu esta troca, proteja sua conta trocando sua senha agora.</Note>
  </Layout>
)
export default EmailChangeEmail
