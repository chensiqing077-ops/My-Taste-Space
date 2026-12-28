# iframe 嵌入与 postMessage 消息协议

适用：把 `Travel.html` 放在房间里（Node 宿主 / 其他前端 / 微信网页等）。  
接口版本：**v1.0.0**。完整可运行示例：`examples/iframe-host.html`。

## 1. 最小接入

```html
<iframe id="travel"
  src="https://travel.example.com/Travel.html?parentOrigin=https%3A%2F%2Froom.example.com&collection=team"
  style="width:100%;height:760px;border:0"></iframe>
<script>
const travel = document.getElementById('travel');
const CHILD_ORIGIN = 'https://travel.example.com';
let seq = 0;
const pending = new Map();

window.addEventListener('message', event => {
  if (event.source !== travel.contentWindow || event.origin !== CHILD_ORIGIN) return;
  const msg = event.data;
  if (msg.type === 'travel:ready') {
    console.log('手账就绪', msg.state.count, '条');
  }
  if (msg.requestId && pending.has(msg.requestId)) {
    const p = pending.get(msg.requestId);
    pending.delete(msg.requestId);
    msg.type === 'travel:error' ? p.reject(msg.error) : p.resolve(msg);
  }
});

function ask(type, data = {}) {
  const requestId = String(++seq);
  return new Promise((resolve, reject) => {
    pending.set(requestId, { resolve, reject });
    travel.contentWindow.postMessage({ type, requestId, ...data }, CHILD_ORIGIN);
  });
}

// travel:ready 后任意时刻：
const state = (await ask('travel:getState')).data;
const entries = (await ask('travel:getEntries')).data;
await ask('travel:focusEntry', { id: entries[0].id });
</script>
```

- **请求**以 `requestId` 关联；Travel 会在回复中回填同一个 `requestId`。
- 只有带 `travel:` 前缀的消息会被处理，其他消息被忽略。
- 父页面必须校验 `event.source === iframe.contentWindow`；跨域时再校验 `event.origin`。
- 由父页面发给 iframe 时，`postMessage` 的第二个参数应填 Travel 的精确 origin，不要长期用 `'*'`。
- `examples/iframe-host.html` 已经实现了这一套，并带有日志和按钮；可直接复制修改。

## 2. Travel → 父页面（事件）

以下消息没有 `requestId`，是主动通知。

| type | 数据 | 触发时机 |
| --- | --- | --- |
| `travel:ready` | `{version, state}`，`state` 同 `getState()` | 地球、手账数据准备完成，**只发一次**（页面重载后会再发） |
| `travel:entrieschange` | `{count, cities, source, time}` | 页面内保存、删除、导入、拉取等改变手账列表；防抖约 35ms |
| `travel:entryopen` | `{id}` | 某地点手账摘要卡片展开 |
| `travel:entryclose` | `{}` | 摘要卡片收起 |
| `travel:journalopen` | `{id}` 或 `{id:null}` | 整页手账弹窗打开 |
| `travel:journalclose` | `{}` | 整页手账弹窗关闭 |
| `travel:back` | `{}` | 点击左上角“返回房间”。**旧有行为，继续保留** |
| `travel:sync` | `{state:'start'|'success'|'error', action, code?, message?}` | 任何 `TravelJournal.sync.*` 动作的开始/成功/失败 |

`action` 为 `push`、`pull`、`health` 之一（`uploadFile` / `getRemote` / `listFiles` 是普通 API，不发 sync 事件）。

`travel:ready` 的示例：

```json
{
  "type": "travel:ready",
  "version": "1.0.0",
  "state": {
    "ready": true, "version": "1.0.0",
    "count": 5, "cities": 5,
    "selected": null, "bloomId": null,
    "journalOpen": false, "flat": false,
    "zoom": 1, "playing": false,
    "apiBase": "/api", "collection": "default", "lastSyncAt": null
  }
}
```

如果你错过了 `travel:ready`（例如 iframe 重载、脚本晚于消息注册），可以直接发 `travel:ping` 或 `travel:getState` 补拿状态。

## 3. 父页面 → Travel（请求）

请求格式：

```js
{
  type: 'travel:getState',
  requestId: '42',            // 可选；建议带
  ...payload
}
```

回复格式：`{type, requestId, data, ...}`；失败：`{type:'travel:error', requestId, error:{code,message,details?}}`。

