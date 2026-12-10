import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { z } from 'npm:zod@3.23.8'
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts'

const Body = z.object({ orderId: z.string().uuid() })
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const auth = req.headers.get('Authorization') ?? ''
    const url = Deno.env.get('SUPABASE_URL')!
    const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } })
    const { data: u } = await userClient.auth.getUser()
    if (!u?.user) return json({ error: 'unauthorized' }, 401)
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const { data: isAdmin } = await admin.rpc('has_role', { _user_id: u.user.id, _role: 'admin' })
    if (!isAdmin) return json({ error: 'forbidden' }, 403)

    const parsed = Body.safeParse(await req.json().catch(() => ({})))
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400)

    const { data: o } = await admin.from('pix_orders').select('*').eq('id', parsed.data.orderId).maybeSingle()
    if (!o) return json({ error: 'order not found' }, 404)
    if (o.status !== 'aprovado' || !o.license_key) return json({ error: 'order not approved' }, 400)

    const result = await sendTemplateEmail('license-key', o.customer_email, {
      templateData: {
        name: o.customer_name,
        planLabel: o.plan === 'anual' ? 'Plano Anual · 360 dias' : 'Plano Mensal · 30 dias',
        amount: `R$ ${Number(o.amount).toFixed(2).replace('.', ',')}`,
        licenseKey: o.license_key,
      },
      idempotencyKey: `license-key-${o.id}`,
    })
    return json(result)
  } catch (e) {
    console.error('send-license-email error', e)
    return json({ error: 'send failed' }, 500)
  }
})
