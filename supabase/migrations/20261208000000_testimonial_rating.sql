-- Star rating (1-5) per testimonial. Existing rows stay null so no rating is shown
-- until Admin sets the rating the customer actually gave.
alter table public.testimonials
  add column if not exists rating smallint check (rating between 1 and 5);
