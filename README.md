# CometWorks 官网

CometWorks 独立游戏工作室的官方网站。原生 HTML / CSS / JavaScript，无构建流程、无框架、无后端，直接托管在 GitHub Pages。

- 线上地址：<https://cometworks-net.github.io>
- 部署分支：`main`，部署目录：仓库根目录
- 当前作品：《禁忌力学》（Forbidden Mechanics）

---

## 1. 技术说明

| 项目 | 说明 |
| --- | --- |
| 页面 | 手写 HTML，共享同一套页头 / 页脚结构 |
| 样式 | 单个 `css/main.css`，CSS 变量控制颜色与间距 |
| 脚本 | `js/i18n.js`（文案词典）、`js/content.js`（数据渲染）、`js/app.js`（交互） |
| 数据 | `data/*.json`，由 `fetch` 读取 |
| 字体 | 系统字体栈，不请求外部字体服务 |
| 第三方依赖 | 无。没有 CDN、没有统计脚本、没有 Cookie |
| 构建 | 无。改完文件直接提交即可 |

> 由于使用 `fetch` 读取 `data/*.json`，**不能直接双击 `index.html`** 打开（`file://` 协议会被浏览器拦截）。请使用本地 HTTP 服务，见第 3 节。

---

## 2. 目录结构

```text
.
├── index.html                     首页
├── games.html                     作品索引
├── devlog.html                    开发日志
├── about.html                     关于
├── privacy.html                   隐私政策（草稿模板）
├── terms.html                     用户协议（草稿模板）
├── 404.html                       404 页面
├── site.webmanifest               PWA 清单（图标 / 主题色）
├── robots.txt
├── sitemap.xml
├── .nojekyll                      关闭 GitHub Pages 的 Jekyll 处理
├── css/
│   └── main.css
├── js/
│   ├── i18n.js                    中英文词典 + 语言切换基础
│   ├── content.js                 读取 JSON 并渲染作品 / 日志 / 详情
│   └── app.js                     导航、滚动动画、视差、灯箱、页面过渡
├── data/
│   ├── games.json                 作品数据（唯一数据源）
│   ├── devlogs.json               开发日志数据
│   └── site.json                  站点信息：邮箱、社交链接、运营主体
├── games/
│   └── forbidden-mechanics/
│       └── index.html             《禁忌力学》详情页
└── assets/
    ├── branding/                  Logo、favicon、应用图标
    ├── games/
    │   └── forbidden-mechanics/   封面、主视觉、截图占位（SVG）
    └── images/
        └── og-image.png           社交分享图 1200×630
```

---

## 3. 本地启动

任选一种，在仓库根目录执行：

```bash
# 方式一：Python（Windows / macOS 自带）
python -m http.server 8080

# 方式二：Node
npx serve .
```

然后打开 <http://localhost:8080>。

> 直接双击 HTML 文件时，作品列表、开发日志会显示“内容载入失败”。这是浏览器的跨域限制，不是代码错误。

---

## 4. 部署

1. 提交并推送到 `main` 分支（本阶段请先不要推送）。
2. GitHub 仓库 → Settings → Pages → Source 选择 `Deploy from a branch`，分支 `main`、目录 `/ (root)`。
3. 等待 Actions 完成，访问 <https://cometworks-net.github.io>。

仓库根目录的 `.nojekyll` 必须保留，否则以 `_` 开头的文件或目录可能被 Jekyll 忽略。

### 部署后自检

- 首页、作品、日志、关于、详情页、404 是否都能打开
- 语言切换后刷新，选择是否保留
- 浏览器控制台是否有 404 请求
- 详情页截图能否点击放大

---

## 5. 添加或修改游戏

所有作品信息集中在 `data/games.json`，**不要再往 HTML 里写死作品内容**。

