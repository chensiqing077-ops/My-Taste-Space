# Travel Journal 后端

零依赖 Node.js 服务：托管 `Travel.html`，保存手账快照，接收文件上传。

## 运行

```bash
node server.mjs
```

默认在 `http://127.0.0.1:8787`，数据写到 `./data/`（可用 `DATA_DIR` 改）。

启用 token：

```bash
cp .env.example .env
# 编辑 .env 里的 TRAVEL_API_TOKEN
node server.mjs
```

`.env` 由 `server.mjs` 自行读取，不依赖 dotenv 包。

## 接口速览

| 方法 | URL | 作用 |
| --- | --- | --- |
| GET | `/api/health` | 健康检查（无需 token） |
| GET | `/api/travel/journal?collection=default` | 获取手账快照 |
| PUT | `/api/travel/journal` | 写入手账快照（建议带 `expectedRevision`） |
| GET | `/api/travel/journals` | 列出手账分组摘要 |
| POST | `/api/files` | 上传文件（multipart 或 JSON base64） |
| GET | `/api/files?collection=...` | 列出上传文件 |
| DELETE | `/api/files/:uuid` | 删除上传文件 |
| GET | `/uploads/<storedName>` | 获取上传文件 |

请求/响应格式、字段和 curl 例子见 `../docs/04-后端与部署.md`。

## 验收

```bash
node tests/smoke.mjs
```

应输出 `PASS · 18 checks`。测试用临时目录，不污染 `data/`。

## 数据与安全

- 持久数据都在 `DATA_DIR`：`journals/`、`uploads/`、`files.json`。
- 生产环境必须设置长随机 `TRAVEL_API_TOKEN`、使用 HTTPS、把 `CORS_ORIGIN` 设为实际房间 origin。
- 上传类型有限制，但仍建议放在反向代理/单独域名下，不要与其它应用共享写权限。
- 本地备份：直接打包 `data/`；Docker 用 `docker compose` 的 `travel-data` volume。

