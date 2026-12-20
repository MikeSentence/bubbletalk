# -*- coding: utf-8 -*-
import os, re, glob
from taxonomy import CODES
BASE = os.path.dirname(os.path.abspath(__file__))
CJK = re.compile(r'[\u4e00-\u9fff]')
seen_nums = {}
errs = []
hits = {}
cntdist = {}
for f in sorted(glob.glob(os.path.join(BASE, 'b*.txt'))):
    fn = os.path.basename(f)
    for ln, raw in enumerate(open(f, encoding='utf-8'), 1):
        s = raw.strip()
        if not s: continue
        p = s.split('|')
        if p[1] == 'DROP':
            if len(p) != 2: errs.append(f'{fn}:{ln} DROP format')
            continue
        if len(p) != 8:
            errs.append(f'{fn}:{ln} field count {len(p)} :: {s[:60]}')
            continue
        num, codes_s, key, kzh, e1, z1, e2, z2 = p
        codes = codes_s.split(',')
        if not re.match(r'^\d{2}(,\d{2})*$', codes_s):
            errs.append(f'{fn}:{ln} #{num} bad codes "{codes_s}"')
        for c in codes:
            if c not in CODES: errs.append(f'{fn}:{ln} #{num} unknown code {c}')
        if len(codes) != len(set(codes)): errs.append(f'{fn}:{ln} #{num} dup codes {codes_s}')
        for c in codes: hits[c] = hits.get(c, 0) + 1
        cntdist[len(codes)] = cntdist.get(len(codes), 0) + 1
        if not key.strip(): errs.append(f'{fn}:{ln} #{num} empty key')
        if not CJK.search(kzh): errs.append(f'{fn}:{ln} #{num} key zh no CJK: {kzh}')
        for e, z in ((e1, z1), (e2, z2)):
            if key.lower() not in e.lower():
                errs.append(f'{fn}:{ln} #{num} key "{key}" NOT in: {e}')
            if not re.search(r'[A-Za-z]', e): errs.append(f'{fn}:{ln} #{num} example no latin: {e}')
            if not CJK.search(z): errs.append(f'{fn}:{ln} #{num} example zh no CJK: {z}')
            if re.search(r'[\u4e00-\u9fff]', e): errs.append(f'{fn}:{ln} #{num} example en has CJK: {e}')
            if len(e.split()) > 22: errs.append(f'{fn}:{ln} #{num} example too long: {e}')
            if len(e) < 4: errs.append(f'{fn}:{ln} #{num} example too short: {e}')
            if '  ' in e or ' ,' in e or ' .' in e: errs.append(f'{fn}:{ln} #{num} spacing: {e}')
        if e1.strip().lower() == e2.strip().lower(): errs.append(f'{fn}:{ln} #{num} duplicate examples')
        if num in seen_nums: errs.append(f'{fn}:{ln} #{num} duplicate num (also {seen_nums[num]})')
        seen_nums[num] = fn
print('entries:', len(seen_nums), 'missing:', [i for i in range(1, 998) if str(i) not in seen_nums][:10])
print('label count dist:', dict(sorted(cntdist.items())))
print('cat hits:', {c: hits.get(c, 0) for c in CODES}, 'total hits:', sum(hits.values()))
print('errors:', len(errs))
for e in errs[:80]: print(e)
