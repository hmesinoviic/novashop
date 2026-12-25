-- Apply through the Supabase SQL editor on a new project.
create table public.products (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]{1,79}$'),
  name text not null check (length(trim(name)) between 1 and 100),
  category text not null check (category in ('Audio','Mobile','Computing','Wearables','Accessories')),
  tagline text not null default '' check(length(tagline)<=120),
  description text not null default '' check(length(description)<=1000),
  price_cents integer not null check(price_cents between 1 and 10000000),
  compare_at_cents integer check(compare_at_cents > price_cents and compare_at_cents<=10000000),
  stock integer not null check(stock between 0 and 100000),
  image_key text not null check(image_key in ('headphones','phone','laptop','keyboard','earbuds','watch','mouse','speaker','powerbank')),
  features text[] not null default '{}' check(cardinality(features)<=8),
  active boolean not null default true,
  featured boolean not null default false
);
create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  items jsonb not null,
  shipping jsonb not null,
  subtotal_cents bigint not null check(subtotal_cents>=0),
  shipping_cents integer not null check(shipping_cents>=0),
  total_cents bigint not null check(total_cents=subtotal_cents+shipping_cents),
  status text not null default 'Placed' check(status in ('Placed','Processing','Shipped','Delivered')),
  created_at timestamptz not null default now()
);
create index orders_user_created_idx on public.orders(user_id,created_at desc);
alter table public.products enable row level security;
alter table public.admins enable row level security;
alter table public.orders enable row level security;
revoke all on public.products, public.admins, public.orders from anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert,update on public.products to authenticated;
grant select on public.admins,public.orders to authenticated;
grant update(status) on public.orders to authenticated;
create function public.is_admin() returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.admins where user_id=auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;
create policy products_read on public.products for select to anon,authenticated using(active or public.is_admin());
create policy products_insert on public.products for insert to authenticated with check(public.is_admin());
create policy products_update on public.products for update to authenticated using(public.is_admin()) with check(public.is_admin());
create policy admins_read_self on public.admins for select to authenticated using(user_id=auth.uid());
create policy orders_read on public.orders for select to authenticated using(user_id=auth.uid() or public.is_admin());
create policy orders_update on public.orders for update to authenticated using(public.is_admin()) with check(public.is_admin());
-- Prices, quantities and stock are checked inside a single PostgreSQL transaction.
create function public.place_order(p_items jsonb,p_shipping jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  item jsonb; p public.products%rowtype; qty integer; subtotal bigint:=0;
  fee integer; lines jsonb:='[]'::jsonb; new_order public.orders%rowtype;
  k text; buyer uuid:=auth.uid(); safe_shipping jsonb:='{}'::jsonb;
begin
  if buyer is null then raise exception 'Sign in to place an order'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' then raise exception 'Invalid cart'; end if;
  if jsonb_array_length(p_items)<1 or jsonb_array_length(p_items)>30 then raise exception 'Invalid cart size'; end if;
  if jsonb_typeof(p_shipping) is distinct from 'object' then raise exception 'Invalid shipping'; end if;
  foreach k in array array['name','email','address','city','postal_code','country'] loop
    if jsonb_typeof(p_shipping->k) is distinct from 'string' or coalesce(length(trim(p_shipping->>k)),0)<1 or length(p_shipping->>k)>160 then raise exception 'Complete shipping details'; end if;
    safe_shipping:=safe_shipping||jsonb_build_object(k,trim(p_shipping->>k));
  end loop;
  if (safe_shipping->>'email') !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'Invalid email'; end if;
  if (select count(distinct x->>'product_id') from jsonb_array_elements(p_items) x)<>jsonb_array_length(p_items) then raise exception 'Duplicate or missing product'; end if;
  for item in select value from jsonb_array_elements(p_items) order by value->>'product_id' loop
    if jsonb_typeof(item->'quantity') is distinct from 'number' or coalesce(item->>'quantity','') !~ '^[0-9]{1,2}$' then raise exception 'Invalid quantity'; end if;
    qty:=(item->>'quantity')::integer;
    if qty<1 or qty>10 then raise exception 'Invalid quantity'; end if;
    select * into p from public.products where id=item->>'product_id' for update;
    if not found or not p.active or p.stock<qty then raise exception 'An item is unavailable or out of stock'; end if;
    subtotal:=subtotal+p.price_cents::bigint*qty;
    lines:=lines||jsonb_build_array(jsonb_build_object('product_id',p.id,'name',p.name,'price_cents',p.price_cents,'quantity',qty,'image_key',p.image_key));
    update public.products set stock=stock-qty where id=p.id;
  end loop;
  fee:=case when subtotal>=10000 then 0 else 499 end;
  insert into public.orders(user_id,items,shipping,subtotal_cents,shipping_cents,total_cents)
    values(buyer,lines,safe_shipping,subtotal,fee,subtotal+fee) returning * into new_order;
  return to_jsonb(new_order);
end;
$$;
revoke all on function public.place_order(jsonb,jsonb) from public;
grant execute on function public.place_order(jsonb,jsonb) to authenticated;
