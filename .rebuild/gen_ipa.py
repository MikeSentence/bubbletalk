#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""为全部主句与例句生成参考音标与连读拆解（基于 CMUdict，规则保守，非人工校对）。

产物：ipa.js
  window.EXAMPLE_IPA = { phraseId: [ {words, ipa, links, auto}, ... ] }
  window.MAIN_IPA    = { phraseId: {words, ipa, links, auto} }
words 每项：[text, ipa, tag, joinToNext, punctAfter]
  tag: strong / weak
  joinToNext: link(⌒) / assim(≈) / stop(×) / elision(↝) / ""
  punctAfter: 紧跟该词的标点（如 , . ? !）
依赖：pip install pronouncing
"""
import json
import re
import os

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
VOWELS = ('ɑ', 'æ', 'ə', 'ɔ', 'aʊ', 'aɪ', 'ɛ', 'ɝ', 'eɪ', 'ɪ', 'i', 'oʊ', 'ɔɪ', 'ʊ', 'u')
STOPS = ('p', 'b', 't', 'd', 'k', 'ɡ')

# 只做有把握的弱读；不碰 will / that / you 这类强依赖句法的位置
WEAK = {
    'a': 'ə', 'an': 'ən', 'the': 'ðə', 'of': 'əv', 'to': 'tə', 'for': 'fə',
    'and': 'ənd', 'but': 'bət', 'can': 'kən', 'could': 'kəd',
    'would': 'wəd', 'should': 'ʃəd', 'have': 'həv', 'has': 'həz',
    'had': 'həd', 'been': 'bɪn', 'are': 'ə', 'was': 'wəz', 'were': 'wə',
    'do': 'də', 'does': 'dəz', 'from': 'frəm', 'at': 'ət', 'as': 'əz',
    'some': 'səm', 'than': 'ðən',
}
FUNC = set(WEAK) | {'is', 'he', 'she', 'it', 'we', 'they', 'you', 'your',
                    'my', 'me', 'his', 'her', 'our', 'them', 'in', 'on', 'with'}
# CMUdict 未收录的专名 / 口语缩写，手工补少量常见项
EXTRA_LEX = {
    'bai': 'baɪ', 'li': 'li', 'prof': 'prɑf',
    'stomachache': 'ˈstʌməkˌeɪk',
    'wechat': 'ˈwiˌtʃæt',
    'qr': 'ˌkjuˈɑr',
}
TOKEN_RE = re.compile(r"[A-Za-z]+(?:'[A-Za-z]+)?|[.,!?;:]")


def arp_to_ipa(phones):
    out = []
    for ph in phones.split():
        ph = re.sub(r'[012]', '', ph)
        if ph in ARP:
            out.append(ARP[ph])
    return ''.join(out)


def lookup(word):
    lw = word.lower()
    if lw in EXTRA_LEX:
        return EXTRA_LEX[lw]
    ph = pronouncing.phones_for_word(lw)
    if ph:
        return arp_to_ipa(ph[0])
    # 处理 's 所有格等：拆成词干 + z/s
    if lw.endswith("'s"):
        stem = lw[:-2]
        ph = pronouncing.phones_for_word(stem)
        if ph:
            base = arp_to_ipa(ph[0])
            return base + ('z' if base and base[-1] not in STOPS and base[-1] not in ('s', 'ʃ', 'tʃ', 'z', 'ʒ') else 's')
    # 音节拆分兜底
    for part in lw.split("'"):
        ph = pronouncing.phones_for_word(part)
        if ph:
            return arp_to_ipa(ph[0])
    return None


def end_v(ipa):
    return any(ipa.endswith(v) for v in VOWELS)


def start_v(ipa):
    return any(ipa.startswith(v) for v in VOWELS)


def join_kind(prev_ipa, next_ipa, prev_word, next_word):
    if not prev_ipa or not next_ipa:
        return ''
    # 同化：t/d + y -> tʃ/dʒ
    if prev_ipa[-1] in ('t', 'd') and next_ipa.startswith('j'):
        return 'assim'
    # 失爆：爆破音 + 辅音（不跨元音）
    if prev_ipa[-1] in STOPS and not start_v(next_ipa) and not next_ipa.startswith('j'):
        return 'stop'
    # 连读：辅+元 或 元+元
    if end_v(prev_ipa) and start_v(next_ipa):
        return 'link'
    if not end_v(prev_ipa) and start_v(next_ipa):
        return 'link'
    return ''


DESC = {'link': '连读', 'assim': '同化', 'stop': '失爆', 'elision': '省音'}


def build_example(sentence):
    toks = TOKEN_RE.findall(sentence)
    words = []
    for tok in toks:
        if re.fullmatch(r'[.,!?;:]', tok):
            if words:
                words[-1][4] += tok
            continue
        ipa = lookup(tok)
        if not ipa:
            return None
        words.append([tok, ipa, 'strong', '', ''])
    if not words:
        return None

    for i, w in enumerate(words):
        lw = w[0].lower()
        prev_punct = words[i - 1][4] if i > 0 else ''
        is_last = (i == len(words) - 1)
        can_weak = (i > 0 and not is_last and not prev_punct and lw in WEAK)
        if can_weak:
            weak_ipa = WEAK[lw]
            if lw == 'the' and i + 1 < len(words) and start_v(words[i + 1][1]):
                weak_ipa = 'ði'
            w[1] = weak_ipa
            w[2] = 'weak'
        elif lw in FUNC and i > 0 and not is_last and not prev_punct:
            w[2] = 'weak'

    for i in range(len(words) - 1):
        if words[i][4]:          # 有标点就不连
            continue
        words[i][3] = join_kind(words[i][1], words[i + 1][1], words[i][0], words[i + 1][0])

    links = []
    for i in range(len(words) - 1):
        j = words[i][3]
        if j and len(links) < 4:
            links.append(f'{words[i][0]}-{words[i + 1][0]} {DESC[j]}')
    return {
        'words': words,
        'ipa': '/' + ' '.join(w[1] for w in words) + '/',
        'links': '；'.join(links) + ('。' if links else ''),
        'auto': True,
    }


def load_extra(path):
    src = open(path, encoding='utf-8').read()
    return json.JSONDecoder().raw_decode(src[src.index('['):])[0]


def parse_en_line(text):
    """从形如 en: "..." 或 en: '...' 的行里取字符串值。"""
    val = text.split('en:', 1)[1].strip().rstrip(',')
    if val and val[0] in ('"', "'"):
        q = val[0]
        end = val.find(q, 1)
        if end > 0:
            return val[1:end]
    return None


def load_precise(path):
    """data.js 是 JS 对象字面量（无引号键 + 注释），按 id 块取出主句与 examples 的英文。"""
    src = open(path, encoding='utf-8').read()
    nl = chr(10)
    marker = nl + '  {' + nl + '    id: '
    out = []
    for blk in src.split(marker)[1:]:
        pid = blk.split(',')[0].strip()
        if not pid.isdigit():
            continue
        head = blk.split('examples: [', 1)[0]
        en = None
        for line in head.split(nl):
            if 'en:' in line:
                en = parse_en_line(line)
                if en:
                    break
        ens = []
        if 'examples: [' in blk:
            exb = blk.split('examples: [', 1)[1].split(']', 1)[0]
            for line in exb.split(nl):
                if 'en:' in line:
                    v = parse_en_line(line)
                    if v:
                        ens.append(v)
        out.append({'id': int(pid), 'en': en or '', 'examples': [{'en': x} for x in ens]})
    return out


def main():
    precise = load_precise(os.path.join(BASE, 'data.js'))
    extra = load_extra(os.path.join(BASE, 'extra.js'))
    base_id = max(p['id'] for p in precise)
    ex_out = {}
    main_out = {}
    total = 0
    failed = []

    def add_main(pid, sentence):
        item = build_example(sentence)
        if item is None:
            failed.append((pid, sentence))
            item = {'words': [], 'ipa': '', 'links': '', 'auto': True}
        main_out[str(pid)] = item

    for p in precise:
        add_main(p['id'], p['en'])
        arr = []
        for e in p.get('examples', []):
            item = build_example(e['en'])
            if item is None:
                failed.append((p['id'], e['en']))
                item = {'words': [], 'ipa': '', 'links': '', 'auto': True}
            arr.append(item)
            total += 1
        ex_out[str(p['id'])] = arr
    for i, p in enumerate(extra):
        # 关键：extra.js 的 num 有跳号，index.html 是按数组顺序 id++ 合并的，必须按 i 对齐
        pid = base_id + 1 + i
        add_main(pid, p['en'])
        arr = []
        for e in p.get('examples', []):
            item = build_example(e['en'])
            if item is None:
                failed.append((pid, e['en']))
                item = {'words': [], 'ipa': '', 'links': '', 'auto': True}
            arr.append(item)
            total += 1
        ex_out[str(pid)] = arr
    dest = os.path.join(BASE, 'ipa.js')
    with open(dest, 'w', encoding='utf-8', newline='\n') as f:
        f.write('/* 主句与例句参考音标、连读拆解：由 CMUdict + 保守连读规则批量生成，非人工校对，仅供参考。 */\n')
        f.write('window.MAIN_IPA = ')
        json.dump(main_out, f, ensure_ascii=False, separators=(',', ':'))
        f.write(';\nwindow.EXAMPLE_IPA = ')
        json.dump(ex_out, f, ensure_ascii=False, separators=(',', ':'))
        f.write(';\n')
    print('主句数:', len(main_out), '| 例句数:', total, '| 失败:', len(failed), failed[:8])
    print('输出:', dest, os.path.getsize(dest), 'bytes')
    for pid in ('1', '31', '32'):
        if pid in main_out and pid in ex_out:
            m = main_out[pid]
            ex = ex_out[pid][0]
            print(pid, '主句:', m['ipa'], '|', m['links'])
            print(pid, '例句:', ex['ipa'], '|', ex['links'])


if __name__ == '__main__':
    main()
