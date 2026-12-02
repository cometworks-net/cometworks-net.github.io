# 彗星工坊 Comet Works 官网

彗星工坊（Comet Works）独立游戏工作室官网。原生 HTML / CSS / JavaScript，无构建流程、无框架、无后端，直接托管在 GitHub Pages。

- 线上地址：<https://cometworks-net.github.io>
- 仓库：<https://github.com/cometworks-net/cometworks-net.github.io>
- 部署分支：`main`，部署目录：仓库根目录
- 当前作品：《禁忌力学》（Forbidden Mechanics）

---

## 1. 第二版重构说明（2026-12）

第一版把《禁忌力学》当成了首页主角，配色是黑 + 橙的工业风，Logo 和游戏图都是程序生成的占位素材。第二版做了整体重做：

| 项目 | 第一版 | 第二版 |
| --- | --- | --- |
| 品牌主体 | 首页首屏是游戏宣传页 | 首页首屏是**彗星工坊**品牌，游戏退到第二屏 |
| 配色 | 黑 / 灰白 / 暖橙 | 深紫 `#251A46` / 浅紫 `#B49BFF` / 浅底 `#F8F6FC` |
| 版式 | 深色通栏、超大页脚字标 | 浅色编辑式排版、发丝分隔线、深紫陈述带 |
| Logo | 程序绘制的橙色 SVG | 正式紫色徽标（PNG，含浅色版/图标） |
| 游戏图片 | 手绘 SVG 占位图 | 6 张真实游戏截图（WebP） |
| 平台信息 | PC（错误） | TapTap 小游戏，未正式发布 |
| 开发动态 | 首页显示空状态 | 数据为空时**整个区块隐藏**，页面保留 |
| 法律页 | 页脚有入口 | 移除入口，仅保留草稿页（noindex），可访问但不对外展示 |

首页的品牌首屏由 `js/i18n.js` 的静态文案驱动，**不再由 `featured` 游戏渲染**，游戏主题色也只作用于详情页，不会覆盖全站品牌色。

---

## 2. 技术说明

| 项目 | 说明 |
| --- | --- |
| 页面 | 手写 HTML，共享同一套页头 / 页脚 |
| 样式 | 单个 `css/main.css`，CSS 变量控制颜色与间距 |
| 脚本 | `js/i18n.js`（文案）、`js/content.js`（数据渲染）、`js/app.js`（交互） |
| 数据 | `data/*.json`，由 `fetch` 读取 |
| 字体 | 系统字体栈，不请求外部字体服务 |
| 第三方依赖 | 无。没有 CDN、统计脚本、Cookie |
| 构建 | 无。改完文件直接提交 |

> 因为用 `fetch` 读取 JSON，**不能直接双击 `index.html`**（`file://` 会被浏览器拦截）。请用本地 HTTP 服务，见第 4 节。

---

## 3. 目录结构

```text
.
├── index.html                     首页（品牌首屏 + 作品 + 陈述带 + 关于）
├── games.html                     游戏作品
├── devlog.html                    开发动态
├── about.html                     关于我们
├── privacy.html                   隐私政策（草稿模板，noindex）
├── terms.html                     用户协议（草稿模板，noindex）
├── 404.html
├── site.webmanifest
├── robots.txt
├── sitemap.xml
├── .nojekyll
├── css/main.css
├── js/
│   ├── i18n.js                    中英词典
│   ├── content.js                 作品 / 动态 / 详情渲染
│   └── app.js                     导航、入场、灯箱、页面过渡
├── data/
│   ├── games.json                 作品数据（唯一数据源）
│   ├── devlogs.json               开发动态（当前为空）
│   └── site.json                  站点信息与社交链接
├── games/
│   └── forbidden-mechanics/
│       └── index.html             《禁忌力学》详情页
└── assets/
    ├── branding/
    │   ├── logo.png               正式 Logo 全称版（透明背景）
    │   ├── logo-mark.png          仅图形标（浅色背景用）
    │   ├── logo-light.png         全称版浅色（深色背景用）
    │   ├── logo-mark-light.png    图形标浅色（页脚用）
    │   ├── favicon.ico
    │   ├── icon-192.png / icon-512.png
    │   └── apple-touch-icon.png
    ├── games/forbidden-mechanics/
    │   ├── keyart.webp            首页/列表主图（真实截图）
    │   └── screenshots/           6 张实机截图（WebP，1280×720）
    └── images/
        └── og-image.png           社交分享图 1200×630
```

