CREATE TABLE IF NOT EXISTS public.cart_shelter_setting (
    singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
    shelter_id bigint REFERENCES public.shelters(id) ON DELETE SET NULL
);
