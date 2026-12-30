-- Theo dõi đơn sản xuất (Dấu Trail) — Giai đoạn 1–3
-- Bảng: production_settings, suppliers, orders, order_updates, update_photos
-- Bảo mật: Bật RLS toàn bộ, thu hồi quyền anon, chỉ Admin và NCC sở hữu đơn mới truy cập được

-- 1. Cài đặt quy trình sản xuất (singleton id = 1)
create table if not exists public.production_settings (
  id int primary key default 1 check (id = 1),
  require_photo boolean not null default true,
  telegram_chat_id text not null default '',
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_production_settings_updated_at on public.production_settings;
create trigger trg_production_settings_updated_at
  before update on public.production_settings
  for each row execute function public.set_updated_at();

insert into public.production_settings (id, require_photo)
values (1, true)
on conflict (id) do nothing;

-- 2. Danh sách nhà cung cấp (gắn 1-1 với tài khoản auth.users)
create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null,
  contact text not null default '',
  email text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_suppliers_active on public.suppliers (is_active, name);

drop trigger if exists trg_suppliers_updated_at on public.suppliers;
create trigger trg_suppliers_updated_at
  before update on public.suppliers
  for each row execute function public.set_updated_at();

-- Hàm kiểm tra user hiện tại có phải là NCC đang hoạt động sở hữu supplier_id không
create or replace function public.is_active_supplier_for(p_supplier_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1
    from public.suppliers s
    where s.id = p_supplier_id
      and s.user_id = (select auth.uid())
      and s.is_active = true
  );
$$;

-- 3. Đơn sản xuất
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  supplier_id uuid not null references public.suppliers(id) on delete restrict,
  requirements text not null default '',
  requirements_version int not null default 1 check (requirements_version >= 1),
  confirmed_version int not null default 1 check (confirmed_version >= 0),
  due_date date,
  status text not null default 'new'
    check (status in ('new', 'in_progress', 'pending_review', 'needs_revision', 'completed')),
  latest_telegram_message_id bigint,
  photo_count int not null default 0 check (photo_count >= 0),
  note_count int not null default 0 check (note_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_supplier_status on public.orders (supplier_id, status);
create index if not exists idx_orders_status_due on public.orders (status, due_date);

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- 4. Lịch sử cập nhật đơn
create table if not exists public.order_updates (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null
    check (status in ('new', 'in_progress', 'pending_review', 'needs_revision', 'completed')),
  note text not null default '',
  sender_role text not null check (sender_role in ('admin', 'supplier')),
  sender_id uuid references auth.users(id) on delete set null,
  sender_name text not null default '',
  confirmed_version int,
  created_at timestamptz not null default now()
);

create index if not exists idx_order_updates_order_created
  on public.order_updates (order_id, created_at desc);

-- 5. Mã ảnh đã gửi sang Telegram (không lưu file ảnh trên Supabase)
create table if not exists public.update_photos (
  id uuid primary key default gen_random_uuid(),
  update_id uuid not null references public.order_updates(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  telegram_file_id text not null,
  telegram_message_id bigint not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_update_photos_update_id on public.update_photos (update_id);
create index if not exists idx_update_photos_order_created on public.update_photos (order_id, created_at desc);

-- 6. Thu hồi toàn bộ quyền anon; cấp cho authenticated (RLS siết theo vai trò) và service_role (Edge Functions)
revoke all on public.production_settings, public.suppliers, public.orders, public.order_updates, public.update_photos from anon;
grant select, insert, update, delete on public.production_settings, public.suppliers, public.orders, public.order_updates, public.update_photos to authenticated;
grant all on public.production_settings, public.suppliers, public.orders, public.order_updates, public.update_photos to service_role;
grant execute on function public.is_dautrail_admin() to authenticated, service_role;
grant execute on function public.is_active_supplier_for(uuid) to authenticated, service_role;

alter table public.production_settings enable row level security;
alter table public.suppliers enable row level security;
alter table public.orders enable row level security;
alter table public.order_updates enable row level security;
alter table public.update_photos enable row level security;

-- Policies: production_settings
drop policy if exists "Auth read production_settings" on public.production_settings;
create policy "Auth read production_settings"
  on public.production_settings for select
  to authenticated
  using (
    public.is_dautrail_admin()
    or exists (
      select 1 from public.suppliers s
      where s.user_id = (select auth.uid()) and s.is_active = true
    )
  );

drop policy if exists "Admin insert production_settings" on public.production_settings;
create policy "Admin insert production_settings"
  on public.production_settings for insert
  to authenticated
  with check (public.is_dautrail_admin());

drop policy if exists "Admin update production_settings" on public.production_settings;
create policy "Admin update production_settings"
  on public.production_settings for update
  to authenticated
  using (public.is_dautrail_admin())
  with check (public.is_dautrail_admin());

-- Policies: suppliers
drop policy if exists "Read own or admin suppliers" on public.suppliers;
create policy "Read own or admin suppliers"
  on public.suppliers for select
  to authenticated
  using (
    public.is_dautrail_admin()
    or ((select auth.uid()) = user_id and is_active = true)
  );

drop policy if exists "Admin insert suppliers" on public.suppliers;
create policy "Admin insert suppliers"
  on public.suppliers for insert
  to authenticated
  with check (public.is_dautrail_admin());

drop policy if exists "Admin update suppliers" on public.suppliers;
create policy "Admin update suppliers"
  on public.suppliers for update
  to authenticated
  using (public.is_dautrail_admin())
  with check (public.is_dautrail_admin());

drop policy if exists "Admin delete suppliers" on public.suppliers;
create policy "Admin delete suppliers"
  on public.suppliers for delete
  to authenticated
  using (public.is_dautrail_admin());

-- Policies: orders (NCC chỉ được đọc đơn của mình; mọi cập nhật từ NCC đi qua Edge Function)
drop policy if exists "Read own or admin orders" on public.orders;
create policy "Read own or admin orders"
  on public.orders for select
  to authenticated
  using (
    public.is_dautrail_admin()
    or public.is_active_supplier_for(supplier_id)
  );

drop policy if exists "Admin insert orders" on public.orders;
create policy "Admin insert orders"
  on public.orders for insert
  to authenticated
  with check (public.is_dautrail_admin());

drop policy if exists "Admin update orders" on public.orders;
create policy "Admin update orders"
  on public.orders for update
  to authenticated
  using (public.is_dautrail_admin())
  with check (public.is_dautrail_admin());

drop policy if exists "Admin delete orders" on public.orders;
create policy "Admin delete orders"
  on public.orders for delete
  to authenticated
  using (public.is_dautrail_admin());

-- Policies: order_updates
drop policy if exists "Read own or admin order_updates" on public.order_updates;
create policy "Read own or admin order_updates"
  on public.order_updates for select
  to authenticated
  using (
    public.is_dautrail_admin()
    or exists (
      select 1 from public.orders o
      where o.id = order_id and public.is_active_supplier_for(o.supplier_id)
    )
  );

drop policy if exists "Admin insert order_updates" on public.order_updates;
create policy "Admin insert order_updates"
  on public.order_updates for insert
  to authenticated
  with check (public.is_dautrail_admin());

drop policy if exists "Admin delete order_updates" on public.order_updates;
create policy "Admin delete order_updates"
  on public.order_updates for delete
  to authenticated
  using (public.is_dautrail_admin());

-- Policies: update_photos
drop policy if exists "Read own or admin update_photos" on public.update_photos;
create policy "Read own or admin update_photos"
  on public.update_photos for select
  to authenticated
  using (
    public.is_dautrail_admin()
    or exists (
      select 1 from public.orders o
      where o.id = order_id and public.is_active_supplier_for(o.supplier_id)
    )
  );

drop policy if exists "Admin insert update_photos" on public.update_photos;
create policy "Admin insert update_photos"
  on public.update_photos for insert
  to authenticated
  with check (public.is_dautrail_admin());

drop policy if exists "Admin delete update_photos" on public.update_photos;
create policy "Admin delete update_photos"
  on public.update_photos for delete
  to authenticated
  using (public.is_dautrail_admin());

-- 7. Bật Realtime cho bảng orders & order_updates để Kanban tự nhảy cột
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'order_updates'
  ) then
    alter publication supabase_realtime add table public.order_updates;
  end if;
end $$;
