# 信息架构（IA）· BubbleTalk

> 最后更新：2026-12-26（底部 Tab：学习计划 / 句库 / 练习 / 翻译 / 我的；学习计划为首页主线）
> 代码位置：`index.html` 的 `PAGES` / `showPage()` / `tabOf` / `ROOT_PAGES` / `renderPlanPage()` / `renderPractice()` / `renderFavs()`

## 1. 一级导航（底部 Tab，固定 5 个）

| Tab | page id | 定位 | 里面放什么 |
|---|---|---|---|
| 📅 学习计划 | `page-plan` | 默认首页、主线学习、产品品牌位 | 顶部 hero = 产品介绍（泡泡听说品牌 + 已掌握 / 连续 / 听力最佳）；小节头「📅 学习计划 · 主线 · 每天一个单元 · 跟读 + 小测过关」；当前计划卡（进度条 + 单元编号 + 继续 + 放弃这份计划）+ 模板 / 我的模板 / 自定义计划列表（每个计划各自存进度，卡片标出未开始 / 已过 x/y 单元 / ✓ 已完成并带自己的进度条，切换不丢进度）；点「开始」或「继续」进入计划单元页；从其他 Tab 回来时恢复计划里刚才停留的页面（首页 / 单元 / 单元点开的句子详情 / 计划小测 / 计划填空），在计划单元内点本 Tab 回首页 |
| 📚 句库 | `page-library` | 内容资料库 | 自己的 hero（📚 句库 + 共 1020 句 / 20 个场景 / 889 句可练连读填空）+ 上次一句 / 待复习入口 + 搜索 + 分类 / 难度 + 筛选信息行右侧「📋 场景说明表 ›」（弹层为底部浮层，手机端最高约 72% 屏高；表格滚到顶部时在任意位置下滑、拖动条、点遮罩或 Esc 都能关）+ 1020 句列表；点进去是句子详情（连读拆解、跟读纠音、循环朗读、例句） |
| 🎯 练习 | `page-practice` | 练习与学习模块枢纽 | **综合**：造句（`drill`）· 听力（`quiz`）· 填空（`fill`）；**专项**：背单词（`vocab`）· 音标（`phonics`）· 语法学习（规划中） |
| 🌐 翻译 | `page-trans` | 独立工具 | 输入 → 实时显示句库里的相近句 → 在线翻译（译文带逐词音标 + 连读拆解）；底部显示今日剩余字符额度 |
| 👤 我的 | `page-me` | 个人数据 | 统计卡片、收藏计数入口（句子 / 例句 / 单词 / 翻译 → `favs` 子页）、造句卡壳本 |

手机端（<900px）一次只显示一页；桌面端（≥900px）左侧句库列表常驻，右侧显示当前一级页 / 详情，两栏各滚各的。

## 2. 页面流转

```mermaid
flowchart TD
  PL[📅 学习计划 plan] --> PU[计划单元 planunit]
  PU -. 点句子跟读 .-> DET[句子详情 detail]
  PU -. 单元小测（听写 / 填空） .-> QZ[听力 quiz]
  PU -. 单元小测（连读填空） .-> FL[填空 fill]
  LIB[📚 句库 library] --> DET
  DET --> EX[例句详情 example]
  PR[🎯 练习 practice] --> DR[造句 drill]
  PR --> QZ
  PR --> FL
  PR --> VO[背单词 vocab]
  PR --> PH[音标 phonics]
  QZ -. 答后点原句 / 查看详情 .-> DET
  FL -. 揭示后点原句 .-> DET
  ME[👤 我的 me] --> FV[我的收藏 favs]
  FV --> DET
  FV --> EX
  ME --> DET
  TR[🌐 翻译 trans] -. 点相近句 .-> DET
```

## 3. 页面清单与归属 Tab

