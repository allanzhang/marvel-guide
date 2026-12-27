# 漫威电影世界图鉴

面向看过大部分 MCU、但剧情和人物关系还没串起来的读者——用主线复盘、时间线、人物与概念把漫威电影世界重新接起来。

**在线访问：https://allanzhang.github.io/marvel-guide/**

Astro 静态网站，按需加载搜索索引，支持电影专题切换、分类筛选与本地片单，图片取自 TMDB 并转为本地 WebP。每部作品拥有独立详情页，含剧情简介、剧照画廊、出场人物、可追溯台词和 TMDB 用户短评。概念库有 52 个词条，正文自动内联链接电影、人物与概念。

## 使用与维护

- 首页支持专题切换、复联 5 补课片单、人物和篇章跳转。可从任意页面按 `/` 搜索，Esc 关闭。
- 作品页可标记想看和看过，再次点击取消。片单只保存在当前浏览器，清理网站数据会移除。筛选网址只包含条件，分享时不会发送片单。
- 更新电影时区分剧情年份和上映日期。前瞻用 `releaseStatus: upcoming`，不写观看结论和片后状态。上映后改为 `released`，同步复盘、人物与问答。新增简称写入 `aliases`。
- `npm run build` 同时检查生成页面的本地路径和锚点。模拟 Pages 部署可执行 `BASE_PATH=/marvel-guide/ SITE_URL=https://allanzhang.github.io/marvel-guide npm run build`。
- 《复联5》区分公开阵容、观前问答和观后回顾。详情页 #after 包含结局和参考资料。

## 个人补课与防剧透

- 在 `/plan/?target=avengers-doomsday&mode=standard` 选择目标和档位。链接只携带目标和档位，观影记录、上一次路线和防剧透设置保存在各自浏览器。
- `content/prep.json` 按作品 ID 配置前作。数组第一项为核心，第二项为背景补充，每项以空格分隔 ID。独立作品可用空数组。精简取核心，推荐取两项，完整递归展开并在已看节点停止。先选范围，再按前置关系排序并去重。未上映作品只作目标。
- 开启顶部防剧透开关后，单部剧情按看过记录解锁，跨作品区块要求相关作品全部看过。临时查看仅改变当前区块，图谱可临时查看全图。对缺少可靠进度映射的内容（版本说明、章节摘要、搜索中的问答与事件等）保守隐藏。
- 片名、公开海报、角色名称和基本目录仍可见。剧集以整部为单位，未做分集判断。保护仅作用于阅读界面，源文件和第三方搜索摘要不受控制。
- `npm run validate` 校验所有目标、档位、前作依赖、重复与循环引用。

## 交互图鉴

- `/multiverse/?event=heist` 按叙事顺序展示五条故事线。编辑 `content/branches.json` 时，每条事件依次填入 ID、标题、作品 ID、故事线 ID 列表、人物 ID 列表、说明和流向对象。previous 指向前因，context 表示背景，route 标注起点与去向。平行世界一栏合并展示不同世界，并不表示它们属于同一个宇宙。
- `/relationships/?person=tony-stark&to=loki` 展示直接关系及两人之间的一条最短路径。来源为人物弧线的 relationships 字段，双向记录按人物对合并，保留叙述方向和关键作品。类别可重叠，路径只代表已收录的关联。
- `content/variants.json` 为部分角色补充版本说明和事件跳转。版本映射见 src/lib/versions.mjs，89 位人物拆为 97 个节点。不同版本共用档案肖像，不能仅凭肖像判定版本。
- `npm run validate` 同时检查事件引用、人物关系分类和最短路径示例。

## 项目定位

- **目标用户**：看过大部分 MCU，但剧情、人物关系、时间线和概念因果还没完全串起来的观众
- **核心价值**：解决「看过但记不清、知道人物却串不起因果」的痛点
- **收录原则**：判断一部作品是否收录，唯一标准是「观众是否能借此理解背景信息、人物关系、时间线」，不按正史/非正史设硬性分组
- **内容范围**：MCU 全量电影 + 重要剧集（与电影同级别入主线时间线），跨宇宙人物出现时解释串联

## 内容体系（五大维度，全站互链）

