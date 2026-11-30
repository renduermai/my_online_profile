# my_online_profile 开发约定

- 公开网站构建于静态快照。访客浏览时无需查询编辑库、GitHub 或私有 Storage。异步统计调用失败不阻塞渲染。
- `app/` 是 Next.js 页面，`app/admin/` 是管理端，`lib/` 管理内容结构与客户端，`scripts/` 管理发布流程，`supabase/migrations/` 管理数据库权限及演进。
- 增加内容字段先看 `lib/schema.ts`、编辑器、快照白名单和公开渲染，并检查旧快照兼容性。内容变更走后台，配置和迁移走版本控制。
- 权限在 PostgreSQL 执行，保留 RLS。管理员由 Auth UUID 授权，私有 Storage 有独立策略。禁止浏览器端使用 Secret Key、服务端 Token 或数据库密码。
- 云端发布必须经过已授权的生产工作流，通过静态包验证后再切换。发布失败时保留上一正常部署。公司外或私人数据须经所有者同意才能公开。
- 更改后执行生产构建、类型检查、测试和依赖审计。数据库迁移应检查未登录、普通账号和管理员三种角色。保留未验证项，更新 PROGRESS.md 和 CHANGELOG.md。
- 需要审阅的云资源、费用、生产域名及上线操作以用户明确授权为前提。
- 每次经用户确认的发布，同时更新 `content/versions.ts` 顶部条目，用简洁要点记录该版本主要变化；未发布的版本标注“本地预览”。

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
