# My Taste Space · 拾光室

提示词工程课程小组项目。用第一人称 3D 房间收藏书摘、音乐、电影和旅行，生成自己的年度九图。使用 Three.js、原生 JavaScript、esbuild 和 IndexedDB，无需数据库服务或 API 密钥。

## 本地启动

建议 Node.js 22 或 24、npm 和支持 WebGL 2 的桌面浏览器。在项目根目录执行以下命令。

```bash
npm ci
npm start
```

打开 http://127.0.0.1:5173/ 。修改源码后刷新即可重新构建。端口占用时可通过环境变量 PORT 指定端口。Ctrl+C 停止服务。单独运行 npm run build 会生成可离线打开的 dist/index.html，双击即可演示。不同浏览器、文件路径、端口之间的本地收藏不保证互通。

单击进入鼠标漫游，WASD 行走，移动鼠标环顾，单击光圈或按 E 互动，Esc 释放鼠标。手机拖动视角并用摇杆走动。空心加号直接新增，金色对勾打开已有收藏。底栏可以看示例。顶部选择配色、年度九图或我的收藏。书桌提供本地摘要和可选本机 AI 策展。

## 模块和分工

| 文件或目录 | 负责内容 | 建议分支 |
|---|---|---|
| src/room/ | 场景、相机、材质、模型、光圈和截图 | feature/room |
| src/modules/books/ | 书架、书封、摘抄翻页 | feature/books |
| src/modules/movies/ | 放映机、幕布、观影笔记 | feature/movies |
| src/modules/music/ | 唱片机、唱片动画、本地音频 | feature/music |
| src/modules/travel/ | 地球仪、城市坐标、旅行记录 | feature/travel |
| src/modules/annual/ | 年度筛选、Canvas 排版和 PNG | feature/annual |
| src/main.js、src/index.html、src/styles/ | 注册入口、通用表单、弹层、配色和扩展模块 | 整合负责人协调 |
| src/shared/schema.js、src/modules/index.js | 数据兼容、校验、模块映射 | 接口变动先同步 |
| assets/、licenses/、scripts/、tests/ | 素材、授权、构建与测试 | 按变更归属 |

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

改编自 [Birthday Café Template](https://github.com/cesiqoo814-png/birthday-cafe-template)。保留原作者 [MIT 声明](LICENSE)、[素材说明](THIRD_PARTY_NOTICES.md) 和 [第三方许可](licenses/)。本项目调整了空间、交互、收藏方式和构建流程，模板示例仅用于演示。
