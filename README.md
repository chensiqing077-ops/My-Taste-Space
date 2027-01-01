# My Taste Space

**[在线体验](https://mytastespace.site/)** · [备用演示](https://my-taste-space.github.io/) · [技术与交接说明](HANDOFF.md)

My Taste Space 把散落的书摘、观影笔记、音乐和旅行记录收进一间可漫游的 3D 房间。用户可以切换房间主题，点击书架、放映机、唱片机和地球仪管理收藏，再把这一年的记忆排成九宫格并导出 PNG。体验无需注册，收藏保存在当前浏览器里。

## 功能截图

以下画面截自 `published/index.html`，使用项目自带的示例素材。

| 3D 房间 | 私人书架 |
| --- | --- |
| ![默认主题江南听雨，房间家具上有收藏入口](docs/screenshots/room.jpg) | ![书架上的示例封面和添加书籍入口](docs/screenshots/books.jpg) |

| 私人放映室 | 旅行地球仪 |
| --- | --- |
| ![私人放映室的示例电影与片单](docs/screenshots/movies.jpg) | ![旅行地球仪显示示例航线和添加足迹入口](docs/screenshots/travel.jpg) |

![年度九图编辑器，显示示例拼贴、版式选项和 PNG 下载按钮](docs/screenshots/annual.jpg)

## 技术栈

- **场景与交互**使用 Three.js、WebGL 2、JavaScript 和 CSS。书架局部使用 React，片单使用 Swiper。
- **本地数据与图片**使用 IndexedDB 保存收藏，用 Canvas 排版并导出年度九图。
- **构建和部署**使用 Node.js 和 esbuild 打包为单文件 HTML，部署在阿里云中国香港 OSS。在线搜书和搜电影分别依赖 Open Library 和独立 TMDB 服务，手动收藏可以直接体验。

## 本地启动

### 一条命令预览线上版本

安装 Node.js 22 或 24 后，在项目根目录运行以下命令，然后打开 [本地体验页](http://127.0.0.1:8000/)。无需安装 npm 依赖。浏览器需支持 WebGL 2。也可直接打开 [`published/index.html`](published/index.html) 作为离线演示。

```bash
node scripts/preview-release.mjs
```

从雪夜开场进入房间后，点击家具或四芒星即可进入收藏模块。可以从右上角打开年度九图，点「看示例」预览后导出图片。

### 编辑并重新打包最终发布版

从 `published/index.html` 提取页面模板、样式、开场、房间脚本、旅行页面和相关素材。运行以下命令可以往返验证，也可以在两步之间编辑 `dist/release-source/` 中的文件。

```bash
node scripts/release-source.mjs extract
node scripts/release-source.mjs build
```

输出是 `dist/rebuilt-release/index.html`。提取后的文件未经修改时，重新打包的 SHA-256 与正式发布版一致。房间主脚本仍采用发布时的打包格式。提取只创建新目录；若已有编辑中的文件，可以在两条命令后都传入同一个新目录路径。

## 项目文件

| 路径 | 用途 |
| --- | --- |
| [`published/index.html`](published/index.html) | 最终发布版，也是截图和本地预览的输入。 |
| [`scripts/preview-release.mjs`](scripts/preview-release.mjs) · [`scripts/release-source.mjs`](scripts/release-source.mjs) | 本地预览、提取可编辑文件和重打包。 |
| [`src/`](src/) · [`assets/`](assets/) · [`tests/`](tests/) | 保留的早期模块化开发工程和测试。运行 `npm ci` 后，可用 `npm start` 预览该工程，用 `npm run check` 测试并构建。 |

发布版与早期开发工程的对应关系见 [技术与交接说明](HANDOFF.md)。不同网址、端口和浏览器有各自的本地收藏。

## 来源与授权

改编自 [Birthday Café Template](https://github.com/cesiqoo814-png/birthday-cafe-template)。本项目调整了空间、交互、收藏方式和构建流程，模板示例仅用于演示。 [项目 MIT 许可](LICENSE) · [素材来源与第三方许可](licenses/THIRD_PARTY_NOTICES.md)

## 年度九图编辑器

打开年度九图，选择年份，或点「看示例」预览项目自带插画。七种版式和三套配色可交叉搭配。活页日历按主图收藏日期显示当月，圈出同类收藏的日期。每类可选一到六件，选满后直接设新主图将替换最后一件。缺图时使用标题卡。默认配文统计四类收藏，支持手写替换。示例和排版选择仅保留在当前弹窗内。点选一格再下载即可导出单张。整图和单格均为 PNG。运行 npm run build 后，按上面的浏览器测试环境执行 python tests/annual.py 可验证模板、联动与下载。

### 文本导出与分析

可以下载 TXT 或读取 TXT、来信 JSON 再分析。分析按关键词出现的行数排序，点词回看对应原文。编辑区不改写原记录，所有处理均在本地完成。年度九图入口默认沿用所选年份。

### 导出来信素材

打开「年度九图 → 文本导出与分析」，或从右上角菜单直接进入。可以按年导出标题、收藏日期、标签和手记，选择是否嵌入收藏图片和当前房间全景。JSON 保存到本机，保留来信工具兼容格式。它省略音频文件和旅行坐标。

## 旅行手账

[旅行手账](<Travel-完整交接包-v1.0/README.md>)早期做成了可以独立运行的地球仪页面。现在它是房间内的一个收藏模块，点击地球仪即可进入。构建脚本会读取 `Travel.html` 并将它嵌入生成的 HTML，主页面再通过同源 `iframe` 里的 `window.TravelJournal` 读取手账，由 [转换模块](src/modules/travel/bridge.js) 将记录纳入年度九图。运行主站时无需单独部署 `Travel.html` 或启动包内的 Node 服务。包内的 Node 服务用于可选的手账同步，第三方地图、影像与代码署名也保存在交接包中。

v1.0 日期限定为 2026 年。使用「添加足迹」新建个人手账，五条内置样例的 ID 始终排除。九图优先使用手账封面，其次取页内首张本地照片。建议固定使用同一浏览器、地址和端口预览。

- 在包目录启动：`node server/server.mjs`，然后打开 http://127.0.0.1:8787/
- 自动验收：`node server/tests/smoke.mjs`
