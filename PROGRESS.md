# 八阶段进度

## 2026-11-30 欢迎循环与后台发布验收（进行中）

- 追加发布一致性保护：首页写入 profile-release meta；构建结束核对 HTML 与任务快照 ID 一致；dispatcher 同时核对首页 meta 与 current-release.json，阻止仅版本文件更新时误报成功；版本文件禁用缓存。
- 访问采集、AI 函数已部署并实测真实 IP、服务端时间和问题入库；正式域名已绑定 auto 项目，证书与 HTTP 301 已恢复。正在排查正式域名/预览域名仍有旧 HTML 响应的问题，尚不宣称最后一次正式站自动发布验收通过。

- 用户授权核对通过后正式发布。新增 greetings 类型，16 条原有文字/图片初始化，后台可增删、原图上传、隐藏；图片沿用散沙动画，删除不恢复旧条目。
- 三份 20261130 迁移已在正确 Supabase 项目执行。真实管理员会话完成 work/career/greetings 的新增、修改、隐藏、删除与私有图片上传；Markdown/媒体快照转换、匿名读取禁止和管理员档案读取均通过；临时草稿/媒体已清理（媒体元数据按既有规则归档）。
- 修复本地构建缺少 NEXT_PUBLIC_DISPATCH_URL 时不能发布的问题，默认使用当前 Supabase 的 profile-dispatch 地址。工作成果历史文字日期保留为文本。
- 14 项测试、类型检查、本地 SQL 四类角色权限测试和生产构建通过。
- 尚待：部署采集及 AI 函数、GitHub 原子同步、云端新版本验收、正式域名切到 Git 自动发布项目与发布状态地址校准。Supabase 控制台函数页反复 Session expired，等待用户提供 sbp_ Access Token；不把尚未完成的云端步骤标记成功。

## 冰晶玻璃交互 · 本地待确认

- 按最新反馈去掉斜向扫光、底部白光脉冲和底边亮点自动游走/闪烁。底部白光保持静态，保留鼠标跟随、玻璃、色云、轻浮动和按下交互。

- 11 张首页卡片增加独立玻璃装饰层；保留内容和原有效果，添加悬停跟随与 300ms 按下激活。
- 移除页脚访问存档说明；类型检查、13 项测试与依赖审计通过。预览仍为 http://localhost:3002/，不提交 GitHub 或部署。

## 2026-11-30 本地改版待确认

- 四类代码已完成：背景布局、标题与版本记录、可编辑内容与工具类型、访问与 AI 提问档案。
- 类型检查、13 项自动测试、生产构建和依赖审计通过。新 SQL 已在本地 PGlite 验证四类角色权限；浏览器确认背景、二维码和毛玻璃弹窗效果。
- 预览使用 .next-build，地址 http://localhost:3002/；本次未提交 GitHub、未更新云数据库/函数、未部署。实际云端链路待用户确认后验收，见 docs/2026-11-30-preview.md。

## 2026-11-29 本轮 UI 正式上线

- 用户确认发布后，冻结数据库最新内容并保留结构数据；发布版本 a5be3014-133a-4050-b800-9c3a9669c571。
- CLI 已部署至现有正式项目 my-online-profile，部署 ID dpsvpb08t3qp；正式域名未迁移至 auto 项目。正式页 HTML 与本地 out/index.html SHA-256 一致，current-release.json 匹配，/tools/ HTTP 200。
- 包含全黑背景、三组作品轮播、直达原链接、工具模糊轮播、联系信息、火箭返回顶部、社区关键词及加粗打字主句、AI 前端修复。工具分类为前端展示归类，编辑库类型仍为 projects；隐藏状态继续遵守后台。
- AI 函数由站主部署并完成真实多轮对话验证；后台配置每次请求读取。9 项单测、类型检查、生产构建及依赖审计通过。
- 同步修复云端合并时 tools 模块丢失；Git 自动构建无排队任务时重建最近 deployed 内容，避免纯代码推送报无任务错误。
- 尚未完成正式域名切换：后台触发的 auto 项目仍服务 preview.myrenduermai.com，不能声称正式站一键自动发布已完成。

## 2026-11-29 云端发布接通进展（后续记录优先于历史条目）

