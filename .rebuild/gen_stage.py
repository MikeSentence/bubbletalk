# -*- coding: utf-8 -*-
"""由公开考纲词表生成词 -> 学段 映射（stage.js），不写原词表释义。
来源：mahavivo/english-wordlists（小学大纲词汇 / 中考词汇 / Highschool 高中 / CET4 / CET6）。
原始词表不进仓库，只输出单词数组与少量不规则变形表。
用法：python gen_stage.py <词表目录>   （目录内需放 小学英语大纲词汇.txt / 中考英语词汇表.txt / Highschool_edited.txt / CET4_edited.txt / CET6_edited.txt；词表文件不进本仓库）
"""
import io, json, os, re, sys

WL_DIR = sys.argv[1] if len(sys.argv) > 1 else '/tmp/wl'
BASE = os.path.dirname(os.path.abspath(__file__))

WORD_RE = re.compile(r"^[a-z][a-z'-]*$")

def clean_w(tok):
    tok = tok.strip().lower().strip("'’").replace('’', "'")
    return tok if WORD_RE.match(tok) else ''

# 小学：纯单词列表
p = set()
for line in io.open(os.path.join(WL_DIR, '小学英语大纲词汇.txt'), encoding='utf-8-sig'):
    line = line.strip()
    if not line: continue
    w = clean_w(line.split()[0])
    if w: p.add(w)

def parse_with_brackets(path):
    out = set()
    for line in io.open(path, encoding='utf-8-sig'):
        s = line.strip()
        if not s: continue
        m = re.match(r"^([A-Za-z][A-Za-z'’-]*(?:\s*\(an\))?)", s)
        if not m: continue
        w = clean_w(m.group(1).split()[0])
        if w: out.add(w)
    return out

j_all = parse_with_brackets(os.path.join(WL_DIR, '中考英语词汇表.txt'))
f_all = set()
for line in io.open(os.path.join(WL_DIR, 'CET4_edited.txt'), encoding='utf-8-sig'):
    s = line.strip()
    m = re.match(r"^([A-Za-z][A-Za-z'’-]*)\s", s + ' ')
    if not m: continue
    w = clean_w(m.group(1))
    if w: f_all.add(w)
s_all = parse_with_brackets(os.path.join(WL_DIR, 'CET6_edited.txt'))
h_all = set()
for line in io.open(os.path.join(WL_DIR, 'Highschool_edited.txt'), encoding='utf-8-sig'):
    w = clean_w(line.split()[0]) if line.strip() else ''
    if w: h_all.add(w)

# 口语里极常用、但传统大纲词表漏收的词：按日常难度归级
EXTRA_PRIMARY = """hey hi yeah yep nope ok okay huh hmm oh ah wow oops bye thanks cool super mom mum dad buddy guys
stuff pizza burger hamburger soda coffee tea juice tv wifi online app website email text messaging blog
selfie photo smartphone laptop tablet battery keyboard screen password username download upload click
gotta wanna gonna lemme gimme kinda sorta ain t
"""
EXTRA_JUNIOR = """awesome deal deal-breaker whatever anyway anywhere someone anyone everyone something anything nothing
guy dude bro sis kudos cheers thanksgiving christmas halloween math soccer football basketball baseball
chocolate pancake sandwich hamburger hamburger cheeseburger nugget menu bill check tip driver customer
discount coupon receipt shopping mall elevator escalator subway metro airport passport flight luggage suitcase
sneakers jeans t-shirt sweater jacket hoodie shorts skirt dress handbag wallet keychain favor favors favorable restroom diets dieting decline declines watermelons watermelon laundry towels towel shampoo soap toothpaste toothbrush mirror comb razor scissors blanket pillow sheets sheet curtain closet drawer fridge refrigerator oven stove microwave sink faucet dish fork spoon knife plates plate bowl bowls cup cups mug mugs straw napkin vacuum broom mop bucket trash garbage rubbish recycle charger plug socket bulb lamp fan heater thermometer medicine pills pill symptom fever cough headaches headache stomachache toothache sore throat bandage clinic pharmacy prescription insurance appointment schedule deadline commute traffic horn brake tire fuel petrol parking
"""
# 去除重复/不合规 token
def norm_words(s):
    out = set()
    for w in s.split():
        w = w.strip().lower()
        if WORD_RE.match(w): out.add(w)
    return out

