# -*- coding: utf-8 -*-
"""Rebuild extra.js from hand-written batches (b01..b14) + cleaned parent overrides."""
import os, re, json, glob, io
from taxonomy import CODES

BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(BASE)
orig = json.load(io.open(os.path.join(BASE, 'orig.json'), encoding='utf-8'))

# 原文勘误：错误/残缺/中式英文/错译的父句
OV = {
  38: ("They hurt.", "（伤口）疼。"),
  56: ("Count me in.", "算上我。"),
  64: ("Do I have to?", "非做不可吗？"),
  70: ("Anything else?", "还要别的吗？"),
  82: ("Excuse me, sir.", "先生，打扰一下。"),
  87: ("I'll see to it.", "我会处理的。"),
  95: (None, "哪一天都行。"),
  99: ("I didn't mean it.", "我不是故意的。"),
  100: ("I'll fix you up.", "我会帮你安排的。"),
  103: ("So far, so good.", "到目前为止还不错。"),
  115: ("I'm on your side.", "我站在你这边。"),
  117: ("Well, it depends.", "噢，这得看情况。"),
  119: (None, "真划算！"),
  127: ("Easy come, easy go.", "来得容易，去得快。"),
  143: ("Yes, I suppose so.", "是的，我也这么认为。"),
  144: ("You can't miss it.", "你一定能找到的。"),
  176: (None, "你干得相当不错！"),
  187: ("Love me, love my dog.", "爱屋及乌。"),
  189: ("Speak louder, please.", "说话请大声点儿。"),
  195: (None, "你的手摸起来很冷。"),
  221: ("A lovely day, isn't it?", "好天气，是吗？"),
  225: (None, "我会小心一些的。"),
  227: ("It is just what I need.", "这正是我所需要的。"),
  233: ("Oh, you are kidding me.", "哦，你别拿我开玩笑了。"),
  234: ("She has gone to school.", "她上学去了。"),
  241: ("First come, first served.", "先到先得。"),
  255: ("She's under the weather.", "她有点不舒服。"),
  259: (None, "冬天是一个寒冷的季节。"),
  261: ("15 divided by 3 equals 5.", "15 除以 3 等于 5。"),
  262: ("All for one, one for all.", "我为人人，人人为我。"),
  263: ("East, west, home is best.", "金窝银窝，不如自己的草窝。"),
  270: ("I heard someone laughing.", "我听见有人在笑。"),
  271: ("I suppose you dance a lot.", "我想你常跳舞吧。"),
  289: ("We just caught the plane.", "我们刚好赶上了飞机。"),
  294: (None, "需要帮忙吗？"),
  295: ("You mustn't aim too high.", "你不可好高骛远。"),
  303: ("He admitted defeat.", "他承认自己失败了。"),
  304: ("He seems a little nervous.", "他显得有点紧张。"),
  309: ("I've got hold of you at last.", "我终于联系上你了。"),
  310: (None, "我有个惊喜给你。"),
  316: ("It has become much cooler.", "天气变得凉爽多了。"),
  320: ("Show your tickets, please.", "请出示你的票。"),
  352: (None, "那我就是你的幸运搭档喽！"),
  358: ("Spring is a pretty season.", "春天是一个好季节。"),
  359: ("The figure seems all right.", "数目看起来是对的。"),
  373: ("I was alone, but not lonely.", "我独自一人，但并不觉得寂寞。"),
  391: ("You really look sharp today.", "你今天真精神！"),
  398: (None, "他是世界上最快乐的人。"),
  422: ("He broke his word once again.", "他又一次违背了诺言。"),
  424: ("He is taller than I by a head.", "他比我高一头。"),
  427: ("I am afraid that I have to go.", "恐怕我得走了。"),
  431: ("I was late for work yesterday.", "我昨天上班迟到了。"),
  435: ("John asked Grace to marry him.", "约翰向格雷斯求婚。"),
  437: ("New China was founded in 1949.", "新中国成立于 1949 年。"),
  438: ("Thanks for the compliment.", "谢谢你的夸奖。"),
  439: ("They blamed the fault on him.", "他们把过失归咎于他。"),
  444: (None, "您觉得这个怎么样？"),
  445: ("What's the weather like today?", "今天天气怎么样？"),
  460: (None, "不要发脾气。"),
  463: (None, "我的假牙还粘在上边呢！"),
  464: (None, "她是位写竖琴曲的作曲家。"),
  466: (None, "和你谈话很愉快。"),
  484: ("I am busy. How is your business?", "我很忙。你的生意做得怎样？"),
  486: ("I feel like eating an ice-cream.", "我想吃一个冰淇淋。"),
  490: ("I'm not guessing. I really know.", "我不是在猜，我真的知道。"),
  503: ("I count you as one of my friends.", "我把你算作我的一个朋友。"),
  528: ("What a lovely little girl she is!", "她是个多么可爱的小女孩啊！"),
  537: ("Don't pull the chairs about, boys!", "不要把椅子拖来拖去，孩子们！"),
  543: ("Here we are. Row M, seats 1 and 3.", "哦，到了。M 排，1 号和 3 号。"),
  547: ("I think you have the wrong number.", "我想你打错号码了。"),
  572: (None, "我可以给你说出很多理由。"),
  573: ("I don't doubt that he will help me.", "我不怀疑他会帮助我。"),
  575: ("I'd like to repair our differences.", "我愿意消除一下我们之间的分歧。"),
  596: ("He's a terrible man when he's angry.", "他生气的时候很可怕。"),
  598: (None, "老让我等你，真是烦透了！"),
  610: ("Our school covers 100 square meters.", "我们学校占地 100 平方米。"),
  612: ("The editor overlooked a print error.", "这位编辑漏掉了一个印刷错误。"),
  617: (None, "这个玩笑开得有点过分了。"),
  623: (None, "停顿一下之后他继续说他的故事。"),
  630: (None, "史密斯老师负责这个班。"),
  648: ("Does the computer ever make a mistake?", "计算机出错吗？"),
  652: (None, "大家都认为他傻。"),
  653: (None, "他双臂抱胸坐在那里。"),
  661: (None, "很明显，是猫偷吃了！"),
  663: ("Now she looks pale as if she were ill.", "现在她脸色苍白，好像病了一样。"),
  674: ("Where can we make the insurance claim?", "我们可以在哪里申请保险理赔？"),
  702: (None, "我不知道怎样表达我的感激之情。"),
  703: ("I have to catch a plane. Could you hurry?", "我得赶飞机，你能快点吗？"),
  707: (None, "除星期天外，她每天去上班。"),
  713: (None, "他们仅一夜就走了 120 英里路。"),
  724: ("It was your turn to wash them yesterday.", "昨天轮到你把它们洗干净。"),
  737: ("Do you feel like going to that new disco?", "你想去那家新开的迪厅吗？"),
  741: (None, "乡村多么宁静美丽啊！"),
  758: ("Have you cleared your luggage with customs?", "你的行李清关了吗？"),
  761: ("How do I control myself? I can't calm down.", "我怎能控制自己？我无法冷静下来。"),
  764: ("I'd like to pick seashells this afternoon.", "今天下午我想去捡贝壳。"),
  765: ("It's odd that they didn't reply to our letter.", "他们没有给我们回信，这真奇怪。"),
  786: ("Do you have any plans for the long weekend?", "这个长周末你有什么安排吗？"),
  796: ("It took him a little time to fix that watch.", "他花了一点时间就修好了那块表。"),
  797: (None, "我爸爸正在家里找票呢！"),
  803: ("There is an interesting film on Channel One.", "第一频道有一部有趣的电影。"),
  808: ("Yes. I wouldn't go home early if I were you.", "是的，如果我是你，我不会早回家。"),
  825: (None, "当老板进来的时候，他们停止了交谈。"),
  835: ("You'll save time not waiting for the elevator.", "不等电梯能省时间。"),
  841: ("I left at six so that I could catch the train.", "我六点出门，以便赶上火车。"),
  847: (None, "他们必须努力工作来养家。"),
  857: (None, "我收到一份请帖，但没有接受。"),
  860: (None, "我打算把灯吊在天花板上。"),
  861: ("It is more important to be healthy than bony slim.", "健康比瘦成皮包骨更重要。"),
  871: ("Every man is a fool sometimes, but none at all times.", "每个人都有犯傻的时候，但没有人永远愚蠢。"),
  877: ("I've got a bad headache, and my nose is running.", "我头疼得厉害，还流鼻涕。"),
  881: ("The No. 13 bus will take you to the hospital.", "13 路公交车会带你去医院。"),
  882: (None, "他们举办舞会来祝贺他的生日。"),
  883: (None, "他们把这本书错放到别的类别里了。"),
  895: (None, "我吃得太饱了，再吃一口就要撑破了。"),
  897: ("I'm sorry, these 2 books are 3 days overdue.", "不好意思，这两本书已经过期 3 天了。"),
  898: ("Janet has forgotten falling off her bicycle.", "珍妮特已经忘了她从自行车上摔下来这件事。"),
  913: ('"I wish I\'d known about that rule earlier," she said.', "“我要是早点知道这个规矩就好了！”她说。"),
  915: ("He holds a position of great responsibility.", "他担任着一个责任重大的职务。"),
  917: ("The No. 13 buses run much more frequently, don't they?", "13 路车跑得更勤，是不是？"),
  923: ("I borrowed a notebook from Tom and I lent it to Mary.", "我从汤姆那儿借了一本笔记本，又把它借给了玛丽。"),
  936: (None, "因为没人帮我，我只好一个人全部做完。"),
  939: (None, "我忘了准备今天要做的演讲。"),
  943: (None, "如今，女性在公共场合化妆打扮是很普遍的事。"),
  944: ("I have to transfer to No. 11 bus, but where is the bus stop?", "我需要换乘 11 路公交车，但是车站在哪儿？"),
  946: ("The rabbit ran into the woods and did not come back any more.", "兔子跑进了树林，再也没有出来。"),
  949: ("I am vacuuming the floor now and have several shirts to iron.", "我正在用吸尘器吸地，还有好几件衬衫要熨。"),
  951: ("There is a broken small old gray stone bridge over the river.", "河上有一座破烂不堪的、古老的灰色小石桥。"),
  955: (None, "你应当永远依靠自己，而不是别人。"),
  956: (None, "我谨向在座各位致以最诚挚的欢迎。"),
  959: ("Walking up and down the stairs would beat any exercise machine.", "上下楼梯比任何健身器材都管用。"),
  960: ("Had it not been for the alarm clock, she wouldn't have been late.", "要不是闹钟，她就迟到了。"),
  961: ("However hard you may work, the boss will not be fully satisfied.", "无论你有多努力，老板总不会完全满意。"),
  966: ("He goes home early every day for fear that his wife would be angry.", "他每天很早就回家，免得老婆生气。"),
  968: (None, "尽管学英语学烦了，我还是会继续学。"),
  976: ("Why don't you find a job and end this dependence upon your parents?", "你为什么不找份工作，不再依靠父母呢？"),
  980: ("I would be very grateful for information about entry to your college.", "如能提供贵校入学信息，我将十分感激。"),
  994: ("The maximum weight allowance is 60 kilos per traveler, excluding hand luggage.", "每位旅客的行李最大重量限额是 60 公斤，手提行李除外。"),
  995: ("You are just putting on a little weight. I believe you'll get that off easily.", "你只是稍微胖了一点，我相信你很快就能减下来。"),
}

