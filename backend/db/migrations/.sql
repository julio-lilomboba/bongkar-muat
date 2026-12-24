ALTER TABLE public.kegiatan
ADD COLUMN IF NOT EXISTS kapal_id int4 REFERENCES public.kapal(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS jenis_barang_id int4 REFERENCES public.jenis_barang(id) ON DELETE SET NULL;