p |= norm_words(EXTRA_PRIMARY)
j_all |= norm_words(EXTRA_JUNIOR)

j = j_all - p
h = h_all - p - j
f = f_all - p - j - h
s = (s_all | set()) - p - j - h - f

# 不规则变形 -> 原形（取最常用口语原形；只写原形属于较低级别词表的映射）
IRREG = {
 'am':'be','is':'be','are':'be','was':'be','were':'be','been':'be','being':'be',
 'has':'have','had':'have','having':'have',
 'does':'do','did':'do','done':'do','doing':'do',
 'goes':'go','went':'go','gone':'go','going':'go',
 'comes':'come','came':'come','coming':'come',
 'gets':'get','got':'get','gotten':'get','getting':'get',
 'takes':'take','took':'take','taken':'take','taking':'take',
 'makes':'make','made':'make','making':'make',
 'sees':'see','saw':'see','seen':'see','seeing':'see',
 'knows':'know','knew':'know','known':'know','knowing':'know',
 'gives':'give','gave':'give','given':'give','giving':'give',
 'finds':'find','found':'find','finding':'find',
 'thinks':'think','thought':'think','thinking':'think',
 'tells':'tell','told':'tell','telling':'tell',
 'says':'say','said':'say','saying':'say',
 'buys':'buy','bought':'buy','buying':'buy',
 'brings':'bring','brought':'bring','bringing':'bring',
 'pays':'pay','paid':'pay','paying':'pay',
 'leaves':'leave','left':'leave','leaving':'leave',
 'feels':'feel','felt':'feel','feeling':'feel',
 'keeps':'keep','kept':'keep','keeping':'keep',
 'lets':'let','letting':'let',
 'puts':'put','putting':'put',
 'reads':'read','reading':'read',
 'speaks':'speak','spoke':'speak','spoken':'speak','speaking':'speak',
 'writes':'write','wrote':'write','written':'write','writing':'write',
 'eats':'eat','ate':'eat','eaten':'eat','eating':'eat',
 'drinks':'drink','drank':'drink','drunk':'drink','drinking':'drink',
 'runs':'run','ran':'run','running':'run',
 'sits':'sit','sat':'sit','sitting':'sit',
 'stands':'stand','stood':'stand','standing':'stand',
 'meets':'meet','met':'meet','meeting':'meet',
 'sends':'send','sent':'send','sending':'send',
 'spends':'spend','spent':'spend','spending':'spend',
 'costs':'cost','cutting':'cut','cuts':'cut','hitting':'hit','hits':'hit',
 'hurts':'hurt','hurting':'hurt',
 'sleeps':'sleep','slept':'sleep','sleeping':'sleep',
 'wakes':'wake','woke':'wake','woken':'wake','waking':'wake',
 'drives':'drive','drove':'drive','driven':'drive','driving':'drive',
 'rides':'ride','rode':'ride','ridden':'ride','riding':'ride',
 'flies':'fly','flew':'fly','flown':'fly','flying':'fly',
 'wears':'wear','wore':'wear','worn':'wear','wearing':'wear',
 'tries':'try','tried':'try','trying':'try',
 'studies':'study','studied':'study','studying':'study',
 'carries':'carry','carried':'carry','carrying':'carry',
 'worries':'worry','worried':'worry','worrying':'worry',
 'stops':'stop','stopped':'stop','stopping':'stop',
 'plans':'plan','planned':'plan','planning':'plan',
 'lives':'live','lived':'live','living':'live',
 'moves':'move','moved':'move','moving':'move',
 'uses':'use','used':'use','using':'use',
 'wants':'want','wanted':'want','wanting':'want',
 'needs':'need','needed':'need','needing':'need',
 'likes':'like','liked':'like','liking':'like',
 'loves':'love','loved':'love','loving':'love',
 'hates':'hate','hated':'hate','hating':'hate',
 'helps':'help','helped':'help','helping':'hang' if False else 'help',
 'works':'work','worked':'work','working':'work',
 'plays':'play','played':'play','playing':'play',
 'talks':'talk','talked':'talk','talking':'talk',
 'walks':'walk','walked':'walk','walking':'walk',
 'calls':'call','called':'call','calling':'call',
 'looks':'look','looked':'look','looking':'look',
 'sounds':'sound','sounded':'sound','sounding':'sound',
 'seems':'seem','seemed':'seem','seeming':'seem',
 'turns':'turn','turned':'turn','turning':'turn',
 'shows':'show','showed':'show','shown':'show','showing':'show',
 'hears':'hear','heard':'hear','hearing':'hear',
 'listens':'listen','listened':'listen','listening':'listen',
 'learns':'learn','learned':'learn','learnt':'learn','learning':'learn',
 'teaches':'teach','taught':'teach','teaching':'teach',
 'understands':'understand','understood':'understand','understanding':'understand',
 'forgets':'forget','forgot':'forget','forgotten':'forget','forgetting':'forget',
 'remembers':'remember','remembered':'remember','remembering':'remember',
 'chooses':'choose','chose':'choose','chosen':'choose','choosing':'choose',
 'decides':'decide','decided':'decide','deciding':'decide',
 'hopes':'hope','hoped':'hope','hoping':'hope',
 'wishes':'wish','wished':'wish','wishing':'wish',
 'misses':'miss','missed':'miss','missing':'miss',
 'catches':'catch','caught':'catch','catching':'catch',
 'throws':'throw','threw':'throw','thrown':'throw','throwing':'throw',
 'falls':'fall','fell':'fall','fallen':'fall','falling':'fall',
 'breaks':'break','broke':'break','broken':'break','breaking':'break',
 'steals':'steal','stole':'steal','stolen':'steal','stealing':'steal',
 'lends':'lend','lent':'lend','lending':'lend',
 'borrows':'borrow','borrowed':'borrow','borrowing':'borrow',
 'owes':'owe','owed':'owe','owing':'owe',
 'shuts':'shut','shutting':'shut',
 'opens':'open','opened':'open','opening':'open',
 'closes':'close','closed':'close','closing':'close',
 'starts':'start','started':'start','starting':'start',
 'begins':'begin','began':'begin','begun':'begin','beginning':'begin',
 'finishes':'finish','finished':'finish','finishing':'finish',
 'ends':'end','ended':'end','ending':'end',
 'stays':'stay','stayed':'stay','staying':'stay',
 'waits':'wait','waited':'wait','waiting':'wait',
 'takes':'take','changes':'change','changed':'change','changing':'change',
 'increases':'increase','increased':'increase','increasing':'increase',
 'develops':'develop','developed':'develop','developing':'develop',
 'provides':'provide','provided':'provide','providing':'provide',
 'includes':'include','included':'include','including':'include',
 'requires':'require','required':'require','requiring':'require',
 'suggests':'suggest','suggested':'suggest','suggesting':'suggest',
 'supposes':'suppose','supposed':'suppose','supposing':'suppose',
 'believes':'believe','believed':'believe','believing':'believe',
 'expects':'expect','expected':'expect','expecting':'expect',
 'prefers':'prefer','preferred':'prefer','preferring':'prefer',
 'refuses':'refuse','refused':'refuse','refusing':'refuse',
 'offers':'offer','offered':'offer','offering':'offer',
 'manages':'manage','managed':'manage','managing':'manage',
 'avoids':'avoid','avoided':'avoid','avoiding':'avoid',
 'advises':'advise','advised':'advise','advising':'advise',
 'allows':'allow','allowed':'allow','allowing':'allow',
 'prevents':'prevent','prevented':'prevent','preventing':'prevent',
 'encourages':'encourage','encouraged':'encourage','encouraging':'encourage',
 'suffers':'suffer','suffered':'suffer','suffering':'suffer',
 'recovers':'recover','recovered':'recover','recovering':'recover',
 'complains':'complain','complained':'complain','complaining':'complain',
 'explains':'explain','explained':'explain','explaining':'explain',
 'describes':'describe','described':'describe','describing':'describe',
 'compares':'compare','compared':'compare','comparing':'compare',
 'collects':'collect','collected':'collect','collecting':'collect',
 'promises':'promise','promised':'promise','promising':'promise',
 'depends':'depend','depended':'depend','depending':'depend',
 'means':'mean','meant':'mean','meaning':'mean',
 'agrees':'agree','agreed':'agree','agreeing':'agree',
 'disagrees':'disagree','disagreed':'disagree','disagreeing':'disagree',
 'apologizes':'apologize','apologized':'apologize','apologizing':'apologize',
 'forgives':'forgive','forgave':'forgive','forgiven':'forgive','forgiving':'forgive',
 'blames':'blame','blamed':'blame','blaming':'blame',
 'praises':'praise','praised':'praise','praising':'praise',
 'thanks':'thank','thanked':'thank','thanking':'thank',
 'greets':'greet','greeted':'greet','greeting':'greet',
 'invites':'invite','invited':'invite','inviting':'invite',
 'welcomes':'welcome','welcomed':'welcome','welcoming':'welcome',
 'celebrates':'celebrate','celebrated':'celebrate','celebrating':'celebrate',
 'enjoys':'enjoy','enjoyed':'enjoy','enjoying':'enjoy',
 'relaxes':'relax','relaxed':'relax','relaxing':'relax',
 'bothers':'bother','bothered':'bother','bothering':'bother',
 'interrupts':'interrupt','interrupted':'interrupt','interrupting':'interrupt',
 'disturbs':'disturb','disturbed':'disturb','disturbing':'disturb',
 'scares':'scare','scared':'scare','scaring':'scare',
 'surprises':'surprise','surprised':'surprise','surprising':'surprise',
 'amazes':'amaze','amazed':'amaze','amazing':'amaze',
 'annoys':'annoy','annoyed':'annoy','annoying':'annoy',
 'angers':'anger','angered':'anger','angering':'anger',
 'frightens':'frighten','frightened':'frighten','frightening':'frighten',
 'confuses':'confuse','confused':'confuse','confusing':'confuse',
 'embarrasses':'embarrass','embarrassed':'embarrass','embarrassing':'embarrass',
 'disappoints':'disappoint','disappointed':'disappoint','disappointing':'disappoint',
 'satisfies':'satisfy','satisfied':'satisfy','satisfying':'satisfy',
 'delights':'delight','delighted':'delight','delighting':'delight',
 'impresses':'impress','impressed':'impress','impressing':'impress',
 'touches':'touch','touched':'touch','touching':'touch',
 'hurting':'hurt',
 'travels':'travel','traveled':'travel','travelling':'travel','travelled':'travel',
 'trips':'trip','tripped':'trip',
 'packs':'pack','packed':'pack','packing':'pack',
 'arrives':'arrive','arrived':'arrive','arriving':'arrive',
 'reaches':'reach','reached':'reach','reaching':'reach',
 'crosses':'cross','crossed':'cross','crossing':'cross',
 'follows':'follow','followed':'follow','following':'follow',
 'leads':'lead','led':'lead','leading':'lead',
 'directs':'direct','directed':'direct','directing':'direct',
 'escorts':'escort','escorted':'escort','escorting':'escort',
 'receives':'receive','received':'receive','receiving':'receive',
 'accepts':'accept','accepted':'accept','accepting':'accept',
 'rejects':'reject','rejected':'reject','rejecting':'reject',
 'loses':'lose','lost':'lose','losing':'lose',
 'wins':'win','won':'win','winning':'win',
 'beats':'beat','beaten':'beat','beating':'beat',
 'succeeds':'succeed','succeeded':'succeed','succeeding':'succeed',
 'fails':'fail','failed':'fail','failing':'fail',
 'passes':'pass','passed':'pass','passing':'pass',
 'answers':'answer','answered':'answer','answering':'answer',
 'replies':'reply','replied':'reply','replying':'reply',
 'responds':'respond','responded':'respond','responding':'respond',
 'asks':'ask','asked':'ask','asking':'ask',
 'questions':'question','questioned':'question','questioning':'question',
 'doubts':'doubt','doubted':'doubt','doubting':'doubt',
 'checks':'check','checked':'check','checking':'check',
 'confirms':'confirm','confirmed':'confirm','confirming':'confirm',
 'proves':'prove','proved':'prove','proven':'prove','proving':'prove',
 'notices':'notice','noticed':'notice','noticing':'notice',
 'realizes':'realize','realized':'realize','realizing':'realize',
 'recognizes':'recognize','recognized':'recognize','recognizing':'recognize',
 'imagines':'imagine','imagined':'imagine','imagining':'imagine',
 'dreams':'dream','dreamt':'dream','dreaming':'dream',
 'wonders':'wonder','wondered':'wonder','wondering':'wonder',
 'considers':'consider','considered':'consider','considering':'compare' if False else 'consider',
 'regards':'regard','regarded':'regard','regarding':'regard',
 'treats':'treat','treated':'treat','treating':'treat',
 'behaves':'behave','behaved':'behave','behaving':'behave',
 'serves':'serve','served':'serve','serving':'serve',
 'orders':'order','ordered':'order','ordering':'order',
 'purchases':'purchase','purchased':'purchase','purchasing':'purchase',
 'sells':'sell','sold':'sell','selling':'sell',
 'shops':'shop','shopped':'shop','shopping':'shop',
 'cooks':'cook','cooked':'cook','cooking':'cook',
 'bakes':'bake','baked':'bake','baking':'bake',
 'boils':'boil','boiled':'boil','boiling':'boil',
 'fries':'fry','fried':'fry','frying':'fry',
 'cuts':'cut',
 'washes':'wash','washed':'wash','washing':'wash',
 'cleans':'clean','cleaned':'clean','cleaning':'clean',
 'fixes':'fix','fixed':'fix','fixing':'fix',
 'repairs':'repair','repaired':'repair','repairing':'repair',
 'builds':'build','built':'build','building':'build',
 'mends':'mend','mended':'mend','mending':'mend',
 'digs':'dig','dug':'dig','digging':'dig',
 'grows':'grow','grew':'grow','grown':'grow','growing':'grow',
 'picks':'pick','picked':'pick','picking':'pick',
 'drops':'drop','dropped':'drop','dropping':'drop',
 'lifts':'lift','lifted':'lift','lifting':'lift',
 'raises':'raise','raised':'raise','raising':'raise',
 'rises':'rise','rose':'rise','risen':'rise','rising':'rise',
 'lowers':'lower','lowered':'lower','lowering':'lower',
 'pushes':'push','pushed':'push','pushing':'push',
 'pulls':'pull','pulled':'pull','pulling':'pull',
 'holds':'hold','held':'hold','holding':'hold',
 'hangs':'hang','hung':'hang','hanging':'hang',
 'ties':'tie','tied':'tie','tying':'tie',
 'wraps':'wrap','wrapped':'wrap','wrapping':'wrap',
 'folds':'fold','folded':'fold','folding':'fold',
 'tears':'tear','tore':'tear','torn':'tear','tearing':'tear',
 'pours':'pour','poured':'pour','pouring':'pour',
 'spills':'spill','spilled':'spill','spilt':'spill','spilling':'spill',
 'leaks':'leak','leaked':'leak','leaking':'leak',
 'floods':'flood','flooded':'flood','flooding':'flood',
 'burns':'burn','burnt':'burn','burning':'burn',
 'freezes':'freeze','froze':'freeze','frozen':'freeze','freezing':'freeze',
 'melts':'melt','melted':'melt','melting':'melt',
 'shines':'shine','shone':'shine','shining':'shine',
 'glows':'glow','glowed':'glow','glowing':'glow',
 'flashes':'flash','flashed':'flash','flashing':'flash',
 'lights':'light','lit':'light','lighting':'light',
 'blows':'blow','blew':'blow','blown':'blow','blowing':'blow',
 'breathes':'breathe','breathed':'breathe','breathing':'breathe',
 'coughs':'cough','coughed':'cough','coughing':'cough',
 'sneezes':'sneeze','sneezed':'sneeze','sneezing':'sneeze',
 'cries':'cry','cried':'cry','crying':'cry',
 'laughs':'laugh','laughed':'laugh','laughing':'laugh',
 'smiles':'smile','smiled':'smile','smiling':'smile',
 'frowns':'frown','frowned':'frown','frowning':'frown',
 'stares':'stare','stared':'stare','staring':'stare',
 'glances':'glance','glanced':'glance','glancing':'glance',
 'watches':'watch','watched':'watch','watching':'watch',
 'stops':'stop',
 'hearing':'hear','seeing':'see','becoming':'become','becomes':'become','became':'become',
 'remaining':'remain','remains':'remain','remained':'remain',
 'appears':'appear','appeared':'appear','appearing':'appear',
 'disappears':'disappear','disappeared':'disappear','disappearing':'disappear',
 'exists':'exist','existed':'exist','existing':'exist',
 'happens':'happen','happened':'happen','happening':'happen',
 'occurs':'occur','occurred':'occur','occurring':'occur',
 'continues':'continue','continued':'continue','continuing':'continue',
 'remains':'remain','returns':'return','returned':'return','returning':'return',
 'travelling':'travel','cancelled':'cancel','cancels':'cancel','cancelling':'cancel',
 'canceling':'cancel','cancelled':'cancel',
 'owe':'owe',
}
# 清掉上面手滑写错的 'helping'->'hang' 这类不会被用（条件表达式已避免），统一只保留合法映射
IRREG = {k: v for k, v in IRREG.items() if WORD_RE.match(k) and WORD_RE.match(v)}

