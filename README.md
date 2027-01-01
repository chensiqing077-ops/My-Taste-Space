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

### 运行模块化开发版本

在项目根目录执行以下命令，然后打开 [开发预览](http://127.0.0.1:5173/)。

```bash
npm ci
npm start
```

修改源码后刷新即可重新构建。可通过 `PORT` 指定端口，用 `Ctrl+C` 停止服务。`npm run build` 会从本分支的模块化源码生成 `dist/index.html`。这套源码基于较早的整合分支，生成的是开发版。线上版的文件来源和版本差异见 [技术与交接说明](HANDOFF.md)。

开发版直接进入房间全景。桌面可拖动环顾，空格进入鼠标漫游，WASD 行走，E 互动，Esc 释放鼠标。手机可拖动视角并用摇杆走动。不同网址、端口和浏览器有各自的本地收藏。

## 模块导航

日常开发以 `main` 为基线。从这里进入各模块源码。

| 成员 | 目录或文件 | 负责内容 |
|---|---|---|
| A | [3D 房间](src/room/) | 场景、相机、材质、模型、光圈和截图 |
| B | [书籍](src/modules/books/) · [电影](src/modules/movies/) | 书架、书封与摘抄翻页，放映机、幕布与观影笔记 |
| C | [音乐](src/modules/music/) · [旅行](src/modules/travel/) | 唱片机、唱片动画与本地音频，地球仪、城市坐标与旅行记录 |
| D | [年度九图](src/modules/annual/) | 年度筛选、Canvas 排版与 PNG 导出 |
| 全组 | [页面入口](src/main.js) · [模块注册](src/modules/index.js) · [数据结构](src/shared/schema.js) | 通用表单和弹层、房间入口映射、数据校验与兼容 |
| 全组 | [素材](assets/) · [全局样式](src/styles/) · [构建](scripts/) · [测试](tests/) | 按改动涉及的模块协作 |

各模块实现 render(ctx)，统一读取 entry。通过 window.MyTasteSpace.store 读写收藏，capture 获取房间 PNG，annual 创建九图画布。请先阅读 [公共数据、模块签名、截图机位与视觉规范](docs/CONTRACT.md)。不要直接读取其他模块的私有 DOM 或绕过存储适配层。

## 分支与整合

当前交付顺序和验收项见 [小组后续推进安排](docs/NEXT-STEPS.md)。

1. 从最新 main 建立个人分支。例如 git switch main、git pull --ff-only、git switch -c feature/books。若分支已存在，直接切换并同步。房间后续使用 feature/room。
2. 按模块修改，小步提交。PR 写明接口变化、启动步骤、测试结果、界面截图与素材授权。保持 package-lock.json 与依赖一致，排除 node_modules、dist、密钥和个人数据。
3. 合并前运行 npm run check，先合入共享接口，再逐个合并四个收藏模块，最后接入年度九图。整合负责人解决冲突并逐个验证读写、刷新、删除、光圈、配色及截图。避免强推 main。
4. 课程展示前在干净目录重新 npm ci 并构建，分别测试键鼠、窄屏、无数据、跨年与无本机 AI 的情况。测试数据由临时浏览器生成，禁止使用真实隐私素材。

## 验证

- npm test 运行 Node 数据与相机测试。npm run check 还会生成完整离线页。
- 可选浏览器联调先运行 npm run build，再安装 Python 3 和 Playwright，运行 python -m pip install playwright、python -m playwright install chromium、python tests/smoke.py。可设置 CHROME_BIN 指定现有 Chromium，或用 APP_URL 测试运行中的服务。测试使用临时浏览器，会把验证画面与下载结果放在 dist/。
- 浏览器需要启用 WebGL 2 和站点存储。如果本地文件限制存储或鼠标锁定，优先使用 npm start。实际音乐播放需要用户手势。九图依据收藏日期筛选文字卡，场景使用当前房间快照。

## 来源与授权

改编自 [Birthday Café Template](https://github.com/cesiqoo814-png/birthday-cafe-template)。本项目调整了空间、交互、收藏方式和构建流程，模板示例仅用于演示。 [项目 MIT 许可](LICENSE) · [素材来源与第三方许可](licenses/THIRD_PARTY_NOTICES.md)

## 历史原型

书架和私人放映室的早期独立网页保存在 `feature/media`。在 GitHub 文件页点击下载，再用浏览器打开 HTML。

- [书籍原型 Books.html](https://github.com/chensiqing077-ops/My-Taste-Space/blob/feature/media/modules/books/Books.html)
- [电影原型 Movies.html](https://github.com/chensiqing077-ops/My-Taste-Space/blob/feature/media/modules/movies/Movies.html)

### 年度九图编辑器

打开年度九图，选择年份，或点「看示例」预览项目自带插画。七种版式和三套配色可交叉搭配。活页日历按主图收藏日期显示当月，圈出同类收藏的日期。每类可选一到六件，选满后直接设新主图将替换最后一件。缺图时使用标题卡。默认配文统计四类收藏，支持手写替换。示例和排版选择仅保留在当前弹窗内。点选一格再下载即可导出单张。整图和单格均为 PNG。运行 npm run build 后，按上面的浏览器测试环境执行 python tests/annual.py 可验证模板、联动与下载。

### 文本导出与分析

可以下载 TXT 或读取 TXT、来信 JSON 再分析。分析按关键词出现的行数排序，点词回看对应原文。编辑区不改写原记录，所有处理均在本地完成。年度九图入口默认沿用所选年份。

### 导出来信素材

打开「年度九图 → 文本导出与分析」，或从右上角菜单直接进入。可以按年导出标题、收藏日期、标签和手记，选择是否嵌入收藏图片和当前房间全景。JSON 保存到本机，保留来信工具兼容格式。它省略音频文件和旅行坐标。

## 旅行手账交接包（v1.0）

[旅行手账](<Travel-完整交接包-v1.0/README.md>)早期做成了可以独立运行的地球仪页面。现在它是房间内的一个收藏模块，点击地球仪即可进入。构建脚本会读取 `Travel.html` 并将它嵌入生成的 HTML，主页面再通过同源 `iframe` 里的 `window.TravelJournal` 读取手账，由 [转换模块](src/modules/travel/bridge.js) 将记录纳入年度九图。运行主站时无需单独部署 `Travel.html` 或启动包内的 Node 服务。包内的 Node 服务用于可选的手账同步，第三方地图、影像与代码署名也保存在交接包中。

v1.0 日期限定为 2026 年。使用「添加足迹」新建个人手账，五条内置样例的 ID 始终排除。九图优先使用手账封面，其次取页内首张本地照片。建议固定使用同一浏览器、地址和端口预览。

- 在包目录启动：`node server/server.mjs`，然后打开 http://127.0.0.1:8787/
- 自动验收：`node server/tests/smoke.mjs`
