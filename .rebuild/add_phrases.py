#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 new_phrases.txt 里的新句追加到 extra.js（不动已有 1020 句）。

new_phrases.txt 每行：group|en|zh|cats|key|keyZh|ex1en|ex1zh|ex2en|ex2zh
规则：只收「生活常用」级句子（日常口语能直接用）；不要第三人称叙述、书面正式腔、过时说法、谚语。
追加后需要重跑 gen_ipa.py（生成 ipa.js）与 gen_en_ipa.py（若有词频文件）。

用法：python add_phrases.py            # 校验 + 写入
      python add_phrases.py --dry-run  # 只校验，不写
"""
import io
import json
import os
import re
import sys
from taxonomy import CODES

BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(BASE)
SRC = os.path.join(BASE, 'new_phrases.txt')


def norm(s):
    s = s.replace('\u2019', "'").replace('\u2018', "'").lower()
    s = re.sub(r"[^a-z0-9' ]+", ' ', s)
    return re.sub(r'\s+', ' ', s).strip()


def load_extra():
    src = io.open(os.path.join(OUT, 'extra.js'), encoding='utf-8').read()
    return json.JSONDecoder().raw_decode(src[src.index('['):])[0]


def lib_sentences():
    """已有句库的全部英文（主句 + 扩展句），用于查重。"""
    src = io.open(os.path.join(OUT, 'data.js'), encoding='utf-8').read()
    out = set(re.findall(r'\ben:\s*(["\'])(.+?)\1', src))
    out = {norm(m[1]) for m in out}
    for e in load_extra():
        out.add(norm(e['en']))
    return out


def parse_new():
    rows = []
    for ln, raw in enumerate(io.open(SRC, encoding='utf-8'), 1):
        s = raw.strip()
        if not s or s.startswith('#'):
            continue
        p = s.split('|')
        if len(p) != 10:
            raise SystemExit(f'第 {ln} 行字段数 {len(p)} != 10: {s[:60]}')
        rows.append(dict(zip(['group', 'en', 'zh', 'cats', 'key', 'keyZh', 'ex1en', 'ex1zh', 'ex2en', 'ex2zh'], [x.strip() for x in p]), ln=ln))
    return rows


def main():
    dry = '--dry-run' in sys.argv
    extra = load_extra()
    existing = lib_sentences()
    ext_by_norm = {norm(e['en']): e for e in extra}
    existing_keys = {norm(e.get('key', '')) for e in extra}
    rows = parse_new()
    rows_new, in_batch = [], set()
    errs, warns = [], []
    for r in rows:
        ln = r['ln']
        n = norm(r['en'])
        k = norm(r['key'])
        # 已在库中且 key 一致（例如重跑同一批文件）→ 跳过，不重复追加
        if n in ext_by_norm and norm(ext_by_norm[n].get('key', '')) == k:
            continue
        cats = r['cats'].split(',')
        if any(c not in CODES for c in cats):
            errs.append(f"L{ln} 分类非法: {r['cats']}")
        if not r['en'] or not r['zh']:
            errs.append(f"L{ln} 缺 en/zh")
        if n in existing or n in in_batch:
            errs.append(f"L{ln} 与已有句子重复: {r['en']}")
        in_batch.add(n)
        if not k or k not in n:
            errs.append(f"L{ln} key 未出现在 en 中: {r['key']} / {r['en']}")
        if k and k in existing_keys:
            warns.append(f"L{ln} key 与已有词块重复: {r['key']}")
        exs = [r['ex1en'], r['ex2en']]
        if any(not x or not x[0].isupper() for x in exs):
            warns.append(f"L{ln} 例句疑似格式问题: {exs}")
        if not r['ex1zh'] or not r['ex2zh']:
            errs.append(f"L{ln} 缺例句中文")
        if k and not any(k in norm(x) for x in exs):
            warns.append(f"L{ln} 例句里没有原样出现 key({r['key']}): {r['en']}")
        # 分级准入：新句只收「生活常用」档；疑似叙述句/书面腔给提示，人工复核后再入库
        if re.match(r'^(he|she|they|his|her|their|the|a|an)\b', r['en'], re.I) and not r['en'].rstrip().endswith('?'):
            warns.append(f"L{ln} 疑似第三人称叙述/书面判断句，确认是否生活常用: {r['en']}")
        if re.search(r'\b(however|therefore|moreover|furthermore|nevertheless|consequently)\b', r['en'], re.I):
            warns.append(f"L{ln} 疑似书面连接词: {r['en']}")
        rows_new.append(r)
    if errs:
        print('校验失败:')
        for e in errs:
            print('  ' + e)
        raise SystemExit(1)
    skipped = len(rows) - len(rows_new)
    if warns:
        print('提示:')
        for w in warns:
            print('  ' + w)
    print(f'校验通过：批次 {len(rows)} 条，其中已在库中跳过 {skipped} 条，待追加 {len(rows_new)} 条（分类与 key 合法、无重复）。')
    if dry or not rows_new:
        return
    nxt = max(e['num'] for e in extra) + 1
    for i, r in enumerate(rows_new):
        tip = f"核心词块：{r['key']}（{r['keyZh']}）。把这个词块当成一个整体记，后面两句例句只是换了场景和搭配，词块原样出现。"
        extra.append({
            'num': nxt + i, 'en': r['en'], 'zh': r['zh'], 'cats': r['cats'].split(','),
            'simple': True, 'key': r['key'], 'keyZh': r['keyZh'],
            'examples': [{'en': r['ex1en'], 'zh': r['ex1zh']}, {'en': r['ex2en'], 'zh': r['ex2zh']}],
            'tip': tip,
        })
    js = 'window.EXTRA_PHRASES = ' + json.dumps(extra, ensure_ascii=False, separators=(',', ':')) + ';\n'
    io.open(os.path.join(OUT, 'extra.js'), 'w', encoding='utf-8', newline='\n').write(js)
    # 同步分级映射：新增句默认标为 daily（生活常用）；序号 0..29 是精讲层，扩展层从 30 起
    tpath = os.path.join(BASE, 'tier.json')
    if os.path.exists(tpath):
        tier = json.load(io.open(tpath, encoding='utf-8'))
        total = len(extra) + 30
        for i in range(len(tier), total):
            tier[str(i)] = 'daily'
        json.dump(dict(sorted(tier.items(), key=lambda kv: int(kv[0]))), io.open(tpath, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(f'已追加 {len(rows_new)} 条：num {nxt}..{nxt + len(rows_new) - 1}，extra 总条数 {len(extra)}')


if __name__ == '__main__':
    main()
