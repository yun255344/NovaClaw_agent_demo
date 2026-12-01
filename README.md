# Novaclaw 静态演示站

这是 miniclaw 前端（`web/`）的纯静态构建产物 + 演示 Mock 层，用于简历/作品展示。
界面是 miniclaw 的真实 UI，数据由 `demo-mock.js` 在浏览器内存中生成，**无真实后端**，
发消息、保存设置等写操作不会真实执行，刷新后恢复演示态。

## 目录结构

```text
miniclaw-static/
├── index.html          # 入口（已注入 demo-mock.js，位于预热脚本之前）
├── demo-mock.js        # Mock 层：拦截 /api/* fetch、stub WebSocket
├── assets/             # Vite 构建产物（JS/CSS 分片）
├── fonts/  icons/      # 本地字体与图标（无外部 CDN）
├── vercel.json         # Vercel SPA rewrites
├── _redirects          # Cloudflare Pages SPA fallback
└── README.md
```

## 本地预览

```bash
# 任选其一，需带 SPA fallback 的静态服务器；python 不支持 fallback，
# 深链接会 404，但从根路径进入后由前端路由接管，预览足够：
python3 -m http.server 8788 --directory miniclaw-static
# 或
npx serve miniclaw-static
```

打开 http://localhost:8788 即以演示登录态进入主界面。

## 部署

### Cloudflare Pages（推荐）

1. 将本目录推送到 GitHub 仓库；
2. Pages → Create a project → 连接仓库，构建命令留空，输出目录填 `/`；
3. 部署完成后访问 `https://<project>.pages.dev`（SPA fallback 由 `_redirects` 提供）。

### Vercel

```bash
cd miniclaw-static && npx vercel deploy --prod
```

（SPA fallback 由 `vercel.json` 的 rewrites 提供。）

## Mock 覆盖范围

精确 mock：认证三件套、工作区列表（4 个演示工作区）、消息记录、运行会话、
定时任务、Skills、MCP、Plugins、Agent Profiles（四段 Prompt）、用量统计、计费。
其余 `/api/*` 走通用空响应兜底。

修改演示数据直接编辑 `demo-mock.js` 中「演示数据」段，无需重新构建。