| 维度 | 页面 | 说明 |
|------|------|------|
| 主线复盘 | `/recap` | 面向“看过但串不起来”的读者，按 5 篇章 × 25 个跨作品大事件梳理因果、人物变化、概念伏笔和相关作品 |
| 时间线 | `/timeline` | 5 篇章 × 56 部作品按剧情时序混排（电影+剧集同级）；剧集带「观众须知」三段（背景/人物关系/时间线衔接）；篇章头图用 TMDB 宽屏剧照 |
| 作品详情 | `/works/[id]` | 56 个独立页面，含独立横幅、观看决策（主线核心/背景推荐/支线拓展 + 跳过影响）、剧情简介、不对称剧照宫格、出场人物卡、有出处的台词、TMDB 用户短评（中文优先） |
| 人物墙 | `/characters` | 89 位英雄/反派/配角，三段式文案（他是谁/他的作用/他的故事线）|
| 概念库 | `/concepts` | 52 个设定词条（无限宝石/魔法体系/组织/种族/事件），含定义、背景、关联作品与人物，42 个长词条附剧情脉络 |
| 中英对照 | 全站正文 | 中文优先，链接提示保留英文原名。正文人物/概念/电影名自动内联链接对应页面 |

时间线、人物页、概念页均直达作品详情页；作品详情页回链人物与时间线，形成「作品 ↔ 人物 ↔ 概念」双向闭环。

### 观看决策系统

已发行作品按整条主线分三级。具体目标的核心前作由 prep.json 单独确定。

- **主线核心** — 主线起点、团队格局变化和跨作品规则
- **背景推荐** — 人物、阵营与设定的背景
- **支线拓展** — 按兴趣观看的独立故事

每部作品附「如果跳过」一句话说明，每个篇章有「本篇核心任务」导读，帮助观众快速判断看什么、怎么看。

## 数据规模

- 5 篇章（远古与二战 → 多元宇宙时代）
- 40 部电影 + 16 部剧集（跨阶段精选，含跨宇宙注解）
- 89 位人物（含出演剧集关联）
- 52 个概念词条
- 56 部作品的剧情简介、222 张剧照及宣传图、精选影评（含中文影评）
- 25 个主线复盘事件、15 个常见疑问、89 条人物弧线、42 个概念的剧情脉络（189 个关键节点 + 约 2 万字故事叙事）
- 207 个静态页面 + sitemap

## 技术栈

- **Astro 5** — 纯静态生成，使用原生浏览器交互
- **原生 CSS** — 设计令牌 + 页面级样式，无框架
- **JSON 数据源** — `content/` 下多个集合，id 互相引用，构建时自动生成人物/概念/电影三向内联链接
- **TMDB API** — 海报、肖像和剧照来源，含用户上传内容（拉取脚本见 `scripts/`）

## 本地开发

```bash
npm install
npm run dev      # 本地预览
npm run build    # 构建到 dist/（含 sitemap 生成）
npm run validate # 数据引用完整性校验（唯一性/必填/双向链接）
npm run preview  # 预览构建产物
```

## 如何添加内容

所有内容在 `content/` 目录的七个 JSON 文件中，改完依次执行：

```bash
npm run validate   # 校验引用完整性（作品↔人物↔概念双向链接必查）
node scripts/annotate-terms.mjs  # 名词中英对照标注（幂等）
npm run build      # 构建
```

- `eras.json` — 时代篇章（主题色、头图剧照、导读、核心任务 coreGoal）
- `movies.json` — 电影（剧情年份、梗概、剧情简介 overview、主线定位 storyRole、关键记忆点 keyTakeaways、片后状态 aftermath、观看优先级 watchPriority、跳过影响 skipImpact、剧照 stills、影评 reviews、关联人物、跨宇宙注解、台词）
- `series.json` — 剧集（含「观众须知」三段：backgroundNote/relationsNote/timelineNote，其余字段同电影；核心剧集同样补齐主线定位、关键记忆点和片后状态）
- `characters.json` — 人物（三段式文案、角色弧线 characterArc、关系变化、分组、关联作品）
- `concepts.json` — 概念词条（定义、来源、剧情作用 narrativeRole：关键节点 keyMoments + 多段故事 story + 当前状态 currentStatus、出现作品、相关概念/人物）
- `recap.json` — 主线复盘（篇章、大事件、关键转折、人物变化、概念伏笔、相关作品）
- `faq.json` — 常见疑问（时间穿越、多元宇宙、响指、人物去向、未上映走向）