| 请求 type | payload | 成功回复 | 说明 |
| --- | --- | --- | --- |
| `travel:ping` | — | `travel:pong` `{version, ready, requestId?}` | 不需等 ready，可探活 |
| `travel:configure` | `{options:{apiBase?,collection?,token?,parentOrigin?}}` | `travel:configured`，data 为公开配置 | 只改本次页面配置，不写 localStorage（避免宿主配置污染）；要持久化可在子页面调 `TravelJournal.configure` 或由 URL 参数传 |
| `travel:getState` | — | `travel:state`，data=StateSnapshot | 等 ready 后返回 |
| `travel:getEntries` | — | `travel:entries`，data=手账数组深拷贝 | 数据可能很大（含 base64 图片/音乐） |
| `travel:getEntry` | `{id}` | `travel:entry`，data=单条手账 | id 不存在返回 `travel:error` |
| `travel:exportData` | — | `travel:data`，data=导出对象 | 同 `TravelJournal.exportData()` |
| `travel:importData` | `{data: 数组或导出对象, mode?:'merge'|'replace'}` | `travel:imported`，data=`{ok,mode,imported,total,cities}` | 也可用 `payload` 字段代替 `data` |
| `travel:focusEntry` | `{id}` | `travel:ack` `{action:'focusEntry',data:{ok,id}}` | 地球飞到地点并展开摘要卡 |
| `travel:editEntry` | `{id}` | `travel:ack` `{action:'editEntry',data:{ok,id}}` | 打开整页手账编辑 |
| `travel:openAdd` | — | `travel:ack` | 打开搜索/新增入口 |
| `travel:back` | — | `travel:ack` + 向父页面发 `travel:back` | 让 Travel 执行返回动作；通常由用户点左上角触发即可，不需要父页面发这个 |
| `travel:syncPush` | — | `travel:synced` `{action:'push',data:PUT响应}` | 用当前配置的 apiBase/collection/token 上传快照 |
| `travel:syncPull` | `{confirm:true}` | `travel:synced` `{action:'pull',data:{ok,count,revision,updatedAt}}` | 未确认且本机有手账时返回 `CONFIRM_REQUIRED` |
| `travel:syncHealth` | — | `travel:synced` `{action:'health',data:health}` | 检查服务连通性 |

### 错误回复示例

```json
{
  "type": "travel:error",
  "requestId": "7",
  "error": { "code": "NOT_FOUND", "message": "没有找到手账：xxx" }
}
```

`error.code` 与 JS API 的错误码一致，见 [01-接口文档.md](01-接口文档.md)。

## 4. `parentOrigin` 与安全

Travel 只会受理**直接父窗口**发来的 `travel:*` 消息（`event.source === window.parent`）。

默认如何确定允许/发送的 parent origin：

1. iframe URL 的 `?parentOrigin=...`；
2. `document.referrer` 的 origin（很多浏览器默认有）；
3. 都没有时：接收消息只要求来自直接父窗口；主动发消息的 `targetOrigin` 为 `*`。

生产环境推荐直接在 iframe `src` 里显式写：

```text
Travel.html?parentOrigin=https%3A%2F%2Froom.example.com
```

或由父页面先发：

```js
travel.contentWindow.postMessage({
  type: 'travel:configure',
  options: { parentOrigin: 'https://room.example.com' }
}, CHILD_ORIGIN);
```

说明：

- `parentOrigin` 只接受完整 origin 或 `*`；不支持带路径的 URL。
- 本地 `file://` 两个页面的 origin 都是 `null`，只能用 `*`（或省略该参数），不要用于生产。
- **不要**在 URL 里放长期 token；iframe URL 会进浏览器历史/日志。生产推荐用同源反向代理或 HttpOnly Cookie/网关鉴权。当前包里的 Bearer token 方案是通用 mock，用于联调。
- 接收端始终校验 `event.source`；跨域场景下同时校验 `event.origin`。
- 如果父页面给 iframe 加 `sandbox`，需要放行 `allow-scripts allow-same-origin`（以及必要的 `allow-downloads`）；否则 IndexedDB、localStorage 和部分浏览器能力会被禁用，手账无法保存。

## 5. 容量与顺序

- `postMessage` 使用结构化克隆，`getEntries` 会把所有 base64 图片/音乐一起发过去，手账多时可能达到几十 MB；这只是兜底，**批量同步和图片上传优先走 `TravelJournal.sync.*` 或 HTTP API**。
- 多条消息不保证业务顺序，但每个请求都有 `requestId`；请按 `requestId` 匹配回复，不要假设先发先回。
- 写入后 `entrieschange` 会防抖合并；如需精确结果，请等在对应 `importData` / `imported` 回复之后。
- `travel:ready` 仅发一次；页面重载后重新发。父页面可用 `travel:ping` / `travel:getState` 主动补拿。

## 6. 完整父页面示例

`examples/iframe-host.html` 所示按钮与消息：

| 按钮 | 发送的请求 |
| --- | --- |
| 读取状态 | `travel:getState` |
| 读取手账 | `travel:getEntries` |
| 聚焦第一站 | `travel:getEntries` → `travel:focusEntry` |
| 打开第一站手账 | `travel:getEntries` → `travel:editEntry` |
| 导出 JSON | `travel:exportData`（由父页面下载） |
| 打开搜索 | `travel:openAdd` |
| 配置本地服务 | `travel:configure`（apiBase=`当前 origin/api`, collection=`room-demo`） |

示例页面会自动记录 `travel:ready` / `travel:entrieschange` / `travel:entryopen` / `travel:sync` 等事件，方便组长看到连接是否通畅。

## 7. 和旧页面兼容

- 旧页面只有 `travel:back`；这个包保留它，并且仍然用 `postMessage` 发给父窗口。
- 旧页面内部使用 `window.EA2` 作为地球调试对象；**它不是对外接口**，不要依赖。对外接口统一走 `window.TravelJournal` 或本文的 `travel:*` 消息。
