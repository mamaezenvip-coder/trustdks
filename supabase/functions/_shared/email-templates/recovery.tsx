/// <reference types="npm:@types/react@18.3.1" />
import * as React from "npm:react@18.3.1"
import { Layout, P, Cta, Note, Code } from "./layout.tsx"
interface RecoveryEmailProps { siteName: string; confirmationUrl: string }
export const RecoveryEmail = ({ confirmationUrl }: RecoveryEmailProps) => (
  <Layout preview="Redefina sua senha do Mamãe Zen" title="Redefinir sua senha">
    <P>Recebemos um pedido para trocar a senha da sua conta. Toque no botão para criar uma nova.</P>
    <Cta href={confirmationUrl}>Criar nova senha</Cta>
    <Note>Se você não pediu a troca, ignore este e-mail. Sua senha atual continua valendo.</Note>
  </Layout>
)
export default RecoveryEmail
