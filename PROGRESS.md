# 八阶段进度

## 1 · 原版检查及初始化 · 本地验收完成

- 已建立独立目录与目标 Git remote。GitHub API 返回目标仓库分支列表为空。
- 已核对两份参考项目的许可证声明，检查前端原版 App Router、固定侧栏、主题、Google Jost、API routes、中间件及数据库迁移目录。原版依赖认证、动态接口和第三方服务，整站无法直接当成静态包。
- 原版包含访客 IP 与指纹记录迁移，后台参考脚本的 Storage 权限覆盖全体登录用户。本项目使用独立、收敛的权限和数据结构。
- 相关文件 `README.md`、`AGENTS.md`。Git 传输连接被重置后，经 GitHub 源码存档完整下载并解包前端原版 `06e1ff7c76009e258b81302d7b4205e0d937161f`，也下载了后台参考源码。
- 前端原版的锁文件在 npm 10 默认安装缺少 `@swc/helpers`，锁定树审计报告 25 项（1 严重、13 高、10 中、1 低）。隔离目录使用兼容安装及本地 Supabase 占位地址，开发服务器的首页、项目列表、博客列表均返回 HTTP 200。交付项目独立依赖树审计为 0 项。
- 原版生产构建在本地占位 URL、Anon Key 和 Service Role Key 下通过，Next.js 生成 59 个静态页面并保留动态路由和中间件。原版 GitHub 统计接口返回 403，构建继续完成。未连接原作者数据库。
- 下一阶段模型建议 GPT-5.3-Codex Medium。

## 2 · 公开站 · 本地可浏览

