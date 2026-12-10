/// <reference types="npm:@types/react@18.3.1" />
import * as React from "npm:react@18.3.1"
import { Layout, P, Cta, Note, Code } from "./layout.tsx"
interface SignupEmailProps { siteName: string; siteUrl: string; recipient: string; confirmationUrl: string }
export const SignupEmail = ({ recipient, confirmationUrl }: SignupEmailProps) => (
  <Layout preview="Confirme seu e-mail e ative seus 7 dias grátis" title="Bem-vinda ao Mamãe Zen">
    <P>Que bom ter você aqui. Para proteger sua conta, confirme que o e-mail {recipient} é seu.</P>
    <P>Assim que confirmar, seus 7 dias grátis com acesso completo começam.</P>
    <Cta href={confirmationUrl}>Confirmar meu e-mail</Cta>
    <Note>Se você não criou uma conta, pode ignorar esta mensagem.</Note>
  </Layout>
)
export default SignupEmail
