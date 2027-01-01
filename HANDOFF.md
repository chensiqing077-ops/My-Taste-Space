# My Taste Space 部署交接

My Taste Space 是提示词工程课程的小组项目。访客可以在第一人称 3D 房间里收藏书籍、音乐、电影和旅行记录，也可以生成、导出年度九图。网页使用 Three.js、JavaScript、esbuild 和浏览器 IndexedDB，部署在阿里云中国香港 OSS。[访问网站](https://mytastespace.site/)

## 版本和文件

| 位置 | 版本与用途 |
| --- | --- |
| [`published/index.html`](published/index.html) | 已部署到阿里云的单文件网页。来自 [GitHub Pages 发布仓库的 `7fe96c5`](https://github.com/my-taste-space/my-taste-space.github.io/commit/7fe96c5)，含上线版开场、房间主题和收藏模块。可本地预览，也可作为静态站部署。 |
| `src/`、`assets/`、`scripts/`、`tests/` | 当前可取得的模块化开发源码，基于 [PR #5 的 `f1a1952`](https://github.com/chensiqing077-ops/My-Taste-Space/pull/5)。源码能独立构建和运行，生成的网页是较早的整合版。 |

完整模块化源码目前还缺少与上线版一致的那次快照。因此 `npm run build` 生成的 `dist/index.html` 和交接包内的 `published/index.html` 是两个不同的版本。课程若要求从源码重建最终上线版，还需要组内补交产生 `7fe96c5` 发布页面的完整工程来源。当前 ZIP 可交接和核对，但应保留这项版本说明。

最终发布 HTML 的 SHA-256 为 `dc39655128d0bf4bcf8a619ff28f4ef7875c1b20608593cdb47048c138eaab30`。

## 本地运行

### 预览已上线版本

用支持 WebGL 2 的浏览器打开 `published/index.html`。如需通过本地 HTTP 预览，可以在项目根目录运行以下命令，然后打开 `http://127.0.0.1:8000/`。

```bash
python -m http.server 8000 --bind 127.0.0.1 --directory published
```

### 运行模块化开发版本

安装 Node.js 22 或 24 及 npm。在项目根目录执行以下命令，然后打开 `http://127.0.0.1:5173/`。

```bash
npm ci
npm start
```

运行 `npm run check` 可执行模块化源码的测试并生成 `dist/index.html`。项目结构和素材授权见 [项目 README](README.md) 和 [第三方许可说明](licenses/THIRD_PARTY_NOTICES.md)。

## 更新阿里云部署

在 OSS 的 `mytastespace-web` Bucket 根目录上传准备发布的 `index.html`，在静态页面设置中将默认首页设为 `index.html`。复现当前部署时使用 `published/index.html`。域名绑定和证书在 OSS 控制台维护。

收藏写入访问者自己的浏览器。同一浏览器访问同一 HTTPS 地址时，刷新可继续读取已有收藏。在线搜书依赖 Open Library，搜电影依赖独立的 TMDB 后端。交接包未包含后端令牌，搜索服务的可用性需单独确认。手动添加收藏可在页面内使用。
