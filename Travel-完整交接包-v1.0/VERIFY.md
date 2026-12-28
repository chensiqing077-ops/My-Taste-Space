# 验收记录

验收时间：2026-12-28（Asia/Shanghai）

## 环境

- Node.js 24.22.3（服务端要求 ≥18；未用 24 独有特性）
- Chrome 159（headless，1440×900 桌面与 390×844 移动视口）
- macOS
- Docker 未在本机安装，因此 Dockerfile / Compose **未实际执行**；Node 服务、`.env.example` 和 Nginx 示例已按标准写法提供

## 服务端自动测试

```bash
node server/tests/smoke.mjs
```

结果：**PASS · 18 checks**

覆盖：静态页面 / 源文件、health、token、空快照、PUT 版本、409 冲突、422 校验、JSON base64 上传、multipart 中文文件名上传、下载、列表、删除、CORS 预检、分组摘要列表。

## 前端联调（真实 Chrome + 本地 Node 服务）

- `Travel.html` 正常加载（原界面视觉无改动回归；完整地球 / 设置 / 手账界面由现有界面层继续负责）
- `TravelJournal.ready` 解析、`getState`、`getEntries`、`getEntry`、`exportData`
- `importData` 的 merge / replace；`upsertEntry`；`deleteEntry`；非法经度返回 `INVALID_LONGITUDE`
- 写入后页面统计/地球标记更新；刷新后数据仍在
- `replaceEntries([])` 清空后刷新仍为空（本次新修正）；用服务端快照 `pull` 可恢复 5 条
- `focusEntry('hz2')` 打开摘要卡；`editEntry('hz2')` 打开整页手账且可编辑；原保存按钮保存 note 成功
- iframe 父页面 ↔ Travel：`ready`、`getState`、`getEntries`、`entrieschange`、`entryopen`、`journalopen`、`configure`、`importData`、`focusEntry`、`editEntry`、`sync` 事件
- `TravelJournal.sync.health / getRemote / push / pull / uploadFile` 可连通本地服务
- “设置 → 小组同步”面板：自动回填、测试连接、上传、带确认的拉取、导出 JSON
- 父页面自动 `apiBase/collection` 配置（query → `travel:configure`）正常

## 打包后验证

- zip 用 Python 标准库 `zipfile` 生成（UTF-8 文件名），`testzip()` 返回无损坏。
- 解压到全新临时目录后再次运行 `node server/tests/smoke.mjs` → **PASS · 18 checks**。
- 用解压后的包启动服务，打开 `/examples/iframe-host.html`：状态显示“已就绪 · 5 条手账 · 接口 v1.0.0”，`TravelJournal` 存在，`getEntries` 返回 5 条，`sync.health` 和 `sync.push()` 成功（revision 1）。

## 已知限制（有意保留）

- 云平台/域名账号不在我手里，无法实际创建一个公网 URL；部署配置和步骤已包含。
- 同步是整份快照覆盖 + revision 冲突，不是实时协作或逐条合并。
- iframe 消息和 JSON 快照里的图片/音乐是 base64，数据很大时请优先用 `sync.*` / HTTP 上传，而不是每次 `postMessage` 全量传。
- 默认关闭 token 仅适合本机；线上请设置 token / HTTPS / 精确 CORS。
