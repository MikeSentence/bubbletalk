# 信息架构（IA）· BubbleTalk

> 最后更新：2026-12-24（底部 Tab：句库 / 练习 / 专项 / 翻译 / 我的；练习、专项为枢纽页）
> 代码位置：`index.html` 的 `PAGES` / `showPage()` / `tabOf` / `renderPractice()` / `renderHub()`

## 1. 一级导航（底部 Tab，固定 5 个）

| Tab | page id | 定位 | 里面放什么 |
|---|---|---|---|
| 📚 句库 | `page-library` | 默认首页、核心内容 | 继续上次 / 待复习 + 1020 句列表 + 搜索 / 分类 / 难度；点进去是句子详情（连读拆解、跟读纠音、循环朗读、例句） |
| 🎯 练习 | `page-practice` | 题型枢纽（「怎么练」） | 造句（`drill`）· 听力（`quiz`）· 填空（`fill`）三张题型卡，卡上只显示当前设置 / 最佳成绩等状态 |
| 🧩 专项 | `page-hub` | 学习模块枢纽（「学什么」） | 学习计划（`plan` / `planunit`，模板 / 自定义 → 单元：逐句跟读 + 单元小测过关）· 背单词（`vocab`，词书内自选学段存 `lk_wordStage`）· 音标（`phonics`）；「语法学习」（时态 · 从句 · 词性）为「规划中」占位，未来在各子模块内自选小学 / 初中 / 高中 |
| 🌐 翻译 | `page-trans` | 独立工具 | 输入 → 实时显示句库里的相近句 → 在线翻译（译文带逐词音标 + 连读拆解）；底部显示今日剩余字符额度 |
| 👤 我的 | `page-me` | 个人数据 | 统计、收藏（句子 / 例句 / 单词 / 翻译）、造句卡壳本、分类编码表 |

手机端（<900px）一次只显示一页；桌面端（≥900px）左侧句库 + 底部 Tab 常驻，右侧整页切换。

## 2. 页面流转

```mermaid
flowchart TD
  LIB[📚 句库 library] --> DET[句子详情 detail]
  DET --> EX[例句详情 example]
  PR[🎯 练习 practice] --> DR[造句 drill]
  PR --> QZ[听力 quiz]
  PR --> FL[填空 fill]
  QZ -. 答后点答案 / 查看详情 .-> DET
  FL -. 揭示后点答案 .-> DET
  HB[🧩 专项 hub] --> PL[学习计划 plan]
  PL --> PU[计划单元 planunit]
  PU -. 点句子跟读 .-> DET
  PU -. 单元小测（听力 / 填空） .-> QZ
  PU -. 单元小测（连读填空） .-> FL
  HB --> VO[背单词 vocab]
  HB --> PH[音标 phonics]
  TR[🌐 翻译 trans] -. 点相近句 .-> DET
  ME[👤 我的 me] --> DET
  ME -. 收藏的翻译点条目 .-> TR
```

## 3. 页面清单与归属 Tab

| page id | 所属 Tab（`tabOf`） | 入口 | 备注 |
|---|---|---|---|
| `library` | 句库 | Tab | 默认首页 |
| `detail` | 句库 | 点任意句子 / 听力、填空揭示后点答案 / 翻译相近句 | 桌面端右栏 |
| `example` | 句库 | 句子详情 → 例句列表 / 我的收藏的例句 | 桌面端右栏 |
| `practice` | 练习 | Tab | 枢纽页，无返回键 |
| `drill` | 练习 | 练习页「造句」卡 | 设置页 / 答题页 / 结算页在同一 `page-drill` 内切换 |
| `quiz` | 练习 | 练习页「听力」卡 | 同上 |
| `fill` | 练习 | 练习页「填空」卡 | 同上 |
| `hub` | 专项 | Tab | 枢纽页，无返回键 |
| `plan` | 专项 | 专项页「学习计划」卡 | 进行中计划 / 模板 / 自定义 / 我的模板；顶部「‹ 返回」回专项页 |
| `planunit` | 专项 | 计划页继续 / 单元编号 / 过关后「下一单元」 | 跟读清单 + 单元小测入口；小测复用 `quiz` / `fill` 页（`quizState.plan` / `fillState.plan` 标记计划来源，结算返回单元） |
| `vocab` | 专项 | 专项页「背单词」卡 | 顶部「‹ 返回」回专项页 |
| `phonics` | 专项 | 专项页「音标」卡 | 顶部「‹ 返回」回专项页 |
| `trans` | 翻译 | Tab | 一级工具页 |
| `me` | 我的 | Tab | — |