### 5.1 字段说明

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | string | 唯一标识，与详情页 `data-game` 对应，如 `forbidden-mechanics` |
| `slug` | string | 预留，与 `id` 相同即可 |
| `order` | number | 排序，小的在前 |
| `featured` | boolean | 首页首屏使用该作品 |
| `accent` | string | 该作品的主题色（会覆盖页面橙色强调色） |
| `title` | `{zh, en}` | 游戏名称 |
| `latin` | string | 拉丁字副标题，显示在大标题下方 |
| `tagline` | `{zh, en}` | 一句话简介（首屏） |
| `summary` | `{zh, en}` | 列表 / 分享描述用短简介 |
| `description` | `{zh: [], en: []}` | 详情页正文段落数组 |
| `genre` | `{zh: [], en: []}` | 类型标签数组 |
| `platforms` | string[] | 平台，如 `["PC"]` |
| `status` | string | `in-development` / `released`（对应词典 `status.*`） |
| `levels` | number | 关卡数量，用于详情页数值 |
| `cover` | string | 封面图路径（相对站点根目录） |
| `keyArt` | string | 主视觉图路径（列表、首屏、详情页头图） |
| `coverAlt` | `{zh, en}` | 图片替代文本（无障碍 / SEO） |
| `screenshots` | array | `{src, caption{zh,en}, alt{zh,en}, placeholder}` |
| `video` | object | `{provider, url, poster}`；`url` 为空时显示“待上传”占位 |
| `links` | array | `{type, label, url}`；`url` 为空时显示“待配置”且不可点击 |
| `detail` | string | 详情页路径，如 `games/xxx/` |
| `privacy` | string | 隐私政策锚点，如 `privacy.html#xxx` |
| `gameplay` | array | `{title{zh,en}, body{zh,en}}`，核心玩法 |
| `features` | array | `{title{zh,en}, body{zh,en}}`，游戏特色 |

### 5.2 新增一款游戏

1. 在 `assets/games/<slug>/` 放入封面、主视觉、截图。
2. 复制 `games/forbidden-mechanics/` 整个目录为 `games/<slug>/`。
3. 修改新 `index.html` 中：
   - `<body>` 上的 `data-game="<slug>"`
   - `<title>`、`description`、`og:*`、`canonical`
   - `<link>` / `<script>` 的相对路径保持 `../../` 前缀不变（目录层级相同即可）
   - 页面内的 JSON-LD（`VideoGame`）
4. 在 `data/games.json` 的 `games` 数组中追加一条记录。
5. 在 `sitemap.xml` 中补一行 `<url>`。
6. 详情页的“相关日志”会自动按 `gameId` 过滤，无需改动。

> 作品列表、首页首屏、页脚链接都会自动读取 JSON；只有详情页需要手动复制一份。

### 5.3 替换图片

图片路径都相对站点根目录（例如 `assets/games/xxx/keyart.svg`），`content.js` 会自动补上当前页面所需的 `../../` 前缀。

- 推荐格式：`WebP`（照片/截图）、`SVG`（Logo、图标、线稿）
- 建议尺寸：
  - 主视觉 `keyArt`：1920×1080 或更宽（21:9 会做居中裁切）
  - 封面 `cover`：1200×1500（4:5）
  - 截图：1600×900（16:9）
- 替换后同步更新 `width` / `height` 或 `coverAlt`，避免布局跳动与无障碍信息缺失。

---

## 6. 添加开发日志

编辑 `data/devlogs.json`，在 `devlogs` 数组里追加对象（当前为空，因此页面显示空状态）：

```json
{
  "devlogs": [
    {
      "id": "2026-03-01-rooftop-blockout",
      "date": "2026-03-01",
      "title": { "zh": "屋顶白盒完成", "en": "Rooftop blockout done" },
      "summary": { "zh": "一句话摘要", "en": "One-line summary" },
      "body": { "zh": ["段落一", "段落二"], "en": ["Para 1", "Para 2"] },
      "gameId": "forbidden-mechanics",
      "category": "design",
      "cover": "assets/images/devlog/xxx.webp",
      "url": "devlog/2026-03-01-rooftop-blockout.html"
    }
  ]
}
```

| 字段 | 说明 |
| --- | --- |
| `id` | 唯一标识 |
| `date` | `YYYY-MM-DD`，列表按此倒序 |
| `title` / `summary` / `body` | 中英双语 |
| `gameId` | 对应 `games.json` 的 `id`，用于详情页与筛选 |
| `category` | `update` / `design` / `tech` / `release`（对应词典 `devlog.cat.*`） |
| `url` | 可选。填了才可点击，否则为纯文本条目 |

日志正文页目前没有单独模板：如果需要每篇独立页面，建议在 `devlog/` 下新建 HTML，复用现有页头页脚，再把 `url` 指过去。

---

## 7. 中英文文案

- 界面文案：`js/i18n.js`，`zh` 与 `en` 两个对象，键名一致。
- 作品内容：`data/games.json` 里每个字段的 `zh` / `en`。
- 页面 `<title>` / `description`：由 `body` 上的 `data-title` / `data-desc` 指定词典键。
- 语言选择保存在 `localStorage` 的 `cometworks.lang`，默认简体中文。

新增文案时，**中英两边都要加**，否则英文环境会回退到中文。

