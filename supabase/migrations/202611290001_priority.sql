-- 内容优先级：可空整数，数字越小越靠前；NULL 表示未设置，排在设置了优先级的条目之后。
-- 在 Supabase SQL Editor 执行本文件即可；已有列时不会重复创建。
alter table public.profile_entries add column if not exists priority integer;
