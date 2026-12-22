-- Curve Studio — Incremental Migration 003
-- Allows project enquiries submitted from the simplified Contact form
-- to omit project details (message), while keeping website purchase enquiries
-- validated with at least 5 characters.

alter table public.enquiries
  alter column message drop not null;

-- Drop any legacy inline check constraint on enquiries.message safely
do $$
declare
  c_name text;
begin
  for c_name in
    select con.conname
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    join pg_namespace nsp on nsp.oid = rel.relnamespace
    where nsp.nspname = 'public'
      and rel.relname = 'enquiries'
      and con.contype = 'c'
      and pg_get_constraintdef(con.oid) ilike '%char_length(trim(message))%'
  loop
    execute format('alter table public.enquiries drop constraint %I', c_name);
  end loop;
end;
$$;

alter table public.enquiries
  add constraint chk_enquiries_message_length
  check (message is null or char_length(trim(message)) <= 3000);

alter table public.enquiries
  add constraint chk_enquiries_message_by_type
  check (
    enquiry_type = 'project_enquiry'
    or (message is not null and char_length(trim(message)) >= 5)
  );
