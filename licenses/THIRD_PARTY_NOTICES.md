# 素材来源与使用许可

原模板的原创网页代码、文档、示例祝福和 `assets/photos/` 里的原版占位插画采用 MIT 许可证。你可以改编并分享自己的版本，分发时请保留版权和许可声明。仓库随附的音乐、字体、模型和第三方程序各自沿用下列许可。[模板 MIT 许可证](../LICENSE)

## 背景音乐

**Bossa Antigua**，Kevin MacLeod（incompetech.com）作曲并录制，ISRC 为 `USUAN1700069`。`assets/audio/bossa-antigua.mp3` 使用原始录音，网页在播放时调整音量并循环。作者以 CC BY 4.0 授权，可在署名、提供许可链接并说明改动的条件下分享或改编。[作者的曲目页](https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1700069) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

保留默认配乐时，访客可从页面的音乐署名处查看作者、曲目来源和许可证。若自行换歌，记得在构建脚本及音乐模块中一起更新曲名、作者、来源和授权，并按新曲目的许可要求说明改动。

## 3D 家具

`assets/glb/` 的 11 个模型取自 Poly Haven。模板使用经过压缩、适合网页加载的版本，部分家具在场景里重新配色。下表链接到每件模型的原始页面，可在那里查看作者并下载其他分辨率。Poly Haven 以 CC0 1.0 发布这些模型和随模型提供的贴图，允许复制、修改和再分发。[素材库的授权说明](https://polyhaven.com/license) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)

| 文件 | 原模型 |
| --- | --- |
| `ArmChair_01.glb` | [扶手椅 · Arm Chair 01](https://polyhaven.com/a/ArmChair_01) |
| `CashRegister_01.glb` | [收银机 · Cash Register 01](https://polyhaven.com/a/CashRegister_01) |
| `ceramic_vase_01.glb` | [陶瓷花瓶 · Ceramic Vase 01](https://polyhaven.com/a/ceramic_vase_01) |
| `ceramic_vase_03.glb` | [陶瓷花瓶 · Ceramic Vase 03](https://polyhaven.com/a/ceramic_vase_03) |
| `gallinera_chair.glb` | [木椅 · Gallinera Chair](https://polyhaven.com/a/gallinera_chair) |
| `potted_plant_04.glb` | [盆栽 · Potted Plant 04](https://polyhaven.com/a/potted_plant_04) |
| `round_wooden_table_02.glb` | [圆木桌 · Round Wooden Table 02](https://polyhaven.com/a/round_wooden_table_02) |
| `rubber_duck_toy.glb` | [玩具鸭 · Rubber Duck Toy](https://polyhaven.com/a/rubber_duck_toy) |
| `side_table_01.glb` | [边桌 · Side Table 01](https://polyhaven.com/a/side_table_01) |
| `throw_pillows_01.glb` | [抱枕 · Throw Pillows 01](https://polyhaven.com/a/throw_pillows_01) |
| `vintage_wooden_drawer_01.glb` | [木斗柜 · Vintage Wooden Drawer 01](https://polyhaven.com/a/vintage_wooden_drawer_01) |

## 字体

`assets/fonts/` 中的四款网页字体使用 SIL Open Font License 1.1。随模板发布字体时，请同时保留相应的版权声明与许可证。两份中文字体为网页加载提取了部分字形，文楷的完整许可另列出了与保留字体名称相关的网页使用条件。

| 网页文件 | 字体和版权方 | 上游项目和本地许可 |
| --- | --- | --- |
| `princesssofia.woff2` | Princess Sofia。字体文件署名 Font Diner, Inc. DBA Tart Workshop（2012），上游许可另列 Font Diner（2011） | [Google Fonts](https://github.com/google/fonts/tree/main/ofl/princesssofia) · [许可原文](OFL-Princess-Sofia.txt) |
| `cormorant-it.woff2` | Cormorant Garamond，斜体。Copyright 2015 The Cormorant Project Authors | [Cormorant](https://github.com/CatharsisFonts/Cormorant) · [许可原文](OFL-Cormorant-Garamond.txt) |
| `cafe-wenkai.woff2` | 霞鹜文楷屏幕阅读版。LXGW、The Klee Project Authors | [LXGW WenKai Screen](https://github.com/lxgw/LxgwWenKai-Screen) · [许可原文](OFL-LXGW-WenKai-Screen.txt) |
| `cafe-sans.woff2` | Noto Sans SC，中等字重。Copyright 2014–2021 Adobe | [Google Fonts](https://github.com/google/fonts/tree/main/ofl/notosanssc) · [许可原文](OFL-Noto-Sans-SC.txt) |

场景中的立体字另外用到 **Helvetiker Bold**，Copyright © 2004 MAGENTA Ltd.。字形以 Three.js 提供的 JSON 格式编入网页脚本，沿用字形文件中的 MgOpen 许可。[字形来源](https://github.com/mrdoob/three.js/blob/r170/examples/fonts/helvetiker_bold.typeface.json) · [许可原文](Helvetiker-MgOpen.txt)

## 网页中的第三方代码

- **Three.js r170** 用于渲染房间、加载模型和生成灯光效果。Copyright © 2010–2024 three.js authors，采用 MIT 许可。编好的网页脚本中包含这个库及其用到的附加组件。[对应版本](https://github.com/mrdoob/three.js/tree/r170) · [许可原文](three-MIT.txt)
- **Earcut 2.2.4** 是 Three.js 内部用于把多边形分成三角形的实现。Copyright © 2016 Mapbox，采用 ISC 许可。[Earcut 对应版本](https://github.com/mapbox/earcut/tree/v2.2.4) · [许可原文](earcut-ISC.txt)
- Three.js 的 **RoomEnvironment** 环境光组件参考了 Google model-viewer 的 **EnvironmentScene**。原始组件 Copyright 2021 Google LLC，采用 Apache License 2.0。[Three.js 组件](https://github.com/mrdoob/three.js/blob/r170/examples/jsm/environments/RoomEnvironment.js) · [原始组件](https://github.com/google/model-viewer/blob/master/packages/model-viewer/src/three-components/EnvironmentScene.ts) · [许可原文](model-viewer-Apache-2.0.txt)

## My Taste Space 改编补充

模板来自 https://github.com/cesiqoo814-png/birthday-cafe-template 。本版复用部分插画、模型、音频和字体，改写房间、交互、截图与收藏逻辑。原模板中部分资产仅保留来源说明。地图数据来自 [Natural Earth](https://www.naturalearthdata.com/) 公有领域数据，由 [world-atlas](world-atlas.txt) 提供，使用 [topojson-client](topojson-client.txt) 解析。构建工具为 esbuild。示例音频原文件未剪辑。

## 年度九图手写字体

Caveat Latin Medium，来自 @fontsource/caveat 6.0.1，按 SIL Open Font License 1.1 使用。见 [字体许可](OFL-Caveat.txt)。

## 书架与放映室

书架基于 [Shelf Expression](https://github.com/blee-apps/shelfexpression) 的非商业版本和小组 feature/media 分支原稿（cfa2577），沿用取书动画、木纹和原型编译样式。Required Notice: Copyright 2026 Brandon Lee (https://sangsara.net)
见 [PolyForm Noncommercial 1.0.0](shelf-expression.txt)。仅用于非商业用途。书架同时使用 React、React DOM、Lucide、Barlow Condensed、DM Serif Text 和 Newsreader。放映室复用 [Swiper](swiper.txt) 的双画廊与 [Newsreader](newsreader.txt)。对应许可证在本目录，构建后随单文件分发。

书封和电影演示画面使用项目 assets/photos 的 MIT 插画，示例作品信息仅用于交互演示。
