DROP POLICY IF EXISTS "Anyone can upload pix receipts" ON storage.objects;
CREATE POLICY "Users upload own pix receipts" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'pix-receipts' AND (storage.foldername(name))[1] = (select auth.uid()::text)
  AND name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|jpeg|png|webp|heic|pdf)$');
CREATE POLICY "Guests upload pix receipts to guest folder" ON storage.objects FOR INSERT TO anon
WITH CHECK (bucket_id = 'pix-receipts' AND owner IS NULL
  AND name ~ '^guest/[0-9a-f-]{36}\.(jpg|jpeg|png|webp|heic|pdf)$');