- EdgeOne Git 项目 my-online-profile-auto，ID makers-atrw9hofucp0；首次部署 dp6cw3ks3wxh 成功。测试域名 https://preview.myrenduermai.com 已配置 CNAME、免费证书与 HTTP 301。
- Supabase profile-dispatch 已由站主通过 Dashboard 部署；Secrets 含部署 hook、允许来源和测试站校验地址。Secret 值仅保存在云端，不纳入仓库。前端 Production 环境已配置 NEXT_PUBLIC_DISPATCH_URL。
- 已核实匿名调用 401、管理员身份 RPC true、主站及 preview 跨域允许、current-release.json HTTP 200。两次成功版本已依据测试站版本自动回写 deployed。
- 触发请求使用 JSON Content-Type 与空 JSON 对象；验证提供商业务码和 deploymentId。增加 hook 格式校验及脱敏诊断。站主修正 hook Secret 并更新函数后，测试任务 2d98c327-bd0e-4d1d-813a-d6c3501736cb 触发返回 204，已进入 building。
- 当前正式域名仍在旧项目；尚待测试后台实际内容变更发布验收、正式域名切换及 Secrets 校验地址调整。托管阶段失败和 building 超时恢复尚待完善；不要误称这些路径已完成。

## 2026-11-29 一键发布改造进行中

