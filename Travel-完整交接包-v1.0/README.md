# Travel Journal · 完整交接包 v1.0

> 给组长 / 开发同学：把旅行地球手账接入现有房间、读取或写入手账、导出备份、上传到服务器和部署上线所需的内容都在这个压缩包里。

## 1. 先看这里

| 想做什么 | 看哪里 |
| --- | --- |
| 直接体验 | 双击 **Travel.html**（离线可运行；接口已内置） |
| 看怎么接房间 | 用服务启动后打开 **`/examples/iframe-host.html`**，或看 [docs/02-iframe消息协议.md](docs/02-iframe消息协议.md) |
| 看代码接口 | [docs/01-接口文档.md](docs/01-接口文档.md) · `window.TravelJournal` |
| 看数据结构 | [docs/03-数据模型与导入导出.md](docs/03-数据模型与导入导出.md) |
| 跑后端 / 部署上线 | [docs/04-后端与部署.md](docs/04-后端与部署.md) · `server/` · `Dockerfile` |
| 找源码位置 | [docs/05-源码结构.md](docs/05-源码结构.md) |

## 2. 包内文件

```text
Travel-完整交接包-v1.0/
├── Travel.html                  # 已内置接口层的单文件完整应用
├── README.md                    # 本文件
├── CHANGELOG.md
├── VERIFY.md                    # 验收记录
├── SHA256SUMS.txt               # 文件校验和
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
├── .env.example                 # Docker Compose 环境变量示例
├── docs/
│   ├── 01-接口文档.md
│   ├── 02-iframe消息协议.md
│   ├── 03-数据模型与导入导出.md
│   ├── 04-后端与部署.md
│   └── 05-源码结构.md
├── examples/
│   ├── iframe-host.html          # 房间/父页面接入示例（带消息日志）
│   └── mini-import.json          # 可导入的示例手账
├── deploy/
│   └── nginx.conf.example
└── server/
    ├── server.mjs               # 零依赖 Node.js 后端
    ├── package.json
    ├── .env.example
    ├── README.md
    ├── data/                    # 运行后产生手账快照和上传文件
    └── tests/smoke.mjs          # 后端自动验收：18 项检查
```

`Travel.html` 约 10.5 MB，因为地球纹理和示例照片/音乐都内嵌在单文件里，不依赖 npm 构建。

## 3. 本地马上跑起来

需要 Node.js 18 或更高版本（推荐 20 LTS）。

```bash
cd server
node server.mjs
```

打开：

- 主应用：http://127.0.0.1:8787/
- 房间接入示例：http://127.0.0.1:8787/examples/iframe-host.html

`server` 默认监听 `127.0.0.1:8787`，默认**不要求 token**，仅适合本机联调。
切到设置（右上角滑杆图标）→ **小组同步**，在“服务地址”填 `http://127.0.0.1:8787/api` 即可测试连接、上传手账、拉取远端。

要启用 token，把 `server/.env.example` 复制成 `server/.env`，设置 `TRAVEL_API_TOKEN` 后重启服务；再在页面的“令牌 token”里填同一个值。线上部署请务必阅读 [docs/04-后端与部署.md](docs/04-后端与部署.md)。

## 4. 组长接房间的最短路径

### 方式 A：iframe 嵌入 + postMessage（推荐）

```html
<iframe
  src="https://travel.example.com/Travel.html?parentOrigin=https%3A%2F%2Froom.example.com&collection=team"
  style="width:100%;height:720px;border:0">
</iframe>
```

父页面监听 `travel:ready` 后发请求：

```js
let req = 0;
const child = iframe.contentWindow;
child.postMessage({ type: 'travel:getState', requestId: ++req }, 'https://travel.example.com');

window.addEventListener('message', e => {
  if (e.source !== child) return;
  if (e.data?.type === 'travel:state') console.log(e.data.data);
});
```

完整的请求/响应表、安全注意事项和更多例子在 [docs/02-iframe消息协议.md](docs/02-iframe消息协议.md)。

### 方式 B：同页面直接使用 `window.TravelJournal`

```js
await TravelJournal.ready;
const entries = TravelJournal.getEntries();
const summary = TravelJournal.getState();
await TravelJournal.importData({ entries }, { mode: 'merge' });
```

不必等页面渲染完再调用；`await TravelJournal.ready` 会等地球、IndexedDB 和示例数据准备完成。全部方法见 [docs/01-接口文档.md](docs/01-接口文档.md)。

## 5. 前后端联调（可选）

1. 先启动 `server/server.mjs`。
2. 从服务提供的地址打开 `Travel.html`（例如 `http://127.0.0.1:8787/`），不要用 `file://` 去请求本机接口，否则要自己填服务地址。
3. 在设置 → 小组同步中：
   - **测试连接**：读取健康检查和当前 revision；
   - **上传当前手账**：把浏览器中的全部手账存成服务端 JSON 快照；
   - **拉取远端手账**：确认后用远端快照覆盖本机手账；
   - **导出 JSON**：下载一份可直接导入的备份。
4. 换台电脑时：在新电脑的 Travel 里用同一个 `apiBase + collection` 拉取，或把导出的 JSON 文件交给对方用 `TravelJournal.importData()` 导入。

接口细节、curl 示例和响应字段见 [docs/04-后端与部署.md](docs/04-后端与部署.md)。

## 6. 验收方式

```bash
node server/tests/smoke.mjs
# PASS · 18 checks
```

这份自动测试会真实拉起服务，验证静态托管、鉴权、空快照、上传的快照版本冲突、JSON base64 上传、multipart 上传、下载/删除、CORS 和分组筛选。

前端部分已在 Chrome 里实测：

- `TravelJournal.ready` / `getState` / `getEntries` / `importData` / `upsertEntry` / `deleteEntry` / `exportData` / `focusEntry` / `editEntry`；
- iframe 父页面 ↔ Travel 的 `ready / getEntries / focusEntry / entryopen / entrieschange / configure` 消息；
- 原有整页手账的保存路径（修改 note → 保存）仍可用；
- 服务地址配置、测试连接、上传和拉取，以及拉取覆盖确认。

更完整的核对表见 [docs/04-后端与部署.md](docs/04-后端与部署.md) 末尾。

## 7. 边界和说明

- **原 `Travel.html` 原文件未改动**。本包里的 `Travel.html` 是在副本上新增接口层；原文件仍可单独使用。
- 桌面版原文件里的“完整手账浏览 / 本地配乐 / 编辑模式”等界面逻辑全部保留。
- `Travel.html` 的高清卫星影像、街道图和矢量地图需要联网；地球基础影像已内嵌，不联网也能查看手账。
- 浏览器本地数据保存在 IndexedDB `EarthJournal_v2`（store `album`，key `2026`），失败时退回 localStorage `EarthJournal_2026`；**清理浏览器站点数据会清掉本机手账**，请用“导出 JSON”或后端快照备份。
- 上传目录和快照目录默认是 `server/data/`，备份或迁移时把这个目录一起带走。
- 线上部署需要你自己的服务器 / 云平台账号；这个包提供可直接运行的 Node 服务、Dockerfile、Compose 和 Nginx 示例，但我无法替你登录云平台创建公网地址。

接口版本：`1.0.0`