| page id | 所属 Tab（`tabOf`） | 入口 | 备注 |
|---|---|---|---|
| `plan` | 学习计划 | Tab | 默认首页；无当前计划时为推荐卡 + 更多计划，有当前计划时为进度卡 + 换计划；每份计划按固定 key 各自保存进度，切换计划不会互相覆盖；新建计划按主分类轮转选句（相邻单元换场景）并优先避开其他计划已排过的句子；进行中的计划卡提供「重建本计划」（按当前句库随机换一批句子重排单元、清空本计划进度）与「放弃当前计划」 |
| `planunit` | 学习计划 | 计划首页「开始/继续」、单元编号、过关后「下一单元」 | 顶部「‹ 返回」回计划首页；单元内跟读清单 + 小测入口 |
| `library` | 句库 | Tab | 内容库；列表始终直接可见 |
| `detail` | 句库 | 点任意句子 / 听力、填空揭示后点原句 / 翻译相近句 / 收藏子页 / 计划单元里的句子 | 桌面端右栏；从计划单元进入时计入计划记忆，再回学习计划 Tab 仍回到该句 |
| `example` | 句库 | 句子详情 → 例句列表 / 收藏子页例句 | 桌面端右栏；循环读与录音跟读评分复用句子详情同款样式与评分（不写掌握度、不计入学习计划）；两处录音区只留一句操作提示，评分说明收在「更多说明」气泡（点别处 / Esc 关闭） |
| `practice` | 练习 | Tab | 枢纽页，无返回键；分组「综合」「专项」 |
| `drill` | 练习 | 练习页「综合 · 造句」卡 | 设置 / 答题 / 结算在同一 page 内切换 |
| `quiz` | 练习 | 练习页「综合 · 听力」卡、计划单元小测 | 普通听力与计划小测各用独立状态（`normalQuizState` / `planQuizCache`） |
| `fill` | 练习 | 练习页「综合 · 填空」卡、计划单元小测 | 普通填空与计划小测各用独立状态（`normalFillState` / `planFillCache`） |
| `vocab` | 练习 | 练习页「专项 · 背单词」卡 | 顶部「‹ 返回」回练习页 |
| `phonics` | 练习 | 练习页「专项 · 音标」卡 | 顶部「‹ 返回」回练习页 |
| `trans` | 翻译 | Tab | 一级工具页 |
| `me` | 我的 | Tab | — |
| `favs` | 我的 | 我的页四张收藏计数卡 | 顶部「‹ 返回」回我的页；内部用 句子 / 例句 / 单词 / 翻译 标签切换 |

### 导航历史约定

- 一级 Tab（`plan` / `library` / `practice` / `trans` / `me`）统称 `ROOT_PAGES`，`navigate()` 对它们用 **`history.replaceState`**：切 Tab 不往历史栈里加页面。
- 子页（`detail` / `example` / `vocab` / `phonics` / `planunit` / `favs` / `quiz` / `fill` / `drill`）用 **`history.pushState`**：系统返回键与页面「‹ 返回」都回到上一层。
- 每个子页都有可见返回入口：`quiz` / `fill` / `drill` 的 hero 左上角 `.hero-back[data-back]`，`planunit` / `vocab` / `phonics` / `detail` / `example` / `favs` 的顶栏 `.back[data-back]`；普通页面统一走 `goBack()`（`history.back()`，根页兜底回 `plan`），计划上下文里的页面（历史状态带 `plan:true`）返回固定回计划上一级：句子详情 / 小测 / 填空 → 单元页，单元页 → 计划首页。
- 计划记忆 `planLast` 只记录计划自己的页面（`plan` / `planunit` / 从单元进入的 `detail` / `quiz` / `fill`）；从其他 Tab 点回学习计划时按它用 `replaceState` 还原，句库或练习里的普通详情 / 普通小测不覆盖它。

### 听力 / 填空的两种上下文

