ALTER TABLE public.orders
    ADD COLUMN IF NOT EXISTS customer_order_number integer
    CHECK (customer_order_number > 0);

WITH numbered AS (
    SELECT id, row_number() OVER (PARTITION BY user_id ORDER BY created_at, id) AS number
    FROM public.orders
)
UPDATE public.orders AS orders
SET customer_order_number = numbered.number
FROM numbered
WHERE orders.id = numbered.id AND orders.customer_order_number IS NULL;

ALTER TABLE public.orders ALTER COLUMN customer_order_number SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS orders_customer_number_unique
    ON public.orders (user_id, customer_order_number);
