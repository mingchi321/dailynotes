-- 个人单用户模式（无需 Supabase Auth）
-- 在 Supabase Dashboard → SQL Editor 中执行

create table if not exists public.expenses (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default '00000000-0000-4000-8000-000000000001'::uuid,
  amount      numeric(12, 2) not null check (amount > 0),
  type        text not null check (type in ('income', 'expense')),
  category    text not null default '其他',
  date        date not null default current_date,
  remark      text,
  created_at  timestamptz not null default now()
);

create index if not exists expenses_user_id_date_idx on public.expenses (user_id, date desc);

create table if not exists public.diaries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default '00000000-0000-4000-8000-000000000001'::uuid,
  content     text not null,
  mood        text,
  date        date not null default current_date,
  created_at  timestamptz not null default now(),
  constraint diaries_user_date_unique unique (user_id, date)
);

create index if not exists diaries_user_id_date_idx on public.diaries (user_id, date desc);

-- 若曾执行 README 版建表（启用了 RLS），先移除旧策略
drop policy if exists "Users manage own expenses" on public.expenses;
drop policy if exists "Users manage own diaries" on public.diaries;

-- 个人使用：关闭 RLS，允许 anon key 读写
alter table public.expenses disable row level security;
alter table public.diaries disable row level security;

-- 授予 anon / authenticated 角色访问权限
grant all on public.expenses to anon, authenticated;
grant all on public.diaries to anon, authenticated;