LEVELS = {'p': p, 'j': j, 'f': f, 's': s}

# 人类/专有称呼忽略（大小写原句判断由 JS 做；这里放常见人名集合供忽略）
AMBIG = {'mark','rose','grace','bill','frank','will','miles','max','art','chuck','buck','dot','rob','pat','tom'}
NAMES = set('tom mike john jack peter paul mary jane ann anna amy lucy lily lily sara sarah emma olivia ava mia sophia charlotte amelia harry henry charles david james robert michael william richard joseph thomas daniel matthew anthony donald mark donald steven stephen andrew joshua kevin brian george edward ronald timothy jason jeffrey christopher matthew anthony cynthia deborah rachel rebecca laura sharon cynthia kathleen amy angela helen samantha katherine christine debra rachel carolyn janet maria heather diane ruth julie virginia julia joyce victoria kelly lauren christina joan evelyn judith megan cheryl andrea hannah martha jacqueline frances gloria ann teresa kathryn sara janice jean alice madison doris grace judy abigail amber denise danielle marilyn brittany beverly natalie sophia rose alexander alex andy ben bill bob charlie dave david frank george harry ian jack jake james jason jeff jim jimmy joe john jon josh justin kevin leo liam luke mark matt max michael mike nick noah oliver oscar owen patrick paul peter philip ralph ray richard rick rob robert ryan sam scott sean seth simon steve steven stuart ted theo thomas tim tom tony travis trevor tyler victor vincent walter wayne will william zach mr mrs ms dr st jr sr'.split()) - AMBIG

payload = {
    'p': sorted(p), 'j': sorted(j), 'h': sorted(h), 'f': sorted(f), 's': sorted(s),
    'irreg': IRREG,
    'names': sorted(NAMES),
}
out = ('/* 学段词表映射（由 .rebuild/gen_stage.py 从公开考纲词表生成，只含单词与级别，不含原词表释义）\n'
       '   p=小学 j=初中 h=高中 f=四级 s=六级；运行时结合不规则变形表判定句与词块所属学段 */\n'
       'window.STAGE_VOCAB = ' + json.dumps(payload, ensure_ascii=False, separators=(',', ':')) + ';\n')
io.open(os.path.join(BASE, '..', 'stage.js'), 'w', encoding='utf-8', newline='\n').write(out)
print('sizes:', {k: len(v) for k, v in [('p', p), ('j', j), ('h', h), ('f', f), ('s', s), ('irreg', IRREG), ('names', NAMES)]})
print('file bytes:', len(out.encode('utf-8')))
