#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成翻译页运行时用的英文 → IPA 速查词典 en_ipa.js

- 数据来源：CMUdict（通过 pronouncing 包读取，美式音标）+ 词频表取前 N 个常用词。
- 同时并入 ipa.js 里出现过的所有单词，保证句库里已有的词一定能查到。
- 只输出「单词 → 美式 IPA」映射；弱读、连读 / 失爆 / 同化规则在 index.html 运行时计算（与 gen_ipa.py 同一套规则）。
- 词频表不随仓库保存，重跑时自行下载：
  https://github.com/hermitdave/FrequencyWords → content/2018/en/en_50k.txt
用法：python gen_en_ipa.py <en_50k.txt> [取前 N 个，默认 20000]
"""
import io
import json
import os
import re
import sys

import pronouncing

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

ARP = {
    'AA': 'ɑ', 'AE': 'æ', 'AH': 'ə', 'AO': 'ɔ', 'AW': 'aʊ', 'AY': 'aɪ',
    'EH': 'ɛ', 'ER': 'ɝ', 'EY': 'eɪ', 'IH': 'ɪ', 'IY': 'i', 'OW': 'oʊ',
    'OY': 'ɔɪ', 'UH': 'ʊ', 'UW': 'u',
    'B': 'b', 'CH': 'tʃ', 'D': 'd', 'DH': 'ð', 'F': 'f', 'G': 'ɡ',
    'HH': 'h', 'JH': 'dʒ', 'K': 'k', 'L': 'l', 'M': 'm', 'N': 'n',
    'NG': 'ŋ', 'P': 'p', 'R': 'ɹ', 'S': 's', 'SH': 'ʃ', 'T': 't',
    'TH': 'θ', 'V': 'v', 'W': 'w', 'Y': 'j', 'Z': 'z', 'ZH': 'ʒ',
}
EXTRA = {'stomachache': 'ˈstʌməkˌeɪk', 'wechat': 'ˈwiˌtʃæt', 'qr': 'ˌkjuˈɑr'}
STOPS = ('p', 'b', 't', 'd', 'k', 'ɡ')
WORD_RE = re.compile(r"^[a-z][a-z']*$")


def arp_to_ipa(phones):
    return ''.join(ARP[p] for p in (re.sub(r'[012]', '', x) for x in phones.split()) if p in ARP)


def lookup(word):
    lw = word.lower()
    if lw in EXTRA:
        return EXTRA[lw]
    ph = pronouncing.phones_for_word(lw)
    if ph:
        return arp_to_ipa(ph[0])
    if lw.endswith("'s"):
        base = lookup(lw[:-2])
        if base:
            last = base[-1]
            return base + ('s' if last in STOPS or last in ('s', 'ʃ', 'tʃ', 'z', 'ʒ') else 'z')
    return None


def lib_words():
    """从 ipa.js 里收集句库出现过的所有单词（小写）。"""
    src = io.open(os.path.join(BASE, 'ipa.js'), encoding='utf-8').read()
    words = set()

    def walk(o):
        if isinstance(o, dict):
            if isinstance(o.get('words'), list):
                for w in o['words']:
                    if isinstance(w, list) and w:
                        words.add(str(w[0]).lower())
            for v in o.values():
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)

    for marker in ('window.MAIN_IPA = ', 'window.EXAMPLE_IPA = '):
        i = src.index(marker) + len(marker)
        obj, _ = json.JSONDecoder().raw_decode(src[i:])
        walk(obj)
    return {w for w in words if WORD_RE.match(w)}


def main():
    freq_path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(BASE, '.rebuild', 'en_50k.txt')
    top_n = int(sys.argv[2]) if len(sys.argv) > 2 else 20000
    out = {}
    if os.path.exists(freq_path):
        rank = 0
        seen = set()
        with io.open(freq_path, encoding='utf-8') as f:
            for line in f:
                parts = line.split()
                if not parts:
                    continue
                w = parts[0].lower()
                if w in seen or not WORD_RE.match(w):
                    continue
                seen.add(w)
                # 词频表里排在前 top_n 的有效英文词；命中 CMUdict 的收进词典
                if rank >= top_n:
                    continue
                rank += 1
                ipa = lookup(w)
                if ipa:
                    out[w] = ipa
    else:
        # 没带词频表时：沿用现有 en_ipa.js 的全量词表，只补句库新词，不缩小已有词表
        src = io.open(os.path.join(BASE, 'en_ipa.js'), encoding='utf-8').read()
        out, _ = json.JSONDecoder().raw_decode(src[src.index('{'):])
        print('未找到词频表，沿用现有词表并在其基础上补充句库词')
    # 并入句库词，防止翻译结果命中原句时个别词查不到
    for w in sorted(lib_words()):
        if w not in out:
            ipa = lookup(w)
            if ipa:
                out[w] = ipa
    dest = os.path.join(BASE, 'en_ipa.js')
    with io.open(dest, 'w', encoding='utf-8', newline='\n') as f:
        f.write('/* 运行时英文→IPA 速查词典：CMUdict + 词频前 %d 词 + 句库词，自动音标仅供参考。生成脚本 .rebuild/gen_en_ipa.py */\n' % top_n)
        f.write('window.EN_IPA = ')
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
        f.write(';\n')
    print('词条数:', len(out), '| 输出:', dest, os.path.getsize(dest), 'bytes')


if __name__ == '__main__':
    main()
