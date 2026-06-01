-- 修复 RLS 报错：new row violates row-level security policy
-- 在 Supabase Dashboard → SQL Editor 中执行（个人单用户、无登录模式）

-- 删除 README 版本创建的策略（若不存在会报错可忽略，或逐条执行）
drop policy if exists "Users manage own expenses" on public.expenses;
drop policy if exists "Users manage own diaries" on public.diaries;

-- 关闭 RLS，允许 anon key 直接读写
alter table public.expenses disable row level security;
alter table public.diaries disable row level security;

-- 确保 anon 角色有表权限
grant all on public.expenses to anon, authenticated;
grant all on public.diaries to anon, authenticated;