---

## 4. 本地启动

仓库根目录执行任意一种：

```bash
python -m http.server 8080
# 或
npx serve .
```

打开 <http://localhost:8080>。

> 双击 HTML 打开时，作品与动态区域会显示「内容载入失败」，这是 `file://` 的跨域限制，不是代码错误。

---

## 5. 设计规范

| Token | 值 | 用途 |
| --- | --- | --- |
| `--ink` | `#251a46` | 主文字、深色陈述带、主按钮 |
| `--body` | `#30283d` | 正文 |
| `--muted` | `#6b617e` | 辅助文字、标签 |
| `--paper` | `#f8f6fc` | 页面底色 |
| `--paper-2` | `#ffffff` | 作品区块底色（浅深交替） |
| `--lilac` | `#b49bff` | 品牌轨迹、星形、深底强调 |
| `--violet` | `#6c4be0` | 链接悬停、焦点描边 |
| `--line` | `rgba(37,26,70,.13)` | 发丝分隔线 |

- 中文为主、英文为辅；标题使用紧字距（-0.03em ~ -0.045em），不使用装饰性英文编号。
- 无圆角卡片、无玻璃拟态、无渐变背景、无满屏粒子。品牌图形只有：一条彗星轨迹、少量四角星、Logo 本身。
- 详情页 `.page-game` 单独一套暖色 + 橙色变量，**作用域仅限该页**。

---

## 6. 添加或修改作品

作品信息集中在 `data/games.json`。

### 字段

| 字段 | 说明 |
| --- | --- |
| `id` / `slug` | 唯一标识，与详情页 `data-game` 对应 |
| `order` | 排序（小在前） |
| `featured` | 首页作品区主推 |
| `title` / `latin` | 名称与拉丁副标题，`{zh, en}` |
| `tagline` / `summary` | 一句话简介 / 列表简介，`{zh, en}` |
| `description` | 详情页段落数组，`{zh: [], en: []}` |
| `genre` / `platforms` | 类型、平台，`{zh: [], en: []}` |
| `status` | `in-development` / `released` |
| `levels` | 关卡数 |
| `keyart` | 列表与首页主图（建议 1280×720） |
| `hero` | 详情页首图（可选，缺省用 `keyart`） |
| `imageAlt` | 主图替代文本，`{zh, en}` |
| `screenshots` | `{src, caption{zh,en}, alt{zh,en}}` |
| `video` | `{url, title}`；`url` 为空时详情页**不出现**视频区块 |
| `links` | `{type:"taptap", label, url}`；为空时不渲染按钮 |
| `detail` | 详情页路径 |
| `gameplay` / `features` | `{title{zh,en}, body{zh,en}}` 数组 |

### 新增一款游戏

1. 图片放到 `assets/games/<slug>/`。
2. 复制 `games/forbidden-mechanics/` 为 `games/<slug>/`，改 `<body data-game="<slug>">`、`<title>`、`description`、`og:*`、`canonical`、JSON-LD。
3. 在 `data/games.json` 的 `games` 里追加记录。
4. 在 `sitemap.xml` 补一行。

首页、作品页、页脚「作品」栏都会自动读取 JSON；只有详情页需要复制。

---

## 7. 添加开发动态

编辑 `data/devlogs.json`（当前为空数组）：

