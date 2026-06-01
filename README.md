# Daily Notes — 记账 + 日记

个人使用的记账与日记 Web 应用，支持电脑与手机端访问，数据通过 Supabase 云端同步。

## 技术栈

- **Next.js** (App Router)
- **Tailwind CSS**
- **Lucide React**（图标）
- **Supabase**（云端数据库，待接入）

## 本地开发

```bash
npm install
cp .env.example .env.local
# 编辑 .env.local，填入 Supabase 项目 URL 与 anon key
npm run dev
```

浏览器打开 [http://localhost:3000](http://localhost:3000)。

## 项目结构

| 路径 | 说明 |
|------|------|
| `src/app/expenses` | 记账本页面 |
| `src/app/diaries` | 日记本页面 |
| `src/components/AppNavigation.tsx` | 桌面端侧边栏 + 移动端底部导航 |
| `src/components/AppHeader.tsx` | 移动端顶栏与汉堡菜单 |
| `supabaseClient.js` | Supabase 客户端（环境变量占位） |

### 响应式导航

- **桌面（≥ md）**：左侧固定侧边栏，含「记账本」「日记本」
- **手机**：底部 Tab 栏快速切换；顶栏提供汉堡菜单作为补充入口

## Supabase 配置

1. 在 [Supabase Dashboard](https://supabase.com/dashboard) 创建项目。
2. 将 `Project URL` 与 `anon public` key 写入 `.env.local`：

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbG...
```

3. 在 SQL Editor 中执行下方建表语句（建议同时启用 Row Level Security）。

## 数据库表设计

### 表：`expenses`（记账）

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | `uuid` | 主键，默认 `gen_random_uuid()` |
| `user_id` | `uuid` | 关联 `auth.users(id)`，数据归属 |
| `amount` | `numeric(12,2)` | 金额，正数 |
| `type` | `text` | 类型：`income`（收入）/ `expense`（支出） |
| `category` | `text` | 分类，如餐饮、交通、工资 |
| `date` | `date` | 记账日期（业务日期） |
| `remark` | `text` | 备注，可空 |
| `created_at` | `timestamptz` | 创建时间，默认 `now()` |

### 表：`diaries`（日记）

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | `uuid` | 主键 |
| `user_id` | `uuid` | 关联 `auth.users(id)` |
| `content` | `text` | 日记正文 |
| `mood` | `text` | 心情标签，如开心、平静、难过 |
| `date` | `date` | 日记日期（一天一条时可加唯一约束） |
| `created_at` | `timestamptz` | 创建时间 |

### 建表 SQL（在 Supabase SQL Editor 执行）

```sql
-- 扩展（Supabase 默认已启用 uuid）
-- create extension if not exists "pgcrypto";

-- 记账表
create table public.expenses (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  amount      numeric(12, 2) not null check (amount > 0),
  type        text not null check (type in ('income', 'expense')),
  category    text not null default '其他',
  date        date not null default current_date,
  remark      text,
  created_at  timestamptz not null default now()
);

create index expenses_user_id_date_idx on public.expenses (user_id, date desc);
create index expenses_user_id_type_idx on public.expenses (user_id, type);

comment on table public.expenses is '个人收支记录';
comment on column public.expenses.type is 'income=收入, expense=支出';

-- 日记表
create table public.diaries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  content     text not null,
  mood        text,
  date        date not null default current_date,
  created_at  timestamptz not null default now(),
  constraint diaries_user_date_unique unique (user_id, date)
);

create index diaries_user_id_date_idx on public.diaries (user_id, date desc);

comment on table public.diaries is '个人日记';
comment on column public.diaries.mood is '可选心情标签';

-- Row Level Security：仅本人可读写
alter table public.expenses enable row level security;
alter table public.diaries enable row level security;

create policy "Users manage own expenses"
  on public.expenses
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own diaries"
  on public.diaries
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

> **说明**：`diaries` 表对 `(user_id, date)` 做了唯一约束，表示每个用户每天最多一篇日记。若需要同一天多篇，删除 `constraint diaries_user_date_unique` 即可。

### 在代码中使用客户端

```js
import { supabase } from "../supabaseClient";

const { data, error } = await supabase
  .from("expenses")
  .select("*")
  .order("date", { ascending: false });
```

接入认证后，`user_id` 应由 Supabase Auth 的 `auth.uid()` 在 RLS 策略中自动校验；插入时可将 `user_id` 设为 `session.user.id`。

## 后续步骤建议

1. 接入 Supabase Auth（邮箱 / OAuth）
2. 实现记账、日记的 CRUD 与列表筛选
3. 部署至 Vercel，配置生产环境变量