> 注意：JSON 内文案中的引号请使用中文弯引号「」而非 ASCII 直引号「"」，否则会破坏 JSON 结构。

## 图片维护

56 部作品各有独立海报和横幅，画廊另收录 222 张剧照与宣传图。《秘密战争》仅展示前瞻宣传图。全站 89 位人物统一使用 3:4 WebP 角色造型照，涵盖剧照、角色海报和宣传插画。人物墙、详情页和关系图谱共用选图，圆形头像按人脸位置取景。TMDB 收录的图片不一定是片方正式发布的剧照。

- `content/media.json` 按 TMDB 作品 ID 和类型记录人工选图。人物图片单独标明来源作品，包含分季海报与单集剧照。frame 依次为水平中心、顶部和高度在原图中的比例，输出比例为 3:4。
- `npm run media:discover` 读取环境变量或本地 `.env.local` 中的 TMDB_ACCESS_TOKEN 或 TMDB_API_KEY。候选和历史放在 `.tmdb-cache/`。首次列出未选候选，后续仅在 added 中列出新图。missing 列出目录里消失的选图。只读取候选，不修改站点。使用 `-- --offline` 可读取缓存目录。
- 检查各作品的 `*.candidates.json` 中的 preview 链接，按需把 path 填入选图清单。画廊张数变化时，同时调整作品的 stills。保留无字横图，优先中文海报，核对演员版本和圆形头像裁切。
- `npm run media:sync` 按清单下载并编码变化项，依赖 curl 与 sharp。图片输出至 public，`content/media-lock.json` 保存选图和文件摘要。提交时连同清单与图片一起提交，回退时恢复同一版本。不要将密钥或原图缓存提交到仓库。
- `npm run media:check` 离线检查文件摘要、比例、尺寸、重复图和人物覆盖，已接入 validate。正常构建不访问 TMDB。

旧版 fetch-tmdb 脚本仅用于未纳入清单的素材。篇章和概念背景沿用已有精选。

## 部署

GitHub Actions 自动部署：**每次 push main** → Astro 构建 → GitHub Pages 发布。

- 线上地址：https://allanzhang.github.io/marvel-guide/
- 仓库：https://github.com/allanzhang/marvel-guide
- 部署配置：`.github/workflows/deploy.yml`（构建时注入 SITE_URL / BASE_PATH 环境变量）

## 内容分期

- **M1（已完成）**：无限传奇全量（4 篇章 / 24 部电影 / 37 个人物）
- **M2（已完成）**：多元宇宙时代（Phase 4-6 电影 + 剧集入主线 + 概念库 + 工程打磨 + TMDB 真实图片）
- **M3（已完成）**：作品详情页（剧照/剧情简介/影评）、观看决策系统、全量人物补齐（89 位）、全站双向链接
- **M4（已完成）**：主线复盘页（25 个跨作品大事件、人物/概念/作品互链、未上映前瞻边界）、FAQ 页（15 个高频疑问）、首页专题与分类入口
- **M5（已完成）**：作品详情补强（storyRole/keyTakeaways/aftermath）、人物弧线与关系变化、概念剧情作用、三种卡片视觉统一、全站错链与 base path 检查
- **M6（已完成）**：概念库全面故事化——42 个词条全部补齐「关键节点速览 + 完整故事 + 当前状态」，约 2 万字叙事把概念在 MCU 中的来龙去脉串成因果链；概念详情页底部升级为横向影片海报墙 + 圆形人物头像行；正文富文本新增电影名自动内联链接
- **后续维护**：《秘密战争》上映后补全；概念与篇章配图单独记录在 media.json 的 illustrations 中，禁止与作品横幅和画廊重复

## 免责声明

内容整理自公开资料（TMDB / 豆瓣 / 时光网），仅供学习参考，非商用。漫威（Marvel）相关版权归漫威影业所有。

### 核心流程回归

