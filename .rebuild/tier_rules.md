# 句库分级与新增规则

## 五档分级（只分类，不删句）

| 档位 | 含义 | 句数（共 1196） |
|---|---|---|
| `daily` 生活常用 | 日常对话里能直接用 | 762 |
| `drill` 教材叙述句 | 第三人称叙述、语法操练句，真人对白几乎不会说 | 225 |
| `written` 书面 / 正式 | 说明、议论、正式函电、书面表达 | 154 |
| `proverb` 谚语 / 习语 | 格言、成语，了解即可 | 40 |
| `outdated` 过时表达 | 老教材里的事物或说法 | 15 |

映射存档在 `.rebuild/tier.json`：key 是**合并后序号（0 起）**，value 是档位。序号 0–29 是精讲层，30 起是扩展层（`extra.js` 的数组顺序）。

## 新增 / 扩充句子的准入规则

**只收 `daily`（生活常用）**：新句要能直接对服务员、路人、朋友说出口。以下一律不收：

1. **第三人称叙述**：`He came by train.` / `She mended the broken doll.`（句首 He/She/They/His/Her 的陈述句）
2. **The/A 开头的判断或说明句**：`The population of the city is close to a million.`
3. **书面 / 正式腔**：however、therefore、moreover、书面函电套话、说明文
4. **谚语 / 格言 / 习语**：`Time is money.` / `Let bygones be bygones.`
5. **过时事物或说法**：旅行支票、电报、录像带之类
6. **教材操练句**：语法填空、数字算式、虚构人名对话
7. 已有句子的同义重复（写之前先 `add_phrases.py --dry-run` 查）

写法约定：
- `en` 英文整句（句首大写、带 . ? !）；`zh` 中文意思；
- `cats` 用 01–20 编号、逗号分隔，第 1 个为主分类（见 `taxonomy.py`）；问句加挂 `06`；
- `key` 重点词块必须**原样**出现在 `en` 里，两条例句尽量原样复现 `key`；
- 两条例句各 ≤ 22 词，中文带中文标点，不出现 `|`；
- 英语尽量避开生僻专名和数字（数字会被自动注音跳过）。

## 追加流程

1. 在 `.rebuild/new_phrases.txt` 末尾加行（一行一句，10 段）：
   `group|en|zh|cats|key|keyZh|ex1en|ex1zh|ex2en|ex2zh`
2. 校验并追加（可重复执行，已在库里的行自动跳过）：
   ```bash
   cd .rebuild
   python add_phrases.py            # --dry-run 只校验
   ```
   脚本会：查重、查分类与 key、对新句做「疑似叙述/书面腔」提示、追加到 `extra.js`（数组末尾）、把新句写进 `tier.json` 为 `daily`。
3. 重生成音标：
   ```bash
   python gen_ipa.py
   python gen_en_ipa.py
   ```
   若新词不在 CMUdict（例如 WeChat / QR），先在 `gen_ipa.py` 的 `EXTRA_LEX` 和 `gen_en_ipa.py` 的 `EXTRA` 里补读音。
4. 升级缓存版本：`index.html` 的 `data.js / extra.js / ipa.js` 的 `?v=` 与 `sw.js` 的 `CACHE` 一起 +1；同步 README 里的句数、标签分布、模板池数字；跑 `python tests/run_e2e.py`。
