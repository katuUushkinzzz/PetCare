ALTER TABLE public.order_items
    ADD COLUMN IF NOT EXISTS stock_reserved_quantity integer NOT NULL DEFAULT 0
    CHECK (stock_reserved_quantity BETWEEN 0 AND quantity);

ALTER TABLE public.help_receipts ADD COLUMN IF NOT EXISTS request_key uuid;
CREATE UNIQUE INDEX IF NOT EXISTS help_receipts_request_key_unique
    ON public.help_receipts (transfer_id, request_key);
