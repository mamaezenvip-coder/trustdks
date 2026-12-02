CREATE TABLE public.pix_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL CHECK (char_length(customer_name) BETWEEN 2 AND 120),
  customer_email text NOT NULL CHECK (char_length(customer_email) BETWEEN 5 AND 200),
  customer_phone text CHECK (customer_phone IS NULL OR char_length(customer_phone) <= 30),
  plan text NOT NULL CHECK (plan IN ('anual','mensal')),
  amount numeric(10,2) NOT NULL,
  receipt_path text NOT NULL CHECK (char_length(receipt_path) <= 300),
  status text NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente','aprovado','recusado')),
  license_key_id uuid REFERENCES public.license_keys(id),
  license_key text,
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz
);
CREATE INDEX pix_orders_status_created_idx ON public.pix_orders (status, created_at DESC);
CREATE INDEX pix_orders_license_key_id_idx ON public.pix_orders (license_key_id);

GRANT INSERT ON public.pix_orders TO anon, authenticated;
GRANT SELECT, UPDATE ON public.pix_orders TO authenticated;
GRANT ALL ON public.pix_orders TO service_role;
ALTER TABLE public.pix_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit pending pix order" ON public.pix_orders FOR INSERT TO anon, authenticated
WITH CHECK (status = 'pendente' AND license_key IS NULL AND license_key_id IS NULL
  AND ((plan = 'anual' AND amount = 29.90) OR (plan = 'mensal' AND amount = 9.90)));
CREATE POLICY "Admins view pix orders" ON public.pix_orders FOR SELECT TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update pix orders" ON public.pix_orders FOR UPDATE TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Anyone can upload pix receipts" ON storage.objects FOR INSERT TO anon, authenticated
WITH CHECK (bucket_id = 'pix-receipts');
CREATE POLICY "Admins read pix receipts" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'pix-receipts' AND (select public.has_role((select auth.uid()), 'admin')));

CREATE OR REPLACE FUNCTION public.admin_approve_pix_order(p_order_id uuid)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_order public.pix_orders;
  v_key text;
  v_key_id uuid;
  chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  i int;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'not authorized'; END IF;
  SELECT * INTO v_order FROM public.pix_orders WHERE id = p_order_id FOR UPDATE;
  IF v_order.id IS NULL THEN RAISE EXCEPTION 'order not found'; END IF;
  IF v_order.status = 'aprovado' THEN
    RETURN json_build_object('success', true, 'key', v_order.license_key);
  END IF;
  v_key := 'MZ';
  FOR s IN 1..4 LOOP
    v_key := v_key || '-';
    FOR i IN 1..5 LOOP
      v_key := v_key || substr(chars, 1 + floor(random() * length(chars))::int, 1);
    END LOOP;
  END LOOP;
  INSERT INTO public.license_keys (key, duration_days)
  VALUES (v_key, CASE WHEN v_order.plan = 'anual' THEN 360 ELSE 30 END)
  RETURNING id INTO v_key_id;
  UPDATE public.pix_orders SET status = 'aprovado', license_key = v_key, license_key_id = v_key_id, reviewed_at = now()
  WHERE id = p_order_id;
  RETURN json_build_object('success', true, 'key', v_key);
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_approve_pix_order(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_approve_pix_order(uuid) TO authenticated;