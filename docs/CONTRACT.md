# My Taste Space 接口与视觉规范

## 统一记录

| 字段 | 类型和约定 |
|---|---|
| id / createdAt | 创建时由 store 分配 UUID 和毫秒时间戳 |
| module | books、movies、music、travel，扩展类型 life |
| title / note | 非空标题、纯文本说明。书摘要求非空，按换行分页 |
| date | 本地日历日期 YYYY-MM-DD，用于年度归档，默认今天 |
| tags | 字符串数组，单项避免逗号、井号和空白 |
| image | 本地 JPEG、PNG、WebP 的 data URL 或 null。电影与生活必填 |
| audio | Blob 或 null。音乐必填，建议 MP3 |
| location | 旅行必填 {lat, lon}，纬度 ±90，经度 ±180，十进制度 |
| kind | 生活记录可用照片、票根、明信片 |

所有公开数据经 src/shared/schema.js 转换。历史仓库 memory-atelier-v2 / entries 为 IndexedDB 的本地名称。数字字段 type 顺序为书、音乐、电影、旅行、生活，禁止重排。旧记录缺 date 时用本地创建日。更改持久化字段须提供迁移测试。示例不会写入，切换地址或清空站点存储后记录可能不可用。

## 浏览器接口

```js
const api = window.MyTasteSpace
await api.ready
const book = await api.store.create({
  module: 'books', title: '夜行笔记', date: '2026-05-04',
  note: '回家路上的槐花香。', tags: ['城市','春天']
})
const books = await api.store.list('books')
await api.open('books')
const shot = await api.capture('music', { width: 800, height: 800 })
const collage = await api.annual(2026)
// 测试结束时只移除上面创建的记录
await api.store.remove(book.id)
```

- ready 等待本机记录加载。list() 无参返回所有类别，按创建时间倒序。create 返回标准记录，remove 返回是否移除。写入完成触发 window 的 taste:change 事件，detail.count 为总件数。刷新列表请再次调用 list。
- open 接受模块 ID、life 或 annual。模块默认导出 id、station、label、title、note、file 和 render(ctx)。首屏房间的数字站点与模块 ID 由 src/modules/index.js 映射。保留现有顺序。
- render 同步接收 entry、index、panel、node、btn、img、room、play。node(tag,text,parent,className) 和 btn(text,onClick,parent,className) 返回 DOM 节点。默认 parent 为 panel。play() 返回音频元素。不要替换整个页面，避免把用户输入拼入 HTML。可选 fields({form,title,node,field}) 在表单创建时调用，返回读取扩展字段的函数，当前旅行使用 location。
- capture 返回 Promise<Blob>，格式 PNG，支持 room、books、music、movies、projector、travel。room 为房间广角全景，默认 960 × 600；movies 为幕布观影区，projector 为放映机本体，其余默认 960 × 960。宽高各为 128 到 2048 的整数。独立相机不改变玩家视角，不包含界面。缺少 WebGL 2 时返回错误。
- annual(year) 返回 Promise<HTMLCanvasElement>。公共方法保持 1488 × 1488。编辑器导出 3600 × 3600 或单格 1200 × 1200。按行依次是书架、阅读、放映机，旅行、全景、电影，地球仪、音乐、唱片机。每类默认最近六件，可按顺序点选。五个机位拍摄当前场景，可能含其他年份的私人影像。编辑器监听 taste:change 及 taste:room。房间模块完成布局或材质变动后可调用 window.dispatchEvent(new Event('taste:room')) 重新拍摄。
- 年度九图的本机 AI 只接收各组最近 12 件的图像平均 RGB 和宽高比或空值，仅采用经验证的配色、模板和素材序号。不可用时使用本地规则。书桌另有可选文案。模型不可用时使用明确标记的规则摘要。今后若接入远程模型，须另行说明发送范围并取得用户同意，密钥不要写入前端。

## 视觉与素材

- 全局样式在 src/styles/main.css。背景米白 #f8efdf，正文 #41281d，主操作 #6c3026。正文 16px，标题 26px，沿用霞鹜文楷及 serif 回退。新面板复用 dialog、section、solid 和 muted。检查 390px 与 1280px 宽度。
- 未收藏以白色加号表示，已收藏为金色对勾。书桌按全部真实记录点亮。保留文字或符号提示。房间颜色由主入口 schemes 和 scene.paint 驱动。
- 示例图 assets/photos/ 仅存模板插画，按文件名排序映射墙面，请勿随意重命名。新公开图片建议 assets/images/模块名/英文短名-序号.webp，附来源、作者、授权、修改说明。通过 scripts/build.mjs 的 uri 载入并显式接入模块。模型与音频分列 assets/glb、assets/audio，字体放 assets/fonts。
- 用户素材走文件选择器，图片最长边 1800px、JPEG 质量 0.91。原件请另存。不要把用户记录、未授权封面、个人录音或生成的九图加入 Git。构建会内嵌素材，单个文件过大会直接增加首屏体积。