- 文件 `app/`、`content/demo.json`、`lib/schema.ts`。首页、各展示模块、详情、时间线筛选、Markdown、中文版与英文版、主题切换、移动端导航。
- 以明确标识的占位资料提供本地预览。部分展示模块在填充内容之前自动隐藏。
- 实际浏览器测试 390×844 与 1280×900，无页面横向溢出，侧栏、手机菜单、中英文切换、主题切换、项目详情均通过。访问 [本地公开站](http://localhost:3000/)。
- 待补齐真实资料、本人许可的素材与中英文详情。自定义作品当前使用一个可改名的聚合模块，按分类组织。后续若需多个独立自定义导航路由，可扩充模块模型。
- 下一阶段模型建议 GPT-5.3-Codex High。

## 3 · Supabase · 迁移与代码已实现，目标项目未接通

- 文件 `supabase/migrations/`、`.env.example`、`lib/supabase.ts`。UUID 白名单、角色授权、私有媒体存储、版本控制 SQL。
- 真实项目 API 配置、认证和 Storage 网络测试待完成。需要项目 API Keys 中的 Publishable Key 写入 `.env.local`，执行两份迁移，关闭公开注册，创建管理员并填入 UUID。无需把密钥发到对话。
- 两份 SQL 迁移在本地 PGlite 实际运行，通过匿名与普通账号拒绝、管理员白名单、Storage 策略、媒体引用保护、并发队列约束、历史重发和统计计数测试。此测试使用兼容的 Auth/Storage 表，云端网关尚未连接。
- 下一阶段模型建议 GPT-6.2 High。

## 4 · 管理后台 · 已实现核心路径，目标项目端到端待测

- 文件 `app/admin/`、`app/admin.css`。实现后台登录入口、内容列表和编辑、批量状态、条目草稿预览、导航配置、媒体库、发布中心、访问统计、灵石区。
- 媒体替换上传独立版本，编辑人员使用新引用码替换原引用。被内容引用的对象无法归档。归档保留二进制以支持历史回滚，物理清理需在受控维护时处理。
- 预览以单条编辑为单位；整站草稿预览已实现：后台导出编辑库 → `npm run preview -- <导出文件> [媒体目录]` → 独立 `out-preview/`，含草稿/隐藏条目、醒目横幅和全站禁抓，不会进入生产产物。可编辑的独立自定义导航模块、部分资源容量自动探测待实现。数据库容量、部署状态及配额无可靠来源时显示未知。
- [本地后台](http://localhost:3000/admin/) 在未配置时显示连接提示，浏览器验证通过。
- 下一阶段模型建议 GPT-6.2 High。

## 5 · 快照发布 · 本地实现，云端未验证

- 文件 `scripts/`、`tests/`、`.github/workflows/release.yml`、`supabase/functions/`。冻结发布内容，收集显式引用的私有媒体，静态导出，Actions 使用开关与顺序发布。用历史记录创建新的回滚任务。可配置即时派发函数，定时云任务负责补偿。
- 当前单元测试 3 项通过，覆盖草稿及隐藏模块隔离、引用重写、非法链接和外部封面排除。仍需实测云端切换、失败保护与回滚。
- 在无 Supabase 配置的另一套生产导出中，已发布项目详情和嵌入图片均返回 HTTP 200，草稿 URL 返回 404，整个成品未匹配草稿标记。该测试未暂停用户的 Supabase 实例。
- 下一阶段模型建议 GPT-5.3-Codex Medium。

## 6 · 测试与 GitHub 备份 · 源码已备份，云端检查受阻

- 文件 `.github/workflows/check.yml`、`RECOVERY.md`。Node.js 22、Next.js 16.4.6 生产静态构建、TypeScript、3 项单元测试、依赖审计和本地浏览器验证通过。确认真实环境文件、备份、快照与媒体目录被 Git 忽略。
- Git HTTPS 推送连接被重置，已使用授权的 GitHub API 备份全部源码并核对 Git 文件树。初始完整代码提交为 `1862a10ba33b196b8b4312c543e194e08a2119dd`。
- GitHub Actions 的首次 Verify source Job 未分配运行器。注释指向账户 Billing & plans 的付款或支出限制。云端检查和自动发布需账户状态恢复或选择 Makers 原生构建途径。 [GitHub Actions 运行记录](https://github.com/renduermai/my_online_profile/actions/runs/46017008601)
- 恢复步骤已记录，尚未用真实数据完成备份恢复演练。
- 下一阶段模型建议 GPT-6.2 High。

## 7 · EdgeOne · 免费预览已部署

- 文件 `DEPLOYMENT.md`、发布工作流、`edgeone.json`。从官方文档确认静态产物可通过 CLI 上传。选用直接上传项目和 GitHub Actions，公开站与管理壳共用静态文件。
- 已通过腾讯云控制台激活 Makers Free，并在全球（不含中国大陆）区域部署 `my-online-profile`。部署记录 `dpt4oio4tql1` 显示成功。外部 HTTPS 请求验证首页、后台和 robots.txt 均为 HTTP 200。预览包未包含演示内容和作品草稿。 [云端预览](https://my-online-profile-dpt4oio4tql1.edgeone.dev) · [控制台部署列表](https://console.tencentcloud.com/edgeone/makers/zone-3xxrbv9pny4u/makers-hshiwipnfg9w/deployments)
- 自动发布仍待可用的构建方式、EdgeOne API Token 和 Supabase Secret Key。云端后台的真实账号登录与媒体上传验收待完成。
- 若 GitHub Actions 的账户限制持续，可先使用免费计划直接上传经过审核的静态包，或选用 Makers 的 Git 导入及部署 Webhook。采用第二条路径时，仍需接入构建期快照和部署结果回写并完成验证。
- 下一阶段模型建议 GPT-5.3-Codex Medium。

## 8 · 域名、HTTPS 与地区验收 · 等待正式上线确认

- sitemap、robots、favicon 与分享图已生成。域名、重定向、证书、实际分享预览及大陆运营商无 VPN 访问需要验收。
- 需要域名购买及审核完成后按控制台分配的实际 DNS 值验证。正式公开发布前请确认内容及授权。
- 设备验收还需测试手机、桌面和微信浏览器，记录实际网络条件与结果。

## 云端接入跟进

- 已将用户提供的 Publishable Key 和项目 URL 写入 Git 忽略的本地环境。远程 Supabase Auth Settings 返回 HTTP 200，Email Provider 已启用，公开注册仍开启。
- 匿名接口查不到 `profile_entries`、`profile_is_admin` 与私有桶，需要在授权控制台核实和应用迁移。配置后的本地静态构建、TypeScript 和 3 项快照测试通过，后台页返回 HTTP 200。
- 用户确认域名审核通过。公开 DNS 返回 DNSPod 权威名称服务器，主域名与 www 暂无可用网站解析，HTTPS 尚不可达。等待 Makers 项目分配实际 DNS 记录值。
- 已制作并验证 EdgeOne 空白预览包，ZIP 根目录含公开首页和后台入口，首页无占位演示内容。GitHub Actions 最新检查仍受账号账单或支出限制。
- 已通过 Supabase SQL Editor 应用两项迁移。验证结果为 11 个导航模块、7 张启用 RLS 的表、1 个私有媒体桶，匿名内容读取返回 HTTP 401。
- 作品区已录入 5 条 B 站视频和 22 条微信公众号草稿。公众号链接已去重，微信原文返回验证页，首图待补。所有条目均为草稿。
- 已关闭公开注册并验证 Email Provider 仍启用。已将站主指定的 Auth 账号绑定为唯一管理员，SQL 核验通过。真实后台登录待账号本人验证。
- 首页和公众号文章列表均通过首图直达微信原文的静态产物检查。未补齐首图的公众号条目继续保留为草稿。
- 公众号前 3 条草稿已按站主确认的顺序关联首图，覆盖 LangGraph 入门、LangChain 输出解析器与 LangChain Agent。图片位于私有媒体桶，数据库更新返回 3 条。草稿发布状态保持不变。
