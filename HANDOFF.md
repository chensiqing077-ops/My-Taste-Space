# My Taste Space 部署交接

访客可以在第一人称 3D 房间里收藏书籍、音乐、电影和旅行记录，也可以生成、导出年度九图。网页使用 Three.js、JavaScript、esbuild 和浏览器 IndexedDB，部署在阿里云中国香港 OSS。[访问网站](https://mytastespace.site/)

## 版本和文件

| 位置 | 版本与用途 |
| --- | --- |
| [`published/index.html`](published/index.html) | 已部署到阿里云的单文件网页。来自 [GitHub Pages 发布仓库的 `7fe96c5`](https://github.com/my-taste-space/my-taste-space.github.io/commit/7fe96c5)，含上线版开场、房间主题和收藏模块。可本地预览，也可作为静态站部署。 |
| [`scripts/release-source.mjs`](scripts/release-source.mjs) | 从最终发布页提取可编辑的 HTML 模板、CSS、JavaScript、旅行模板和音频，再组装回单文件 HTML。 |
| `src/`、`assets/`、`scripts/`、`tests/` | 当前可取得的模块化开发源码，基于 [PR #5 的 `f1a1952`](https://github.com/chensiqing077-ops/My-Taste-Space/pull/5)。源码能独立构建和运行，生成的网页是较早的整合版。 |

`published/index.html` 包含当前发布版的 HTML、CSS、JavaScript 和内嵌素材，能够直接运行，也可以单独作为静态演示部署。发布仓库后期的江南房间与旅行细节、Open Library 搜书改动都已有提交记录，记录的文件是发布版 HTML。[发布历史](https://github.com/my-taste-space/my-taste-space.github.io/commits/main/)

复现当前上线版本可以使用发布版提取和重打包脚本，步骤见 [README](README.md#编辑并重新打包最终发布版)。这一流程保留发布时的 JavaScript 打包格式。若需要恢复打包前的组件文件、原始素材和构建配置，仍需补充当时的文件或补丁。

`npm run build` 面向保留的早期模块化工程，生成的文件在 `dist/index.html`。发布版提取流程的输出在 `dist/rebuilt-release/index.html`。

最终发布 HTML 的 SHA-256 为 `dc39655128d0bf4bcf8a619ff28f4ef7875c1b20608593cdb47048c138eaab30`。

## 本地运行

### 预览已上线版本

用支持 WebGL 2 的浏览器打开 `published/index.html`。推荐在项目根目录运行以下命令，再打开 `http://127.0.0.1:8000/`。Node.js 22 或 24 即可，无需 npm 依赖。

```bash
node scripts/preview-release.mjs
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

## 技术实现与迭代

1. **统一入口**。房间把四个收藏模块挂在书架、放映机、唱片机和地球仪上。场景与相机由 Three.js 渲染，模块编辑面板从房间入口打开。
2. **浏览器内保存**。收藏与手记按类别存在 IndexedDB。同源的旅行手账通过 `window.TravelJournal` 提供记录，房间将真实记录转为年度九图可用的数据。包内附带的同步服务器属于可选功能。
3. **年度回顾与导出**。用 Canvas 组合房间视图、收藏图片和文字，可导出整张九图或单张图片。可用示例素材体验布局和配色。
4. **静态交付**。开发版经 esbuild 打包为单文件网页。最终演示使用现有发布版 HTML，可以直接托管在 OSS。仓库截图和一条命令预览都使用同一份最终发布文件。
