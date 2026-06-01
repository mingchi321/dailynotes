-- Supabase Auth 模式：启用 RLS，仅登录用户可读写自己的数据
-- 在 Supabase Dashboard → SQL Editor 中执行

-- 确保 user_id 关联 auth.users（若表已存在且无外键可跳过）
-- alter table public.expenses
--   add constraint expenses_user_id_fkey
--   foreign key (user_id) references auth.users (id) on delete cascade;

drop policy if exists "Users manage own expenses" on public.expenses;
drop policy if exists "Users manage own diaries" on public.diaries;

alter table public.expenses enable row level security;
alter table public.diaries enable row level security;

create policy "Users manage own expenses"
  on public.expenses
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own diaries"
  on public.diaries
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 已登录用户可访问表
grant all on public.expenses to authenticated;
grant all on public.diaries to authenticated;

-- 撤销 anon 角色的直接访问（可选，增强安全性）
revoke all on public.expenses from anon;
revoke all on public.diaries from anon;
