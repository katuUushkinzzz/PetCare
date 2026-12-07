ALTER TABLE public.orders
    ADD COLUMN IF NOT EXISTS payment_method text
    CHECK (payment_method IN ('cash', 'online', 'sbp', 'reserve'));