### 导航历史约定

- 一级 Tab（`library` / `practice` / `hub` / `trans` / `me`）统称 `ROOT_PAGES`，`navigate()` 对它们用 **`history.replaceState`**：切 Tab 不往历史栈里加页面。
- 子页（`detail` / `example` / `vocab` / `phonics` / `plan` / `planunit` / `quiz` / `fill` / `drill`）用 **`history.pushState`**：系统返回键与页面「‹ 返回」都回到上一层（子页 → 所属枢纽 / 列表）。
- 每个子页都有可见返回入口：`quiz` / `fill` / `drill` 的 hero 左上角 `.hero-back[data-back]`，`vocab` / `phonics` 的顶栏 `.back[data-back]`，`detail` / `example` 的顶栏 `.back[data-back]`；统一走 `goBack()`（`history.back()`）。

## 4. 主要 localStorage 键（统一 `lk_` 前缀，经 `store.get/set` 读写）

| 键 | 内容 |
|---|---|
| `lk_wordStage` | 背单词词书所选学段（`all` / `primary` / `junior` / `senior` / `cet4` / `cet6`），只作用于词书 |
| `lk_best` / `lk_mastery` / `lk_favs` | 听力最佳正确率 / 句子掌握度 / 收藏的句子 id |
| `lk_exFavs` / `lk_wordFavs` | 收藏的例句（`主句id:例句序号`）/ 收藏的单词 |
| `lk_transFavs` | 收藏的翻译：`[{en, zh, at}]`，按英文去重 |
| `lk_transDraft` / `lk_transDay` | 翻译输入草稿 / 今日已用字符 `{day, chars}`（本地估算，每日重置） |
| `lk_wordProg` / `lk_wordCfg` / `lk_wordNewDay` | 背单词 Leitner 进度 / 每日新词量 / 今日新词计数 |
| `lk_ipaBest` | 音标小测最佳正确率 |
| `lk_quizCfg` / `lk_fillCfg` / `lk_drillCfg` / `lk_drillStuck` | 听力 / 填空 / 造句设置与造句卡壳本 |
| `lk_plan` / `lk_planCfg` | 学习计划：`{active:{title,pass,cfg,units:[{title,ids,read,quizBest,passed}]},templates:[]}` / 自定义表单草稿 |

> 旧版的 `lk_transKey` / `lk_transCfg`（大模型 API 配置）已随功能下线，初始化时会被清除。

## 5. 以后加东西放哪里（约定）

- **新增题种**（如听写）：新建 `<section class="page" id="page-xxx">` → 加进 `PAGES`；在 `showPage()` 的 `tabOf` 里映射到 `practice`；在 `renderPractice()` 里加一张 `.hub-card[data-open="xxx"]`；设置 / 答题 / 结算可沿用同一 page 内的状态机。
- **新增学习模块**（时态、词性等）：新建 `<section class="page" id="page-xxx">` → 加进 `PAGES`；`tabOf` 映射到 `hub`；在 `renderHub()` 里把对应 `.hub-soon` 占位换成 `.hub-card`；数据尽量单独成 `xxx.js`（挂 `window.XXX`），运行时派生字段可直接挂到 `PHRASES` 上。
- **底部 Tab 固定 5 个**：句库 / 练习 / 专项 / 翻译 / 我的；枢纽页是卡片列表，模块 / 题种增多时向下滚动即可，不需要改布局。
- 枢纽页卡片统一用 `data-open="<page id>"`，点击由全局事件委托调用 `navigate()`，无需逐个绑定；新子页记得带「‹ 返回」（`data-back`）。
- 页面文案原则：**少写解释性文字，用布局表达结构**；模块卡只保留标题 + 状态摘要，不在页面上堆玩法说明（玩法与限制记在 README）。
