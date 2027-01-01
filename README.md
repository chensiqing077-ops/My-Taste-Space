# My Taste Space

> 本分支用于交接阿里云已部署版本。上线文件、开发源码的版本关系和运行步骤见 [交接说明](HANDOFF.md)。

提示词工程课程小组项目。用第一人称 3D 房间收藏书摘、音乐、电影和旅行，生成自己的年度九图。使用 Three.js、原生 JavaScript、esbuild 和 IndexedDB，无需数据库服务或 API 密钥。

## 本地启动

建议 Node.js 22 或 24、npm 和支持 WebGL 2 的桌面浏览器。在项目根目录执行以下命令。

```bash
npm ci
npm start
```

打开 http://127.0.0.1:5173/ 。修改源码后刷新即可重新构建。端口占用时可通过环境变量 PORT 指定端口。Ctrl+C 停止服务。单独运行 npm run build 会生成可离线打开的 dist/index.html，双击即可演示。不同浏览器、文件路径、端口之间的本地收藏不保证互通。

首页直接显示全景。点击家具或四芒星，在全屏模块里添加收藏。Esc 或右上角关闭面板。每类首次存入后对应星标变金，删除最后一件后复原，示例不计入进度。随时可从右上角生成年度九图，空缺素材会保留位置。桌面拖动环顾，空格进入鼠标漫游，WASD 行走，E 互动，Esc 释放鼠标。手机拖动视角并用摇杆走动。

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

[Travel-完整交接包-v1.0](<Travel-完整交接包-v1.0/README.md>) 是独立的地球旅行手账应用与零依赖 Node 后端交接包，包含单文件 `Travel.html`、`window.TravelJournal` / iframe 接入层、导入导出和部署文档。构建时内嵌原版 Travel.html，点击地球仪即可进入。主页面通过同源 API 读取手账，使用 [转换模块](src/modules/travel/bridge.js) 将真实记录按 `journal:<id>` 同步到收藏库。完整手账仍由原应用保存，旧版旅行收藏可从手账上方进入。包内保留第三方地图、影像与代码的署名。

v1.0 日期限定为 2026 年。使用「添加足迹」新建个人手账，五条内置样例的 ID 始终排除。九图优先使用手账封面，其次取页内首张本地照片。建议固定使用同一浏览器、地址和端口预览。

- 在包目录启动：`node server/server.mjs`，然后打开 http://127.0.0.1:8787/
- 自动验收：`node server/tests/smoke.mjs`