---

## 8. 待替换 / 待配置清单

### 8.1 素材（当前为占位）

| 路径 | 现状 | 需要替换为 |
| --- | --- | --- |
| `assets/games/forbidden-mechanics/keyart.svg` | 手绘夜景占位图 | 正式主视觉（16:9 或 21:9） |
| `assets/games/forbidden-mechanics/cover.svg` | 手绘封面占位 | 正式封面（4:5） |
| `assets/games/forbidden-mechanics/shot-01~04.svg` | **关卡示意图，非真实截图** | 真实实机截图，并把 `placeholder` 改为 `false` |
| `assets/images/og-image.png` | 用占位主视觉合成的分享图 | 替换主视觉后重新导出 1200×630 |
| `assets/branding/*` | 程序绘制的临时 Logo / 图标 | 正式 Logo 与图标（保留同名文件即可） |

> 占位截图在页面上明确标注“示意图 · 待替换”，且 `screenshots[].placeholder` 为 `true`。请勿把示意图当作真实游戏画面宣传。

### 8.2 配置项（当前为空，页面显示“待配置”）

| 位置 | 字段 | 说明 |
| --- | --- | --- |
| `data/site.json` | `email` | 联系邮箱；为空时页脚与关于页显示“联系邮箱待配置” |
| `data/site.json` | `social.taptap.url` | TapTap 主页 |
| `data/site.json` | `social.bilibili.url` | 哔哩哔哩主页 |
| `data/site.json` | `social.douyin.url` | 抖音主页 |
| `data/games.json` | `links[].url` | 游戏在 TapTap 等平台的详情页 |
| `data/games.json` | `video.url` | 宣传视频。支持视频平台 iframe 嵌入地址，或 `.mp4` / `.webm` 直链 |
| `data/site.json` | `legal.operator` | 运营主体（填入后同步修改 `privacy.html` / `terms.html`） |

外链为空时不会渲染成可点击链接，避免死链；配置后自动变为可点击。

### 8.3 隐私政策与用户协议

`privacy.html` / `terms.html` 目前是**结构模板**：

- 页面顶部有醒目的“草稿 · 未生效”横幅
- 所有正文段落均为“待补充 / 待确认”
- 页面带 `<meta name="robots" content="noindex, follow">`，不会被搜索引擎收录
- `robots.txt` 也屏蔽了这两个页面

在确认真实接入的 SDK、数据收集行为、运营主体、生效日期之前，**不要移除草稿标记，也不要把它当作正式政策对外引用**。

---

## 9. 性能与无障碍

- 首屏只加载 1 张主视觉（SVG）+ 1 个 CSS + 3 个 JS，无外部请求
- 图片均为 `loading="lazy"` + 固定 `width/height`，减少布局跳动
- 无全屏 Canvas、无持续动画循环；彗星轨迹是单条 CSS 动画，移动端自动关闭
- 尊重 `prefers-reduced-motion`：关闭入场、视差、页面过渡与轨迹动画
- 键盘可用：跳转链接、可见焦点环、移动菜单 Esc 关闭、灯箱 ← → / Esc、焦点锁定与归还
- 灯箱图片带 `alt`，占位图带说明文字
- 语言切换会同步更新 `<html lang>`、`<title>` 与分享描述

---

## 10. 测试记录

本地通过 `python -m http.server` 启动后，用 Chrome 在以下分辨率逐页检查：

| 分辨率 | 页面 | 横向溢出 | 控制台错误 | 资源 404 |
| --- | --- | --- | --- | --- |
| 1920×1080 | 全部 8 页 | 无 | 无 | 无 |
| 1366×768 | 全部 8 页 | 无 | 无 | 无 |
| 768×1024 | 全部 8 页 | 无 | 无 | 无 |
| 390×844 | 全部 8 页 | 无 | 无 | 无 |
| 360×800 | 全部 8 页 | 无 | 无 | 无 |

另检查：中英切换与刷新保持、移动端菜单、灯箱（点击放大 / 方向键 / Esc / 滑动）、页脚字标不溢出、`prefers-reduced-motion` 下内容可见。

---

## 11. 维护约定

- 不要引入前端框架或构建工具，保持“改完即部署”。
- 不要把大体积视频放进仓库：宣传视频使用外部平台嵌入地址。
- 不要虚构作品、开发日志、团队成员、成立时间、获奖与商业数据；没有内容时保留空状态。
- 新增页面时复制现有页面的页头 / 页脚，并更新 `aria-current`、`data-title`、`data-desc`。
