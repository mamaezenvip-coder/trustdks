/// <reference types="npm:@types/react@18.3.1" />
import * as React from "npm:react@18.3.1"
import { Layout, P, Cta, Note, Code } from "./layout.tsx"
interface ReauthenticationEmailProps { token: string }
export const ReauthenticationEmail = ({ token }: ReauthenticationEmailProps) => (
  <Layout preview="Seu código de verificação" title="Seu código de verificação">
    <P>Use o código abaixo para confirmar que é você:</P>
    <Code>{token}</Code>
    <Note>O código expira em pouco tempo. Se não foi você, ignore esta mensagem.</Note>
  </Layout>
)
export default ReauthenticationEmail
