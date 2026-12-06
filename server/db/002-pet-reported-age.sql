ALTER TABLE public.pets
    ADD COLUMN IF NOT EXISTS reported_age_years numeric(5,2)
    CHECK (reported_age_years BETWEEN 0 AND 150);
