# my_online_profile

renduermai 的个人介绍、作品馆和 AI 项目实验室。默认中文，支持 English 和深浅主题。站点以本地静态快照呈现公开内容，Supabase 存放管理数据与私有媒体。

## 本地运行

需要 Node.js 22 和 npm。在项目目录执行：

```powershell
npm ci
npm run dev
```

默认入口 [http://localhost:3000](http://localhost:3000)，后台 [http://localhost:3000/admin/](http://localhost:3000/admin/)。无配置时首页展示明确标注的占位数据，后台显示连接配置提示。演示资料保存在 `content/demo.json`。

生产静态包与验证命令：

```powershell
npm run build
npm run check
npm test
npm audit --omit=dev --audit-level=high
npm run serve
```

生产静态包位于 `out/`。本地真实快照可运行 `npm run snapshot -- <输入 JSON> <媒体备份目录>` 后构建。输入源使用发布记录的 `payload` 结构，附件以媒体库对象名保存。运行测试后如需回到演示状态，移走忽略的 `.snapshot/` 和 `public/release/`。

## 整站草稿预览

后台「发布中心 → 导出整站草稿数据」会下载当前编辑库（含草稿、隐藏与未公开条目）的 JSON。把它保存到本机，并按媒体库原始对象名准备一个媒体备份目录，然后执行：

```powershell
npm run preview -- profile-draft-2026-11-28.json <媒体备份目录>
```

脚本生成独立快照 `.snapshot/preview.json`，把静态产物写到 `out-preview/`，带醒目草稿横幅、`robots.txt` 全站禁抓和空 sitemap，不包含 `edgeone.json`。这个目录只用于本地检查，不会进入生产 `out/`，请勿上传或发布。缺省媒体目录为 `.snapshot/media`；缺失或校验失败的媒体引用会被跳过。

## 架构

管理员通过 Supabase Auth 登录，数据库按 Auth UUID 白名单、GRANT 和 RLS 授权。管理端只使用 Publishable Key。发布请求在 PostgreSQL 冻结内容及模块，通过唯一索引防止并发入队。GitHub Actions 把快照中的公开条目和关联媒体导出，生成 Next.js 静态站点，随后把成品上传 EdgeOne。公开页面、项目详情、站内图片和 PDF 在快照独立运行。B 站播放器由访客点击加载，页面保留封面和原视频入口。访问统计是可选的异步计数。

正文支持 Markdown、GFM 表格、代码块和本地架构图图片。上传图片后用 `![图注](media:文件名)` 插入正文。封面、二维码和简历使用媒体库引用码。项目评测、业务思考、技术栈等扩展字段按条目维护。英文标题留空时详情显示中文。自定义作品放入「更多作品」并以分类组织，导航支持改名、排序和自定义外链。

## Supabase 配置

1. 打开 [项目 API Keys](https://supabase.com/dashboard/project/bkayxwjagjvexrhfyqbk/settings/api-keys)。复制 `.env.example` 为 `.env.local`，设置 `NEXT_PUBLIC_SUPABASE_URL=https://bkayxwjagjvexrhfyqbk.supabase.co` 和 `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`。重启本地开发服务或重新构建。
2. 在 [SQL Editor](https://supabase.com/dashboard/project/bkayxwjagjvexrhfyqbk/sql/new) 分别运行 `supabase/migrations/202611270001_profile.sql` 和 `202611270002_analytics.sql`。脚本创建独立的 `profile_*` 对象。运行前确认不存在同名项目对象。发布前检查表 RLS 已开启、匿名角色无表访问权限、Storage 的 `profile-private` 桶为私有。
3. 在 [认证设置](https://supabase.com/dashboard/project/bkayxwjagjvexrhfyqbk/auth/providers) 关闭公开注册、保留 Email Provider。在 [认证用户](https://supabase.com/dashboard/project/bkayxwjagjvexrhfyqbk/auth/users) 创建并确认管理员邮箱。复制该用户 UUID，在 SQL Editor 执行 `insert into public.profile_admins(user_id) values ('你的用户 UUID');`。管理员密码只输入 Supabase 控制台和站点登录页。
4. 打开本地后台，以管理员账号登录并上传一张可测试的图片。用未登录会话与普通账号分别验证读写受限。云端发布使用 GitHub Secrets 中的专用 Supabase Secret Key，见部署文档。

## 来源与素材

[agungkurniawanid/portfolio](https://github.com/agungkurniawanid/portfolio) 的 README 声明 MIT 并许可作为模板参考。该仓库 API 未识别独立许可证。本项目参考其固定侧栏、青绿色强调色、明暗主题和首页信息结构，独立实现组件与页面，并使用本地系统字体。

[tanzim-ikram/nextbase-portfolio](https://github.com/tanzim-ikram/nextbase-portfolio) 仓库包含 MIT LICENSE，版权归 Tanzim Ikram Sheikh（2026）。本项目参考 CMS 职责划分，采用独立实现、UUID 白名单和私有媒体。两份参考项目的头像、截图、简历、第三方徽标及原作者个人资料均未纳入。图标由 `lucide-react` 提供，其许可证随依赖分发。

## 内容与迁移资料

- `scripts/import/build_import.py`：解析 `scripts/import/sources/` 下四份 HTML 清单，生成确定性 UUID 和 SQL。
- `scripts/import/items.json`：95 条条目（19 文章、64 视频、12 项目），全部为草稿、无封面。
- `scripts/import/seed-final.sql`：备份旧表、清空编辑库并插入 95 条草稿。Supabase 禁止 SQL 直删 `storage.objects`，桶文件需到 Storage 控制台删除。
- `deploy/www-redirect-deploy.zip`：已验证的空白静态包，`edgeone.json` 内含 `$wwwhost` → `$host` 301 规则。

## 维护文档

- [AGENTS.md](AGENTS.md) 开发及安全约束
- [PROGRESS.md](PROGRESS.md) 八阶段进度、验证和外部配置
- [DEPLOYMENT.md](DEPLOYMENT.md) 云端、域名、发布及回滚
- [RECOVERY.md](RECOVERY.md) 独立备份与恢复
- [CHANGELOG.md](CHANGELOG.md) 变更记录

## 联系方式 / Contact

- 邮箱 / Email：[1124742205@qq.com](mailto:1124742205@qq.com)
- 个人网站 / Website：[myrenduermai.com](https://myrenduermai.com)