- **普通模式**：从练习页进入，使用自己的设置（`lk_quizCfg` / `lk_fillCfg`）、自己的题组进度和听力最佳（`lk_best`）；顶部「↻ 重新出题」立即换一组新题；结算页有重考同组 / 换一批 / 改范围。
- **计划小测**：从计划单元进入，复用 `quiz` / `fill` 页面但题组来自单元句子，顶部按钮为「‹ 返回单元」；结果写回 `lk_plan` 的单元 `quizBest`，不改写普通听力进度和 `lk_best`。计划内未答完的小测按「计划 id + 单元」单独缓存，可与普通进度交替进行。

## 4. 主要 localStorage 键（统一 `lk_` 前缀，经 `store.get/set` 读写）

| 键 | 内容 |
|---|---|
| `lk_plan` / `lk_planCfg` | 学习计划：`{activeId, plans:[{id,key,title,pass,cfg,units:[{title,ids,read,quizBest,passed}]}], templates:[]}`（每份计划一条记录，各存各的进度） / 自定义表单草稿 |
| `lk_mastery` / `lk_best` / `lk_favs` | 句子掌握度：`{[id]:{lv,s,last,seen}}` / 听力最佳正确率 / 收藏的句子 id |
| `lk_resume` | 上次打开的句子 `{id,at,via}`（句库顶部「上次」小卡） |
| `lk_exFavs` / `lk_wordFavs` | 收藏的例句（`主句id:例句序号`）/ 收藏的单词 |
| `lk_transFavs` | 收藏的翻译：`[{en, zh, at}]`，按英文去重 |
| `lk_trDraft` / `lk_transDay` | 翻译输入草稿 / 今日已用字符 `{day, chars}`（本地估算，每日重置） |
| `lk_wordProg` / `lk_wordCfg` / `lk_wordNewDay` / `lk_wordStage` | 背单词 Leitner 进度 / 每日新词量 / 今日新词计数 / 词书学段（只作用于词书） |
| `lk_ipaBest` | 音标小测最佳正确率 |
| `lk_quizCfg` / `lk_fillCfg` / `lk_drillCfg` / `lk_drillStuck` | 听力 / 填空 / 造句设置与造句卡壳本 |
| `lk_streak` / `lk_lastDay` | 连续打卡天数与最后打卡日 |
| `lk_loopCfg` / `lk_drillStats` | 循环朗读设置 / 造句统计 |

> 计划小测的临时题组只放内存（按计划 id + 单元分桶），刷新页面后重新抽题；已过关与 `quizBest` 存在 `lk_plan`，不会丢。

## 5. 以后加东西放哪里（约定）

- **新增综合题型**（如听写）：新建 `<section class="page" id="page-xxx">` → 加进 `PAGES`；`tabOf` 映射到 `practice`；在 `renderPractice()` 的「综合」组加一张 `.hub-card[data-open="xxx"]`；设置 / 答题 / 结算沿用同一 page 的状态机。
- **新增专项学习模块**（时态、词性等）：新建 `<section class="page" id="page-xxx">` → 加进 `PAGES`；`tabOf` 映射到 `practice`；`renderPractice()` 里把「专项」组的 `.hub-soon` 占位换成 `.hub-card`；数据尽量单独成 `xxx.js`（挂 `window.XXX`），学段在模块内部自选，不新增全站学段过滤。
- **新增一级入口**只有跨模块的工具才加到底部 Tab；当前固定 5 个：学习计划 / 句库 / 练习 / 翻译 / 我的。
- 枢纽页卡片统一用 `data-open="<page id>"`，点击由全局事件委托调用 `navigate()`；新的子页记得带「‹ 返回」（`data-back`）。
- 页面文案原则：**少写解释性文字，用布局表达结构**；模块卡只保留标题 + 状态摘要，玩法与限制记在 README。
- **前端功能测试**：改动后跑 `python tests/run_e2e.py`（见 README「前端功能测试」）；新增页面 / 题型时在 `tests/scenarios.js` 补一条完整用户流程。