- 已在忽略目录 backups/release-upgrade-* 保存本地发布源及公开快照；当前正式部署仍为 dphyra663xyq。
- 新增 scripts/release-source.mjs：后台作品集合以冻结发布内容为准，删除项不回流，仓库保留首页/经历/技能结构数据。新增两项合并安全测试。
- 新增 scripts/makers-build.mjs 与 npm run build:makers：原子领取 queued 任务、合并冻结内容、获取媒体、检查测试并构建；只在产物写入 current-release.json，不在构建完成时误报部署成功。
- 7 张原始机构图片保存至 public/brand-media，云端无需依赖本机媒体目录。
- 后台在触发地址缺失时拒绝创建无消费者队列，并检查触发请求响应。
- 待完成：EdgeOne 国际站重新登录后创建隔离 Git 项目；部署触发器、上线版本校验与状态回写；失败和超时恢复；端到端验收；域名切换。本阶段代码未部署，不能宣称一键发布已可用。
- 后续进展：国际站已登录，Chrome 已打开 Git 导入选择平台页。内置浏览器读取 Git 导入页多次超时，原生 Chrome 可以读页面，但点击返回 coordinate input geometry is unavailable。尚未点击成功 GitHub 连接或授权；需要用户完成 GitHub 连接入口后继续。
- 已将 profile-dispatch 本地代码改为受管理员认证保护的 EdgeOne Webhook 调用，并增加 status 动作校验云端 current-release.json 后回写 deployed；后台轮询会刷新完整版本数据。queued 超过 30 分钟可解锁，building 不盲目超时解锁，仍待平台部署状态接口来处理托管阶段失败。
- 需要云端配置 PROFILE_EDGEONE_DEPLOY_HOOK、PROFILE_RELEASE_SITE_URL、PROFILE_DISPATCH_ORIGINS；构建配置使用 npm run build:makers，输出 out，Node 22。代码未部署，云端函数尚未验证。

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
- Git HTTPS 推送连接被重置，已使用授权的 GitHub API 备份全部源码并核对 Git 文件树。初始完整代码提交为 `1862a10ba33b196b8b4312c543e194e08a2119dd`。2026-11-28 08:55 HTTPS 推送恢复，`cf39c7d` 已到 `origin/main`。
- GitHub Actions 的首次 Verify source Job 未分配运行器。注释指向账户 Billing & plans 的付款或支出限制。云端检查和自动发布需账户状态恢复或选择 Makers 原生构建途径。2026-11-28 推送后新运行 `46090449691` 仍为 failure，`runner_id=0` 且 steps 为空，限制未解除。 [GitHub Actions 运行记录](https://github.com/renduermai/my_online_profile/actions/runs/46017008601)
- 恢复步骤已记录，尚未用真实数据完成备份恢复演练。
- 下一阶段模型建议 GPT-6.2 High。

## 7 · EdgeOne · 免费预览已部署

- 文件 `DEPLOYMENT.md`、发布工作流、`edgeone.json`。从官方文档确认静态产物可通过 CLI 上传。选用直接上传项目和 GitHub Actions，公开站与管理壳共用静态文件。
- 已通过腾讯云控制台激活 Makers Free，并在全球（不含中国大陆）区域部署 `my-online-profile`。部署记录 `dpt4oio4tql1` 显示成功。外部 HTTPS 请求验证首页、后台和 robots.txt 均为 HTTP 200。预览包未包含演示内容和作品草稿。 [云端预览](https://my-online-profile-dpt4oio4tql1.edgeone.dev) · [控制台部署列表](https://console.tencentcloud.com/edgeone/makers/zone-3xxrbv9pny4u/makers-hshiwipnfg9w/deployments)
- 自动发布仍待可用的构建方式、EdgeOne API Token 和 Supabase Secret Key。云端后台的真实账号登录与媒体上传验收待完成。
- 若 GitHub Actions 的账户限制持续，可先使用免费计划直接上传经过审核的静态包，或选用 Makers 的 Git 导入及部署 Webhook。采用第二条路径时，仍需接入构建期快照和部署结果回写并完成验证。
- 下一阶段模型建议 GPT-5.3-Codex Medium。

## 8 · 域名、HTTPS 与地区验收 · 域名与 HTTPS 已生效，设备验收待测

- sitemap、robots、favicon 与分享图已生成。实际分享预览及大陆运营商无 VPN 访问仍需验收。
- 2026-11-28 已在 EdgeOne Makers 添加主域名 `myrenduermai.com`。完成 TXT 归属验证（Host `edgeonereclaim`）和 CNAME 指向 `myrenduermai.com.pages.dnsoe7.com`；免费证书状态 Deployed（RSA 2048，2027-02-26 到期，到期前 15 天自动续期），Force HTTPS 已开 301。
- 本机外部验证：`https://myrenduermai.com/` 返回 200 且标题为「renduermai · 个人作品集」；`http://` 返回 301 到 HTTPS；`/admin/` 返回 200；robots 仅禁 `/admin/` 并给出正式 sitemap；首页无占位或草稿横幅。线上仍是空白预览包，未含演示内容和草稿作品。
- 2026-11-28 已在 GitHub Actions Variables 设置 `NEXT_PUBLIC_SITE_URL=https://myrenduermai.com`。`edgeone.json` 加入 `$wwwhost` → `$host` 的 301 规则，并基于已验证的空白静态包生成 `outputs/www-redirect-deploy.zip`。用户已在 EdgeOne 添加 `www.myrenduermai.com`、DNSPod 加 `www` CNAME → `www.myrenduermai.com.pages.dnsoe7.com`，并重新上传该静态包。
- 外部验证：`https://www.myrenduermai.com/` 返回 301 且 Location 为主域名，`https://myrenduermai.com/` 仍为 200。域名跳转链路完成。
- Supabase Auth URL Configuration 已填 Site URL `https://myrenduermai.com` 和 Redirect URL `https://myrenduermai.com/**`，站主已在正式地址用真实管理员账号登录后台，Auth 回调链路可用。设备验收还需测试手机、桌面和微信浏览器，记录实际网络条件与结果。

## 云端接入跟进

- 已将用户提供的 Publishable Key 和项目 URL 写入 Git 忽略的本地环境。远程 Supabase Auth Settings 返回 HTTP 200，Email Provider 已启用，公开注册仍开启。
- 匿名接口查不到 `profile_entries`、`profile_is_admin` 与私有桶，需要在授权控制台核实和应用迁移。配置后的本地静态构建、TypeScript 和 3 项快照测试通过，后台页返回 HTTP 200。
- 用户确认域名审核通过。公开 DNS 返回 DNSPod 权威名称服务器 `knot.dnspod.net`、`gilt.dnspod.net`；2026-11-28 复查主域名无 A/AAAA，`www` 为 NXDOMAIN，HTTPS 尚不可达。官方文档确认需在 Makers 控制台「域名管理 → 添加自定义域名」按弹窗先加归属验证记录，再加控制台分配的 CNAME；记录值未在控制台外公开。等待读取实际值后配置。
- 已制作并验证 EdgeOne 空白预览包，ZIP 根目录含公开首页和后台入口，首页无占位演示内容。GitHub Actions 最新检查仍受账号账单或支出限制。
- 已通过 Supabase SQL Editor 应用两项迁移。验证结果为 11 个导航模块、7 张启用 RLS 的表、1 个私有媒体桶，匿名内容读取返回 HTTP 401。
- 作品区已录入 5 条 B 站视频和 22 条微信公众号草稿。公众号链接已去重，微信原文返回验证页，首图待补。所有条目均为草稿。
- 已关闭公开注册并验证 Email Provider 仍启用。已将站主指定的 Auth 账号绑定为唯一管理员，SQL 核验通过。真实后台登录待账号本人验证。
- 首页和公众号文章列表均通过首图直达微信原文的静态产物检查。未补齐首图的公众号条目继续保留为草稿。
- 公众号前 3 条草稿已按站主确认的顺序关联首图，覆盖 LangGraph 入门、LangChain 输出解析器与 LangChain Agent。图片位于私有媒体桶，数据库更新返回 3 条。草稿发布状态保持不变。
- 2026-11-28 11:13 已按站主确认清空旧编辑库并导入四份清单：`scripts/import/build_import.py` 解析 HTML，`scripts/import/seed-final.sql` 备份旧表后清库并插入 95 条草稿（19 公众号文章 + 49+15 B站视频 + 12 GitHub 项目）。直接删除 `storage.objects` 触发 Supabase 42501 保护，桶文件需在 Storage 控制台手动删除。匿名读库仍被 RLS 拒绝，站主已在后台核对条数正确。后台首次显示「待确认标题」疑为页面缓存，需强制刷新复核。

## 2026-11-28 会话汇总 · 交接

- **完成**：本地整站草稿预览工具链（`npm run preview` → `out-preview/`）；主域名与 www 域名接入 EdgeOne、TXT 归属验证、CNAME、免费 HTTPS 证书、Force HTTPS 301；GitHub Actions Variable `NEXT_PUBLIC_SITE_URL`；Supabase Auth Site URL / Redirect URL；站主真实账号登录后台；编辑库全量替换为 95 条真实标题与链接。
- **重要位置**：导入脚本 `scripts/import/build_import.py`、导入数据 `scripts/import/items.json`、最终 SQL `scripts/import/seed-final.sql`、www 跳转静态包 `deploy/www-redirect-deploy.zip`（内容里附 `edgeone.json` 规则）。原文件仍在 `E:\codex\2026-11-27\files-pasted-by-the-user-my\outputs\`。
- **线上状态**：`https://myrenduermai.com/` 与 `www` 均可访问，www 301 到主域名，后台 200；线上仍是空白预览包，95 条都是草稿，访客看不到作品。
- **未完成**：Storage 桶文件物理删除确认；后台强制刷新确认标题；挑选条目设为 published；本地生成正式快照并直接上传 EdgeOne（GitHub Actions 运行器仍受账户限制）；手机/桌面/微信浏览器与大陆运营商验收；把本地领先提交同步到 GitHub；配置 EDGEONE_API_TOKEN 与 SUPABASE_SECRET_KEY 以恢复自动发布。
- **已知限制**：直接删 `storage.objects` 被 Supabase 42501 拒绝；匿名 Publishable Key 读 `profile_entries` 返回 401，核对数据需在后台或 SQL Editor；本机内存不足导致 Next 构建偶发 OOM，发布包基于已验证的空白包生成。

## 2026-11-28 新版首页 · 待上线

- 按站主要求把首页改为分块单页：`app/portfolio.tsx`、`app/style.css`、`app/page.tsx`、`lib/snapshot.ts`、`lib/schema.ts`、`scripts/snapshot.mjs`、`app/[kind]/page.tsx`。
- 区块顺序：欢迎区（你好，我是 小新 / Hi, I'm Shane）、我的经历（6 个机构图标 hover 悬浮，文字占位）、我的技能（7 项横向条形图）、我的项目（GitHub）、我的技术文章（微信）、我的 B 站（空城计算器一行 + 小新的转行日记一行）、左侧「小工具」导航与占位页。
- 新增 `tools` 内容类型；小工具即使没有条目也在导航和静态路由中保留。
- 发布源 `scripts/import/publish-source.json`（109 条公开条目：home 1、timeline 6、skills 7、projects 12、articles 19、videos 64）由 `scripts/import/build_publish_source.py` 生成；`npm run snapshot` 校验通过。
- 生产构建通过（119 个静态页），`npm test` 6 项通过。已核对首页输出包含全部区块与 95 张作品卡片，`/tools/` 返回占位页。
- 部署包：`deploy/site-20261128.zip`（2.1 MB）。**尚未上传 EdgeOne**，上传 Production 后本站即显示新版内容。上传后需重新检查首页、各详情、www 跳转与后台。

## 2026-11-28 文章清单筛选与关键词

- 技术文章改为清单式：顶部按分类筛选（全部 / PersonalAI / RAG / tips / 实战 / 知识），每条序号 + 最多 3 个关键词灰框 + 标题；去掉 URL 显示，整行点击仍跳微信原文。
- 新增数据库列 `profile_entries.keywords text[]`（迁移 `supabase/migrations/202611280001_keywords.sql`），19 篇文章均填入 Top3 关键词，后台编辑器增加「关键词」输入框（用 `|` 分隔，最多 3 个），`payloadText` 纳入关键词以便触发发布对比。
- 关键词来源：微信原文抓取（约 10 篇成功，其余因「环境异常」验证页按标题与系列上下文提取），已在 README 说明可手动改。示例：`FastGPT | RAG | 零代码`、`LangChain | ChromaDB | RAG`。
- `npm run check` 与 `npm test`（6 项）通过；快照含 19/19 关键词；构建通过；截图确认筛选与关键词渲染正常、无 URL 文本。

## 2026-11-28 最终界面 · 待上传

- 经历区移入左侧边栏「小工具」下方，竖排 7 个机构 logo（哈理工、华东师大、SMG、明略、爱奇艺、bilibili、马上消费），使用用户提供的原图（未裁边/未透明），hover 在右侧弹出机构名；主内容区不再显示经历区块。
- 技能条形图每项加技术栈图标（react-icons/si + lucide）；右侧新增同色系经历雷达图（产品/数据分析/传媒洞察/营销调研/AI），hover 显示对应经历明细。
- 技术文章清单：顶部分类筛选、序号 + 3 个关键词灰框 + 标题，URL 不显示但整行跳原文。
- 构建通过（`experimental.cpus:2` 降低内存占用），`npm test` 6 项通过。
- **最终部署包**：`deploy/site-20261128.zip`（2.96 MB），含 7 个机构图标和 www→主域名 301 规则。等待用户上传 EdgeOne Production；上传后需验证首页、侧栏图标、雷达图、文章跳转、www 和后台。

## 2026-11-28 瀑布流首页改版

- 首页改为用户指定的三列网格（`app/home-board.tsx`）：你好(翻转卡) / 技能雷达图(点击放大弹层) / 我的经历(错落出场+悬浮) / 工作成果(图标变形) / 社区影响力(逐字敲出) / 兴趣搭子(横向滚动) / 小工具(悬停上浮) / GitHub(水波纹) / AI 助手(弹窗对话) / 职业规划(进度圈) / 联系我(水波纹)；电脑 3 列、平板 2 列、手机 1 列；点击跳下方对应区域；滚动入视口才入场。
- 侧边栏在首页隐藏（`.no-sidebar`），主题/EN 改为右上角浮动按钮；EN 全站翻译含新卡片。
- 经历图标修正 bilibili/华东师大错位（源文件 `13_25_13-5.png`=bilibili，`13_25_09-2.png`=华东师大）；条目补英文名并加官网链接，点击新标签打开。
- 卡片内容纵向撑满（尾部元素贴底）。
- AI 助手：`supabase/functions/ai-chat/index.ts`（读 `profile_settings` 的 ai_key/ai_base/ai_model 代理百炼，CORS 复用 PROFILE_ANALYTICS_ORIGINS）；迁移 `202611280002_ai_chat.sql` 预置 base/model、key 由站主在后台灵石区填写（勿提交真实 key）。前端优先走 Edge Function，无配置时弹设置框。
- 待办：Edge Function 需部署（本机无 supabase CLI，需 Dashboard 手动创建或装 CLI）；填写 ai_key 后对话才可用。

## 2026-11-29 发布队列修复与手动部署

- 根因确认：后台展示开关只更新 Supabase 编辑库；公开站由 EdgeOne 静态快照提供。GitHub Actions 因账户 Runner 限制无法领取 `queued` 任务，旧任务 `f2a2c7fb-3ccb-4a55-b290-f0285d1d9db7` 长期排队并锁住发布按钮。
- 编辑库此前保留 90 条历史草稿，与本地 110 条发布源不一致，导致 `simple_claude` 的开关方向和当前线上状态相反。已按站主本次操作意图将其设为隐藏，并以本地发布源为基线对齐数据库：90 条展示、5 条隐藏、0 条草稿。
- 生产快照 `a202fd70-dc6b-4875-b8dc-148c6348457b` 构建成功，`npm run check` 与 6 项单测通过；EdgeOne CLI 部署 ID `dphyra663xyq`。
- 外部验证：正式域名首页与本地 `out/index.html` 的 SHA-256 完全一致；首页无 `simple_claude`，对应详情返回 404，www 仍 301 到主域名。
- 旧排队任务已标记失败；Supabase 新登记已部署版本 `1360852c-b3e2-4dd7-9c37-60e11fd5decb`，待处理任务为 0。GitHub Actions Runner 恢复前，后台一键发布仍缺少可执行构建器，生产更新继续走本地快照、验证和 EdgeOne CLI。
