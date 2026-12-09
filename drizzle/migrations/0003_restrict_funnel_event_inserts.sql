DROP POLICY IF EXISTS "Anyone can log funnel step" ON public.funnel_events;
CREATE POLICY "Anyone can log valid funnel step" ON public.funnel_events
FOR INSERT TO anon, authenticated
WITH CHECK (
  step IN ('arrived','music','offer','pix','purchase')
  AND char_length(visitor_id) BETWEEN 8 AND 64
  AND visitor_id ~ '^[A-Za-z0-9-]+$'
  AND (device IS NULL OR char_length(device) <= 60)
);