def tidy_en(s):
    s = s.replace('\u2019', "'").replace('\u2018', "'").replace('`', "'")
    s = re.sub(r'\s+', ' ', s).strip()
    s = s.replace(' ,', ',').replace(' .', '.').replace(' ?', '?')
    s = re.sub(r',(?=[A-Za-z])', ', ', s)
    s = s.replace('.?', '?').replace('?.', '?').replace('..', '.')
    s = re.sub(r'^([a-z])', lambda m: m.group(1).upper(), s)
    if not re.search(r'[.!?]["”]?$', s):
        s += '.'
    return s

def tidy_zh(s):
    s = re.sub(r'\s+', '', s).strip()
    s = s.replace('。。', '。').replace('，。', '。').replace('，！', '！')
    if s and s[-1] not in '。！？…”」':
        s += '。'
    return s

batches = {}
for f in sorted(glob.glob(os.path.join(BASE, 'b*.txt'))):
    for raw in io.open(f, encoding='utf-8'):
        s = raw.strip()
        if not s: continue
        p = s.split('|')
        n = int(p[0])
        if p[1] == 'DROP':
            batches[n] = None
        else:
            assert len(p) == 8, (f, n)
            codes = p[1].split(',')
            assert all(c in CODES for c in codes), (f, n, codes)
            batches[n] = {'cats': codes, 'key': p[2].strip(), 'keyZh': p[3].strip(),
                          'examples': [{'en': p[4].strip(), 'zh': p[5].strip()},
                                       {'en': p[6].strip(), 'zh': p[7].strip()}]}

