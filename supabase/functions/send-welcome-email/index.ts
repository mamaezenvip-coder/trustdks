import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { z } from 'npm:zod@3.23.8';
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts';
import { GUIDE_URL } from '../_shared/transactional-email-templates/google-welcome.tsx';
import { canSendGoogleWelcome, googleWelcomeKey } from '../_shared/google-welcome-policy.ts';

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  try {
    const authorization = req.headers.get('Authorization') || '';
    if (!authorization.startsWith('Bearer ')) return json({ error: 'unauthorized' }, 401);
    const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: authorization } } });
    const { data: { user }, error } = await client.auth.getUser();
    if (error || !user) return json({ error: 'unauthorized' }, 401);
    const body = z.object({}).strict().safeParse(await req.json().catch(() => null));
    if (!body.success) return json({ error: 'invalid_body' }, 400);
    if (!canSendGoogleWelcome(user)) return json({ sent: false, reason: 'not_google_account' });

    const { data: activation } = await client.from('key_activations').select('expires_at, source, status').eq('user_id', user.id).eq('source', 'trial').eq('status', 'active').order('expires_at', { ascending: false }).limit(1).maybeSingle();
    const trialDays = activation ? Math.max(0, Math.ceil((Date.parse(activation.expires_at) - Date.now()) / 86400000)) : 0;
    const response = await fetch(GUIDE_URL, { signal: AbortSignal.timeout(10000) });
    if (!response.ok || !response.headers.get('content-type')?.includes('application/pdf')) throw new Error('guide_unavailable');
    const pdf = new Uint8Array(await response.arrayBuffer());
    if (pdf.length > 7000000 || new TextDecoder().decode(pdf.subarray(0, 5)) !== '%PDF-') throw new Error('invalid_guide');
    const result = await sendTemplateEmail('google-welcome', user.email!, {
      templateData: { name: String(user.user_metadata?.full_name || user.user_metadata?.name || '').slice(0, 80), trialDays },
      idempotencyKey: googleWelcomeKey(user.id),
      attachments: [{ filename: 'guia-visual-mamae-zen.pdf', content: pdf, content_type: 'application/pdf' }],
    });
    return json(result);
  } catch {
    console.error('Google welcome could not be sent; sign-in is unaffected.');
    return json({ error: 'welcome_unavailable' }, 503);
  }
});