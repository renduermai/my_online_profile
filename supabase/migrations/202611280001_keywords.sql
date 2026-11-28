-- Add editable keywords to profile entries.
alter table public.profile_entries add column if not exists keywords text[] not null default '{}';

-- Backfill the 19 WeChat articles by deterministic slug (safe to re-run).
update public.profile_entries set keywords = v.words
from (values
 ('wx-32d663af8c66c41e14264ad42b356283', array['FastGPT','RAG','零代码']),
 ('wx-4a094e12c7731c5f5219406ba125952e', array['LangChain','ChromaDB','RAG']),
 ('wx-230921ad570748e47b3eddcd13dbc3ba', array['混合检索','RAG','bad case']),
 ('wx-aaf7ddd67c17e29a9fd54c50b3eabe48', array['Qoder','PyCharm','阿里云百炼']),
 ('wx-8584af182d836dead69e7126f837a464', array['LangChain','RAG','私有知识库']),
 ('wx-d2d74890186cade12918b94bf32f627e', array['LangChain','OCR','多格式文档']),
 ('wx-919d7d52f19857c2a3ffdef093a5920b', array['BM25','混合检索','RAG']),
 ('wx-0ce74271265922817352a3536149bc2c', array['LangChain','PromptTemplate','FewShot']),
 ('wx-197d019db68302f660d1ddefcba88d84', array['LangChain','输出解析器','Pydantic']),
 ('wx-1b2b3f5ce861ddae1015a0f9c8b8af4e', array['LangChain','LCEL','链调用']),
 ('wx-df1c15215a0bcc356ef5dbacdf5b7f00', array['LangChain','LCEL','智能客服']),
 ('wx-e163a71d1616b841c7ba49379c5dba6a', array['API','记忆问答','网页总结']),
 ('wx-f0e5e1c74d150f22253ded167db8f991', array['Claude','Docker','Redis']),
 ('wx-ce496c4c8f6b536b125aafba64f7ef26', array['Document','检索器','RAG']),
 ('wx-bab4a3f0e56498c6e8eab35454482b43', array['LangChain','RAG','网页问答']),
 ('wx-94de32ea6f158c85c59006fde6dc8b14', array['LangChain','Agent','Gradio']),
 ('wx-9f22bddf9ed01ad80911c3570ac04b07', array['Claude','Redis','本地部署']),
 ('wx-86cfa76e89e65468012b58ce293d05db', array['Text2SQL','数据库','AI查数']),
 ('wx-5c1d5211823d34697fce2dd30e2b6792', array['Codex','PersonalAI','人生冒险'])
) as v(slug,words) where public.profile_entries.slug = v.slug and public.profile_entries.kind = 'articles';
