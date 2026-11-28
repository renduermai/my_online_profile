# 云端部署与上线

## EdgeOne Makers

本地整站草稿预览产物位于 `out-preview/`，包含未公开条目且已设置 `robots.txt` 全站禁抓。它只用于人工检查，任何情况下都不要上传 EdgeOne、提交仓库或当作生产快照；生产发布只读取 `out/`。

使用 [Makers 控制台](https://console.tencentcloud.com/edgeone/pages) 创建免费静态站，选择全球可用区（不含中国大陆）。项目名使用 `my-online-profile` 或控制台可用名称，GitHub 仓库名仍是 `my_online_profile`。

发布任务由 GitHub Actions 完成，因此生产项目从「直接上传」入口创建。Makers 原生 Git 导入也支持构建，但与当前直接上传项目模式互斥。若选原生 Git 导入，需另作发布快照存储与触发设计。首次可手动上传静态 `out/`。 [直接上传文档](https://pages.edgeone.ai/document/direct-upload) · [GitHub Actions 文档](https://pages.edgeone.ai/document/using-github-actions)

```powershell
npm ci
npm run snapshot -- content/bootstrap.json
$env:REQUIRE_RELEASE='1'
npm run build
```

此步骤生成空白正式快照和后台壳。构建前填写 `.env.local`。也可先本地写入已审核的首版资料，然后使用对应快照构建。上传前检查 `out/`、页面文案和本地附件，取得所有者上线确认。控制台预览地址只在实际部署后记录。

上线前核对控制台实际额度和官方免费计划。Makers 当前文档列出每月 500 次构建、300 万次边缘函数调用和 100 万次云函数调用。本站的公开直传成品不依赖这两种运行时函数。 [免费版配额](https://pages.edgeone.ai/zh/document/limits-and-quotas)

## GitHub Actions

在 [仓库 Actions 配置](https://github.com/renduermai/my_online_profile/settings/secrets/actions) 添加 Variables：

| 变量 | 值 |
| --- | --- |
| NEXT_PUBLIC_SUPABASE_URL | https://bkayxwjagjvexrhfyqbk.supabase.co |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Supabase 项目 API Keys 的 Publishable Key |
| NEXT_PUBLIC_SITE_URL | 当前正式访问地址，先用已验证的 EdgeOne URL |
| EDGEONE_PROJECT | Makers 控制台实际项目名 |
| PROFILE_RELEASE_ENABLED | 审核并完成初始化后设为 1 |
| NEXT_PUBLIC_ANALYTICS_URL | 可选统计函数 URL |
| NEXT_PUBLIC_DISPATCH_URL | 可选即时发布派发函数 URL |

添加 Secrets `SUPABASE_SECRET_KEY`（Supabase 项目 API Keys 的 Secret Key）和 `EDGEONE_API_TOKEN`（[Makers API Token](https://pages.edgeone.ai/document/api-token)）。密钥保存在 Actions Secrets。初次启用先核对项目名，CLI 在未找到对应项目时可能创建新项目。工作流源码中固定 CLI 版本，发布时未配置的开关会跳过任务。

后台「发布当前编辑库」冻结状态为待随快照公开、且所属模块启用的记录。Actions 定时检查队列，也可在 GitHub 的 Actions → Publish content snapshot → Run workflow 触发默认分支。GitHub 定时任务可能延迟，公开仓库长期无活动时可能被 GitHub 停用。每次任务会归档成品 30 天，生产切换由 EdgeOne CLI 管理。若构建前后任一步失败，检查 Actions 日志。若任务强制取消或平台超时且记录卡在 building，首先确认对应 Actions 已终止。核对线上 `/release/<id>/version.json` 能否读到同一个 id，并据此在 SQL Editor 把该记录的 status 改成 deployed 或 failed，补填 finished_at 和错误描述，之后可以重试。

配置即时触发时，在 GitHub 创建仅限本仓库、Actions 读写权限的 fine-grained token。将其存为 Supabase Edge Functions Secret `PROFILE_GITHUB_ACTIONS_TOKEN`，并设置 `PROFILE_DISPATCH_ORIGINS` 为允许访问后台的来源列表。默认分支若非 main，再设置 `PROFILE_DEFAULT_BRANCH`。运行 `supabase functions deploy profile-dispatch --project-ref bkayxwjagjvexrhfyqbk`，在 GitHub Actions Variables 和本地环境设置 `NEXT_PUBLIC_DISPATCH_URL=https://bkayxwjagjvexrhfyqbk.supabase.co/functions/v1/profile-dispatch`。派发函数验证用户会话、管理员身份和已有队列，GitHub Token 保存在服务端。函数异常时队列保留。

发布记录标记已部署表示 CLI 当次成功退出。正式验收需额外检查主站首页和版本标记，通过后台重发上一快照或在 EdgeOne 控制台恢复之前部署。后台回滚重新构建历史数据、媒体与当前代码。需要完全复现历史应用代码及资源时使用原始静态包，或执行 EdgeOne 原版回退，并同步更新发布记录。

当前仓库的 GitHub Actions 任务在启动运行器之前受到账号账单或支出限制。免费计划下可先使用 Makers 控制台直接上传已构建静态包。若长期使用 Makers 原生构建，可另建 Git 关联项目，通过服务端保管的部署 Webhook 触发，接入构建期快照与发布结果回写后再切换生产域名。 [GitHub 检查记录](https://github.com/renduermai/my_online_profile/actions/runs/46017008601) · [Makers 部署触发文档](https://pages.edgeone.ai/document/create-deploys)

## 统计

可选运行 Supabase CLI `supabase functions deploy profile-analytics --project-ref bkayxwjagjvexrhfyqbk`，在 Supabase Edge Functions Secrets 配置逗号分隔的 `PROFILE_ANALYTICS_ORIGINS`，只填实际访问的来源（协议和域名）。然后将 `https://bkayxwjagjvexrhfyqbk.supabase.co/functions/v1/profile-analytics` 写入构建变量。公开采集只聚合日期、事件名和路径，不记录访客标识。统计会受机器人、浏览器拦截或网络情况影响，适合作为浏览趋势参考。若项目额度紧张，移除端点配置并重新构建。

## 域名及验证

用户确认域名购买与实名认证完成后，在 EdgeOne 项目添加 `myrenduermai.com` 与 `www.myrenduermai.com`。按域名面板显示的记录类型和值设置腾讯云 DNS，验证后启用平台 HTTPS，并在平台重定向配置把 www 缓慢切换到主域名。具体记录值由 EdgeOne 控制台分配：进入项目详情 →「域名管理」→「添加自定义域名」，弹窗会给出一条归属验证记录，通过后再给出需添加的 CNAME 记录。2026-11-28 已完成主域名接入：权威 NS 为 `knot.dnspod.net`、`gilt.dnspod.net`；归属验证 TXT 的 Host 为 `edgeonereclaim`；CNAME 记录 Host `@` → `myrenduermai.com.pages.dnsoe7.com`。免费证书状态 Deployed（RSA 2048，2027-02-26 到期，自动续期），Force HTTPS 301 已开启。外部验证首页 200、`http://` 301 跳转、`/admin/` 200、robots 仅禁后台。`www` 的跳转不用控制台规则：`edgeone.json` 里配置 `{"source":"$wwwhost","destination":"$host","statusCode":301}`，适用于自定义域名，重新部署静态包后生效。本地已生成 `outputs/www-redirect-deploy.zip`（基于已验证空白包，只增加该规则）。已验证 `www` CNAME → `www.myrenduermai.com.pages.dnsoe7.com`，`https://www.myrenduermai.com/` 返回 301 到主域名，主域名仍 200。之后在 Supabase Authentication → URL Configuration 填写主站 Site URL，使用邮箱跳转时在白名单中添加精确的正式回调路径。管理页面生成 noindex。

在正式地址验证 HTTPS、重定向、favicon、sitemap、媒体、后台权限、发布和回滚。由中国大陆实际运营商网络关闭 VPN 后验证，记录城市、运营商、设备、微信浏览器结果和访问失败路径；免费境外加速的可达性需要实测。香港服务器迁移时，将 `out/` 部署到支持目录 index.html 的 HTTPS 静态服务器，更新云任务的上传和版本切换步骤，保留 Supabase 权限配置。