```json
{
  "devlogs": [
    {
      "date": "2026-03-01",
      "title": { "zh": "屋顶白盒完成", "en": "Rooftop blockout done" },
      "gameId": "forbidden-mechanics",
      "category": "design",
      "url": ""
    }
  ]
}
```

- 为空时：首页**整块隐藏**，`devlog.html` 显示一行安静的说明。
- 有内容时：首页自动出现最近 3 条，页面按日期倒序。
- `category`：`update` / `design` / `tech` / `release`。

---

## 8. 已确认的外部链接

| 位置 | 字段 | 地址 |
| --- | --- | --- |
| 厂商主页 | `data/site.json → social.taptap.url` | <https://www.taptap.cn/developer/482360> |
| 游戏主页 | `data/games.json → links[taptap].url` | <https://www.taptap.cn/app/1089771> |
| 代码仓库 | `data/site.json → social.github.url` | <https://github.com/cometworks-net> |

所有外链均为 `target="_blank" rel="noopener noreferrer"`。未配置的 B 站、抖音、邮箱**不会渲染**，页面上不再出现「待配置」。

---

## 9. 仍需提供的素材与信息

| 项目 | 位置 | 说明 |
| --- | --- | --- |
| 宣传视频 | `data/games.json → video.url` | 填 B 站/YouTube 嵌入地址或 `.mp4` 直链才会出现视频区块 |
| B 站 / 抖音 | `data/site.json → social.*` | 填入 URL 后自动出现在页脚与关于页 |
| 联系邮箱 | `data/site.json → email` | 目前为空，页面不展示邮箱 |
| 隐私政策 / 用户协议正文 | `privacy.html` / `terms.html` | 目前全是「待补充」，带草稿横幅与 `noindex`，**未在导航与页脚提供入口** |
| 运营主体 | `data/site.json → legal.operator` | 确认后同步修改两个法律页 |
| 更多游戏截图 / 封面 | `assets/games/forbidden-mechanics/` | 现有 6 张实机截图可用；若有正式 KV 可替换 `keyart.webp` |

Logo 已使用正式徽标（512×512 原图派生），未做拉伸或重新设计，仅做了浅色背景版与深色背景版。

---

## 10. 测试记录

本地 `python -m http.server` 启动后，Chrome 逐页检查：

| 分辨率 | 页面 | 横向溢出 | 控制台错误 | 资源 404 |
| --- | --- | --- | --- | --- |
| 1920×1080 | 全部 7 页 + 详情 | 无 | 无 | 无 |
| 1366×768 | 同上 | 无 | 无 | 无 |
| 768×1024 | 同上 | 无 | 无 | 无 |
| 390×844 | 同上 | 无 | 无 | 无 |
| 360×800 | 同上 | 无 | 无 | 无 |

另外确认：

- 首页首屏是「彗星工坊」，不出现游戏名与游戏状态
- 中英切换后首屏仍为品牌内容，`<html lang>`、标题、描述同步
- 游戏主题色只在详情页生效，首页/作品页保持品牌紫
- `devlogs.json` 为空时首页无「开发动态」区块
- 5 个 TapTap 入口（首页 1、作品页 1、详情页 2、页脚/关于）均可点击并新窗口打开
- 灯箱：点击放大、← → 切换、Esc 关闭、移动端滑动、焦点归还
- `prefers-reduced-motion` 下无动画且内容可见

---

## 11. 部署

1. 推到 `main`（本次仅本地提交，未推送）。
2. Settings → Pages → Source：`Deploy from a branch`，分支 `main`，目录 `/ (root)`。
3. 保留 `.nojekyll`。

---

## 12. 维护约定

- 不引入框架与构建工具。
- 不虚构作品、动态、团队、成立时间、获奖与运营信息。
- 未完成的页面（法律草稿）不做正式入口。
- 新增图片优先 WebP，`<img>` 保留 `width`/`height` 与 `alt`。
