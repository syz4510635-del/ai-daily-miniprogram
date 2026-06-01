# AI Daily Mini Program / AI 日报小程序

一个基于 AIHOT Public API 的原生微信小程序 MVP。它把 AI 日报、精选动态、关键词搜索和本地收藏做成了一个可直接在微信开发者工具中打开的项目。

> Project status: early open-source release. The repository is maintained by Sun Yuanzi / 孙源梓 and is intended for learning, forking, and small deployments.

## 功能

- 日报：首页展示最新 AI 日报，按模型、产品、行业、论文、观点 5 个栏目分组。
- 精选：支持 24 小时、3 天、7 天时间窗口，支持精选/全量切换和分类筛选。
- 搜索：支持关键词搜索，例如 OpenAI、Claude、Sora、RAG。
- 收藏：所有条目可收藏到本地，也可复制收藏摘要。
- 设置：接口检测、复制数据源地址、清理本地收藏和搜索记录。

## 打开方式

1. 打开微信开发者工具。
2. 选择“导入项目”。
3. 项目目录选择本文件夹：`ai-daily-miniprogram`。
4. AppID 可先使用测试号或游客模式。公开配置默认使用 `touristappid`。
5. 开发阶段已在 `project.config.json` 里关闭 `urlCheck`，方便直接请求 AIHOT。

## 项目结构

```text
.
├── components/          # 新闻卡片组件
├── pages/               # 首页、精选、搜索、收藏、设置
├── server/              # 可选 Node.js HTTPS 代理
├── utils/               # API、配置、格式化和本地存储工具
├── app.js
├── app.json
└── project.config.json
```

## 上线前要做的事

正式小程序通常不能直接把第三方域名作为 `request` 合法域名长期依赖。更稳的做法是：

1. 准备你自己的 HTTPS 域名。
2. 部署 `server/` 里的轻量代理到云服务器、云托管或云函数。
3. 把小程序 `utils/config.js` 里的 `apiBaseUrl` 改成你的代理域名。
4. 在微信公众平台后台把你的代理域名加入 `request` 合法域名。

本项目的代理只转发 `/api/public/*`，并会带浏览器 User-Agent 请求 AIHOT，适合解决生产环境域名和 UA 兼容问题。

## 本地代理测试

```bash
cd server
node index.js
```

然后访问：

```bash
curl "http://localhost:8787/api/public/daily"
```

## 数据和版权提示

当前版本使用 AIHOT 公开 API。上线、商业化或大规模分发前，建议确认 AIHOT 对二次分发、商业使用和缓存保留的授权边界，并在小程序内保留来源名和原文链接。

## 推荐类目定位

建议将产品定位为“AI 行业资讯工具 / 科技工具 / 垂直行业简报”，避免包装成时政新闻产品。涉及用户推送、订阅消息、登录、支付、发布等能力时，需要单独补齐相应的小程序审核材料和用户授权流程。

## 贡献与维护

- 维护者：Sun Yuanzi / 孙源梓（`@syz4510635-del`）
- 贡献指南：见 `CONTRIBUTING.md`
- 维护者说明：见 `MAINTAINERS.md`
- 维护计划：见 `MAINTENANCE_PLAN.md`
- 许可证：MIT