out = []
for i, o in enumerate(orig, 1):
    b = batches.get(i)
    if b is None:
        continue
    assert b is not None, f'missing batch for {i}'
    en, zh = o['en'], o['zh']
    if i in OV:
        oe, oz = OV[i]
        if oe: en = oe
        if oz: zh = oz
    en, zh = tidy_en(en), tidy_zh(zh)
    tip = f"核心词块：{b['key']}（{b['keyZh']}）。把这个词块当成一个整体记，后面两句例句只是换了场景和搭配，词块原样出现。"
    out.append({'num': i, 'en': en, 'zh': zh, 'cats': b['cats'], 'simple': True,
                'key': b['key'], 'keyZh': b['keyZh'], 'examples': b['examples'], 'tip': tip})

# 追加 new_phrases.txt：后续新增句统一走这个批次（group|en|zh|cats|key|keyZh|ex1en|ex1zh|ex2en|ex2zh）
# 规则：只收「生活常用」级（日常口语能直接用）；校验/单跑用 add_phrases.py
npath = os.path.join(BASE, 'new_phrases.txt')
if os.path.exists(npath):
    nxt = max(e['num'] for e in out) + 1
    for raw in io.open(npath, encoding='utf-8'):
        sline = raw.strip()
        if not sline or sline.startswith('#'):
            continue
        p = [x.strip() for x in sline.split('|')]
        assert len(p) == 10, sline[:60]
        _g, en, zh, codes_s, key, kzh, e1, z1, e2, z2 = p
        codes = codes_s.split(',')
        assert all(c in CODES for c in codes), codes
        out.append({'num': nxt, 'en': en, 'zh': zh, 'cats': codes, 'simple': True, 'key': key, 'keyZh': kzh,
                    'examples': [{'en': e1, 'zh': z1}, {'en': e2, 'zh': z2}],
                    'tip': f'核心词块：{key}（{kzh}）。把这个词块当成一个整体记，后面两句例句只是换了场景和搭配，词块原样出现。'})
        nxt += 1

js = 'window.EXTRA_PHRASES = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
io.open(os.path.join(OUT, 'extra.js'), 'w', encoding='utf-8', newline='\n').write(js)

hits = {}
for e in out:
    for c in e['cats']: hits[c] = hits.get(c, 0) + 1
print('built entries:', len(out))
print('cat hits:', {c: hits.get(c, 0) for c in CODES}, 'total:', sum(hits.values()))
# sanity: no leftover weird chars in parent en/zh
for e in out:
    if re.search(r'[\u4e00-\u9fff]', e['en']): print('CJK in en', e['num'], e['en'])
    if '  ' in e['en'] or ' ,' in e['en'] or '`' in e['en']: print('spacing', e['num'], e['en'])
    if re.search(r'[A-Za-z]', e['zh']): print('Latin in zh', e['num'], e['zh'])