`npm run build` 会校验生成后的搜索排序、剧情时间、剧透依赖和《复联5》角色关联。人物名单依据 [Disney+ 公开角色表](https://www.disneyplus.com/explore/articles/avengers-doomsday-cast-characters)，31 位角色均使用角色造型照，取自不同参演作品。

可在装有 Chrome 与 `playwright-core` 的环境执行浏览器回归。先启动预览，再将 GUIDE_URL 设为带末尾斜杠的站点根地址。

```sh
GUIDE_URL=http://127.0.0.1:4325/marvel-guide/ node scripts/check-browser.cjs
```

测试使用隔离会话，覆盖手机和桌面搜索、刷新后撤销看过、跨作品伏笔、人物及时间线展示。

## 内容与体验回归

- 56 部作品均有主线定位，已发行的 55 部必须提供主线要点和片后人物状态。编辑解读与 TMDB 简介分栏，未核实台词留在 unverifiedQuotes，只有带文本、场景、来源及链接的 verifiedQuotes 会公开。
- 人物阶段必须包含在出演列表内，作品与人物双向关联。构建前运行 npm run validate，构建时检查所有站内引用。
- 时间线和复盘页的条目位置与最近八个页面保存在本机，可从首页清除。探索路径仅存在当前标签页会话。完整补课以不裁剪的依赖树为分母，已看与可略过分开计数，撤销后重新计算。
- 浏览器测试需要本机 Chrome 和 playwright-core。先启动预览，将 GUIDE_URL 指向带末尾斜杠的站点根地址，依次运行 node scripts/check-browser.cjs 和 node scripts/check-experience.cjs。

## 个性化与预算

- 首页优先展示想看且未看的作品，再考虑复联 5 相关性、已看前作和主线分级。全部看完后改为主线重温。关联人物随推荐作品变化，防剧透时隐藏。
- 时长表 content/minutes.json 的单位为分钟。电影用 TMDB runtime，剧集汇总正季各集 runtime，不含特别篇。尚未上映的目标无需时长。预算按完整作品计算，指定重温优先，其余按直接核心、直接背景、间接前作分配，保留依赖顺序。
- 观看偏好保存在本机。本次计时在标签页会话内跨刷新保留，更换目标、档位或条件时重置。重新计时不修改观看状态。
- 运行 node scripts/check-personal.cjs 检查个性化、阅读恢复、反馈与素材加载。运行环境与前述浏览器测试相同。

### 发布前检查

GitHub Pages 的项目站点路径为 `/marvel-guide/`。运行以下命令可复现线上路径和链接校验。

```sh
npm run validate
SITE_URL=https://allanzhang.github.io/marvel-guide BASE_PATH=/marvel-guide/ npm run build
```

构建会生成 `dist/robots.txt` 和 `dist/sitemap.xml`，校验页面 canonical、站点地图、资源与深链。
项目子目录的 robots.txt 无法控制整个域名。发布后可在对应的 Search Console 资源提交
[站点地图](https://allanzhang.github.io/marvel-guide/sitemap.xml)。
如维护域名根站点，可将生成文件中的项目路径规则和 Sitemap 行合并到根站点的 robots.txt，保留其他项目的规则。

启动子路径预览后，在安装了 Chrome 和 playwright-core 的环境执行
`GUIDE_URL=http://127.0.0.1:4325/marvel-guide/ node scripts/check-launch.cjs`。
该测试使用隔离的浏览器数据，覆盖补课、推荐、防剧透、搜索、移动端首屏与初始传输量。

### 分享卡与人物分支

构建时使用项目已有的 Sharp、海报、肖像和概念图生成静态 JPEG，浏览页面不会加载整套分享卡。建议构建机安装苹方或 Noto Sans CJK SC。Pages 工作流已包含中文字体安装步骤。新增栏目时，在 `src/lib/page-meta.mjs` 中登记名称与素材。

`npm run build` 自动核对所有页面的 Open Graph 和 Twitter 图片地址、图片尺寸、文件重复情况、JSON-LD 实体及面包屑。人物经历中若存在多个版本，在人物数据的 `storyNodes` 按事件顺序指定图谱节点，构建时检查数量和归属。

使用子路径预览运行 `GUIDE_URL=http://127.0.0.1:4325/marvel-guide/ node scripts/check-polish.cjs`，验证跨目标筛选、人物版本、剧透保护和分享资源。正式发布后还需检查目标分享平台抓取的缩略图和缓存。
