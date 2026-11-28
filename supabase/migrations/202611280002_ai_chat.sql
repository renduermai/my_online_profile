-- AI assistant settings for the ai-chat Edge Function (read via service role).
-- The key is written by the site owner; do not commit real keys.
insert into public.profile_settings (key, value) values
 ('ai_base', 'https://dashscope.aliyuncs.com/compatible-mode/v1'),
 ('ai_model', 'qwen3.8-max-0902'),
 ('ai_key', '')
on conflict (key) do update set value = excluded.value;
