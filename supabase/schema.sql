-- Rap Scene schema. Run this whole file in Supabase SQL Editor. Safe to re-run.
create table if not exists public.rs_products (id text primary key, data jsonb not null, updated_at timestamptz not null default now());
create table if not exists public.rs_customers (id text primary key, email text not null unique, phone text not null unique, password_hash text not null, data jsonb not null, created_at timestamptz not null default now());
create table if not exists public.rs_orders (code text primary key, user_id text not null references public.rs_customers(id) on delete restrict, data jsonb not null, created_at timestamptz not null default now());
create table if not exists public.rs_settings (key text primary key, value jsonb not null, updated_at timestamptz not null default now());
create table if not exists public.rs_password_resets (id uuid primary key default gen_random_uuid(), customer_id text not null references public.rs_customers(id) on delete cascade, token_hash text not null unique, expires_at timestamptz not null, used_at timestamptz, created_at timestamptz not null default now());
alter table public.rs_products enable row level security;
alter table public.rs_customers enable row level security;
alter table public.rs_orders enable row level security;
alter table public.rs_settings enable row level security;
alter table public.rs_password_resets enable row level security;
-- No public policies: only the server's service-role key accesses these tables.

-- Atomic checkout: lock products, verify variant quantities, decrement stock, and insert the order in one transaction.
create or replace function public.rs_create_order(p_code text, p_user_id text, p_order jsonb, p_lines jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  line jsonb;
  product_row public.rs_products%rowtype;
  variant_key text;
  available integer;
  qty integer;
  updated_product jsonb;
begin
  for line in select value from jsonb_array_elements(p_lines) loop
    select * into product_row from public.rs_products where id = line->>'id' for update;
    if not found then raise exception 'Product no longer exists'; end if;
    variant_key := line->>'inventoryKey';
    qty := (line->>'qty')::integer;
    if product_row.data->'inventory' is null then raise exception 'Stock not configured for product %', line->>'id'; end if;
    available := coalesce((product_row.data->'inventory'->>variant_key)::integer, 0);
    if available < qty then raise exception 'Insufficient stock for variant %', variant_key; end if;
    updated_product := jsonb_set(product_row.data, array['inventory', variant_key], to_jsonb(available - qty), true);
    update public.rs_products set data = updated_product, updated_at = now() where id = product_row.id;
  end loop;
  insert into public.rs_orders(code, user_id, data) values (p_code, p_user_id, p_order);
  return p_order;
end;
$$;
revoke all on function public.rs_create_order(text,text,jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.rs_create_order(text,text,jsonb,jsonb) to service_role;
