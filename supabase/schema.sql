-- Chạy script này trong Supabase SQL Editor để khởi tạo database có cấu trúc mở rộng cho DautrailVN
-- Hỗ trợ: CMS landing page + Danh mục & Sản phẩm chuẩn hoá (specs động, biến thể, trạng thái, slug SEO)

-- 0. Hàm trigger tự cập nhật updated_at (SECURITY INVOKER, khoá search_path theo best practice)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Bảng lưu nội dung các khối landing page (Hero, Marquee, Quy trình, Gallery, Feedback, FAQ, Cài đặt & SEO)
create table if not exists public.site_content (
  id int primary key default 1 check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_content_updated_at on public.site_content;
create trigger trg_site_content_updated_at
  before update on public.site_content
  for each row execute function public.set_updated_at();

-- 2. Bảng Danh mục sản phẩm (dễ mở rộng thêm bất kỳ dòng sản phẩm mới nào kèm mẫu thông số mặc định)
create table if not exists public.categories (
  id text primary key,
  slug text not null unique,
  name text not null,
  description text not null default '',
  spec_templates jsonb not null default '[]'::jsonb,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_categories_active_sort
  on public.categories (is_active, sort_order);

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- 3. Bảng Sản phẩm (hỗ trợ thông số kỹ thuật động, nhiều phiên bản/size, metadata mở rộng, trạng thái)
create table if not exists public.products (
  id text primary key,
  slug text not null unique,
  category_id text references public.categories(id) on delete set null,
  name text not null,
  description text not null default '',
  price_text text not null default 'Inbox báo giá',
  badge text not null default '',
  images jsonb not null default '[]'::jsonb,
  specs jsonb not null default '[]'::jsonb,
  variants jsonb not null default '[]'::jsonb,
  custom_fields jsonb not null default '{}'::jsonb,
  cta_label text not null default '',
  status text not null default 'active' check (status in ('active', 'draft', 'out_of_stock')),
  featured boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category_status_sort
  on public.products (category_id, status, sort_order);

create index if not exists idx_products_featured_active
  on public.products (sort_order)
  where (featured = true and status = 'active');

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- 4. Phân quyền Data API rõ ràng (anon đọc công khai, authenticated ghi qua Admin)
grant usage on schema public to anon, authenticated;
grant select on public.site_content, public.categories, public.products to anon, authenticated;
grant insert, update, delete on public.site_content, public.categories, public.products to authenticated;

-- 5. Bật Row Level Security (RLS) trên toàn bộ bảng trong schema public
alter table public.site_content enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;

-- Policies: site_content
drop policy if exists "Public read site_content" on public.site_content;
create policy "Public read site_content"
  on public.site_content for select
  to anon, authenticated
  using (true);

drop policy if exists "Auth insert site_content" on public.site_content;
create policy "Auth insert site_content"
  on public.site_content for insert
  to authenticated
  with check (true);

drop policy if exists "Auth update site_content" on public.site_content;
create policy "Auth update site_content"
  on public.site_content for update
  to authenticated
  using (true)
  with check (true);

-- Policies: categories
drop policy if exists "Public read categories" on public.categories;
create policy "Public read categories"
  on public.categories for select
  to anon, authenticated
  using (true);

drop policy if exists "Auth insert categories" on public.categories;
create policy "Auth insert categories"
  on public.categories for insert
  to authenticated
  with check (true);

drop policy if exists "Auth update categories" on public.categories;
create policy "Auth update categories"
  on public.categories for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Auth delete categories" on public.categories;
create policy "Auth delete categories"
  on public.categories for delete
  to authenticated
  using (true);

-- Policies: products
drop policy if exists "Public read products" on public.products;
create policy "Public read products"
  on public.products for select
  to anon, authenticated
  using (true);

drop policy if exists "Auth insert products" on public.products;
create policy "Auth insert products"
  on public.products for insert
  to authenticated
  with check (true);

drop policy if exists "Auth update products" on public.products;
create policy "Auth update products"
  on public.products for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Auth delete products" on public.products;
create policy "Auth delete products"
  on public.products for delete
  to authenticated
  using (true);

-- 6. Storage bucket công khai tên "media" để lưu ảnh upload từ trang Admin
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "Public read media" on storage.objects;
create policy "Public read media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'media');

drop policy if exists "Auth upload media" on storage.objects;
create policy "Auth upload media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'media');

drop policy if exists "Auth update media" on storage.objects;
create policy "Auth update media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'media')
  with check (bucket_id = 'media');

drop policy if exists "Auth delete media" on storage.objects;
create policy "Auth delete media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'media');
