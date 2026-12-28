# 变更记录

## v1.0.0 · 交接包

### 新增（不改原文件；改的是本包内的 Travel.html 副本）

- `window.TravelJournal` 标准接口层：
  - 读取：`ready`、`getState`、`getEntries`、`getEntry`、`exportData`
  - 写入：`importData`、`replaceEntries`、`upsertEntry`、`deleteEntry`
  - 交互：`focusEntry`、`editEntry`、`openAdd`、`resetView`、`back`
  - 事件：`on` / `off`、自定义事件 `traveljournal:*`
  - 配置：`configure` / `getConfig`
- iframe ↔ 父页面 postMessage 协议：
  - 已有 `travel:back` 保留并继续发送
  - 新增 `travel:ready`、`travel:entrieschange`、`travel:entryopen` 等事件
  - 新增 `travel:ping`、`travel:getState`、`travel:getEntries`、`travel:importData`、`travel:focusEntry` 等请求
- 设置弹窗新增“小组同步”面板：测试连接、上传当前手账、拉取远端、导出 JSON。
- 零依赖 Node.js 后端：手账快照（revision 乐观锁）、文件上传（multipart 或 base64 JSON）、上传文件下载和删除、健康检查、CORS、可选 Bearer token、`.env` 读取、Docker 部署。
- `examples/iframe-host.html`：可直接运行的房间父页面示例，带消息日志和常用控制按钮。
- 完整文档：接口、消息协议、数据模型、后端部署、源码结构。
- 修复副本中的持久化边界：显式保存空手账数组后，再次打开不会自动恢复示例手账（原版会恢复）。

### 保持不变

- 原桌面文件 `/Users/wbf/Desktop/Travel.html` 未修改。
- 地球主视图、球面连续缩放、卫星/街道细节、地名、年轮、星图图钉、手账卡片、整页手账、封面和本地配乐等原有界面逻辑。

### 使用边界

- 浏览器端数据仍然主要保存在本机；服务器同步是显式触发的快照覆盖，不是实时多人协同。
- 同步函数以整份快照为单位；并发写由 `expectedRevision` 返回 409，调用方需要重新读取后再重试。
- 默认 `.env.example` 里 token 为空，适合本地调试；线上请按 `docs/04-后端与部署.md` 设置 token 与 `CORS_ORIGIN`。

