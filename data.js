/* ============================================================
 * 泡泡听说 BubbleTalk · 高频口语句库
 * ------------------------------------------------------------
 * 每条数据结构：
 *  id     唯一编号
 *  en     完整英文短句
 *  zh     中文意思
 *  cats   分类编号数组（可多个，编号见文件末尾 window.CATEGORIES 编码表；第 1 个为主分类）
 *  ipa    整句音标（美音）
 *  sound  中文近似谐音（只是辅助，不能当标准）
 *  words  逐词拆解：
 *          t    词面
 *          p    该词音标
 *          tag  strong 重读 / weak 弱读 / elision 省音 / link 连读发生
 *          join 与「前一个词」之间发生的语音现象（可选）
 *          note 该现象的听感说明（可选）
 *  links  整句连读要点一句话总结
 *  examples 例句 2~3 条
 *  tip    使用/理解提示
 * ============================================================ */

window.PHRASES = [
  /* ---------- 寒暄开场 ---------- */
  {
    id: 1, cats: ['01', '06'],
    en: "How's it going?", zh: '最近怎么样？/ 还好吗？',
    ipa: '/haʊz ɪt ˈɡoʊɪŋ/', sound: '豪-贼特-狗影',
    words: [
      { t: "How's", p: '/haʊz/', tag: 'strong', note: "How is 的缩写，/aʊz/ 结尾是 /z/" },
      { t: 'it', p: '/ɪt/', tag: 'weak', join: 'link', note: "How's 的 /z/ 直接连到 it 的 /ɪ/：豪-贼特" },
      { t: 'going', p: '/ˈɡoʊɪŋ/', tag: 'strong', join: 'link', note: 'it 的 /t/ 失去爆破，不停顿直接滑向 going；口语常读 goin’ /ˈɡoʊɪn/' }
    ],
    links: "整体一口气：How-zit-goin’，中间不要断。/z/+/ɪ/ 连读，/t/ 失爆。",
    examples: [
      { en: "Hey Mark, how's it going?", zh: '嘿 Mark，最近咋样？' },
      { en: "How's it going with the new job?", zh: '新工作还顺利吗？' }
    ],
    tip: '这是最常见的打招呼，不是真的问「怎么去」，等于「你好吗」。回答 Good / Not bad / Same old 即可。'
  },
  {
    id: 2, cats: ['01', '06'],
    en: "What's up?", zh: '咋了？/ 最近如何？/ 有啥事？',
    ipa: '/wʌts ʌp/', sound: '瓦茨阿普',
    words: [
      { t: "What's", p: '/wʌts/', tag: 'strong', note: 'What is 缩写，结尾 /ts/' },
      { t: 'up', p: '/ʌp/', tag: 'weak', join: 'link', note: '/ts/ 的 /s/ 连到 up 的 /ʌ/：瓦-茨阿普，听起来像「瓦擦普」' }
    ],
    links: "What's-up 连成一个词，重音在 What，up 弱读。",
    examples: [
      { en: "Hey, what's up?", zh: '嘿，最近咋样？' },
      { en: "What's up with him today?", zh: '他今天怎么了？' }
    ],
    tip: '既是打招呼，也可以是「出什么事了」。朋友之间随口一句，非常高频。'
  },
  {
    id: 3, cats: ['01'],
    en: 'Long time no see.', zh: '好久不见。',
    ipa: '/lɔːŋ taɪm noʊ siː/', sound: '龙-太姆-诺-西',
    words: [
      { t: 'Long', p: '/lɔːŋ/', tag: 'strong' },
      { t: 'time', p: '/taɪm/', tag: 'strong', join: 'link', note: 'long 的 /ŋ/ 与 time 的 /t/ 之间几乎不留空隙' },
      { t: 'no', p: '/noʊ/', tag: 'weak' },
      { t: 'see', p: '/siː/', tag: 'strong', join: 'link', note: 'no 的 /oʊ/ 滑向 see 的 /s/，读成 no-see' }
    ],
    links: '四个词连成一条线：Long-time-no-see，重音在 Long 和 see。',
    examples: [
      { en: 'Long time no see! How have you been?', zh: '好久不见！你最近还好吗？' }
    ],
    tip: '固定说法，语法上有点特别但老外天天用，见到很久没见的人就能说。'
  },
  {
    id: 4, cats: ['01'],
    en: 'Nice to meet you.', zh: '很高兴认识你。',
    ipa: '/naɪs tə miːt juː/', sound: '奈-斯特-米特-优',
    words: [
      { t: 'Nice', p: '/naɪs/', tag: 'strong' },
      { t: 'to', p: '/tə/', tag: 'weak', join: 'link', note: 'to 弱读成 /tə/，Nice 的 /s/ 连过去：奈-斯特' },
      { t: 'meet', p: '/miːt/', tag: 'strong' },
      { t: 'you', p: '/juː/', tag: 'weak', join: 'assim', note: '/t/+/j/ 同化成 /tʃ/，听感像「米-丘」meetcha' }
    ],
    links: 'Nice-t’-meet-cha：to 弱读，meet you 同化成 /miːtʃə/。',
    examples: [
      { en: 'Nice to meet you too.', zh: '我也很高兴认识你。' },
      { en: "It's nice to finally meet you.", zh: '终于见到你了，很高兴。' }
    ],
    tip: '初次见面标准句。注意 meet you 在快速口语里几乎都读成「米丘」。'
  },
  {
    id: 5, cats: ['01'],
    en: "I've heard a lot about you.", zh: '我听说过你很多事。/ 久仰大名。',
    ipa: '/aɪv hɜːrd ə lɑːt əbaʊt juː/', sound: '艾夫-赫德-阿-拉特-阿包特-优',
    words: [
      { t: "I've", p: '/aɪv/', tag: 'strong', note: 'I have 缩写' },
      { t: 'heard', p: '/hɜːrd/', tag: 'strong' },
      { t: 'a', p: '/ə/', tag: 'weak', join: 'link', note: 'heard 的 /d/ 连到 a：赫德-阿' },
      { t: 'lot', p: '/lɑːt/', tag: 'strong' },
      { t: 'about', p: '/əˈbaʊt/', tag: 'weak', join: 'link', note: 'lot 的 /t/ 失爆，直接连 about；about 重音在 bau' },
      { t: 'you', p: '/juː/', tag: 'weak', join: 'assim', note: '/t/+/j/ → /tʃ/，about you 读成「阿包-丘」' }
    ],
    links: 'a lot about you → 阿-拉-达-包丘，about 的 t 你几乎听不见。',
    examples: [
      { en: "I've heard a lot about you from Tom.", zh: '我从 Tom 那儿听说过你很多事。' }
    ],
    tip: '见面夸对方的礼貌说法，语气友好。'
  },

  /* ---------- 请求询问 ---------- */
  {
    id: 6, cats: ['03', '06'],
    en: 'May I have a look?', zh: '我可以看一下吗？',
    ipa: '/meɪ aɪ hæv ə lʊk/', sound: '美-艾-哈夫-阿-卢克',
    words: [
      { t: 'May', p: '/meɪ/', tag: 'strong', note: '结尾是双元音 /eɪ/' },
      { t: 'I', p: '/aɪ/', tag: 'weak', join: 'link', note: '/eɪ/+/aɪ/ 中间自然滑入 /j/，听感像「美-呀」' },
      { t: 'have', p: '/hæv/', tag: 'strong' },
      { t: 'a', p: '/ə/', tag: 'weak', join: 'link', note: 'have 的 /v/ 连到 a：哈-夫阿' },
      { t: 'look', p: '/lʊk/', tag: 'strong' }
    ],
    links: 'May-y-I have-a-look，一气呵成；May I 之间有个轻微的「呀」音。',
    examples: [
      { en: 'May I have a look at your phone?', zh: '我可以看一下你的手机吗？' },
      { en: 'May I have a look at the menu?', zh: '我可以看下菜单吗？' }
    ],
    tip: '礼貌请求的标准开头。May I 比 Can I 更正式一点。你举的例子就是这个结构。'
  },
  {
    id: 7, cats: ['03', '06'],
    en: 'Can I get a coffee?', zh: '能给我来杯咖啡吗？',
    ipa: '/kən aɪ ɡet ə ˈkɔːfi/', sound: '肯-奈-盖-达-考费',
    words: [
      { t: 'Can', p: '/kən/', tag: 'weak', note: '句首 Can 常弱读成 /kən/，听起来像「肯」' },
      { t: 'I', p: '/aɪ/', tag: 'weak', join: 'link', note: 'Can 的 /n/ 连到 I：肯-奈' },
      { t: 'get', p: '/ɡet/', tag: 'strong' },
      { t: 'a', p: '/ə/', tag: 'weak', join: 'link', note: 'get 的 /t/ 失爆连 a：盖-达' },
      { t: 'coffee', p: '/ˈkɔːfi/', tag: 'strong' }
    ],
    links: 'C’n-I get-a-coffee，Can 弱读、get a 连读，重音落在 cof-fee。',
    examples: [
      { en: 'Can I get a coffee, please?', zh: '能给我来杯咖啡吗？' },
      { en: 'Can I get a table for two?', zh: '能给我一个两人桌吗？' }
    ],
    tip: '点单万能句。把 coffee 换成任何东西都能用：Can I get a water / a burger / a receipt?'
  },
  {
    id: 8, cats: ['03', '06'],
    en: 'Could you do me a favor?', zh: '能帮我个忙吗？',
    ipa: '/kʊd juː duː miː ə ˈfeɪvər/', sound: '库-揪-度-米-阿-费沃',
    words: [
      { t: 'Could', p: '/kʊd/', tag: 'strong' },
      { t: 'you', p: '/juː/', tag: 'weak', join: 'assim', note: '/d/+/j/ 同化成 /dʒ/，Could you 读成「库揪」' },
      { t: 'do', p: '/duː/', tag: 'strong' },
      { t: 'me', p: '/miː/', tag: 'weak', join: 'link', note: 'do 的 /u/ 滑向 me：度-米' },
      { t: 'a', p: '/ə/', tag: 'weak', join: 'link', note: 'me 的 /i/ 连 a：米-阿' },
      { t: 'favor', p: '/ˈfeɪvər/', tag: 'strong' }
    ],
    links: 'Could-ja do-me-a-favor，Could you 同化、do me a 一路连过去。',
    examples: [
      { en: 'Could you do me a favor and close the door?', zh: '能帮我把门关上吗？' },
      { en: 'Could you do me a favor?', zh: '能帮我个忙吗？' }
    ],
    tip: '非常地道的求助开头。记住 Could you → 「库揪」，do me a → 「度米阿」。'
  },
  {
    id: 9, cats: ['03', '06'],
    en: 'Do you mind if I sit here?', zh: '我坐这儿你介意吗？',
    ipa: '/djuː maɪnd ɪf aɪ sɪt hɪr/', sound: '揪-迈恩-迪夫-艾-西特-希尔',
    words: [
      { t: 'Do', p: '/djuː/', tag: 'weak', note: 'Do you 连读，/d/+/j/ → /dʒ/，听起来像「揪」' },
      { t: 'you', p: '/juː/', tag: 'weak', join: 'assim', note: 'Do you 合并成 /dʒə/' },
      { t: 'mind', p: '/maɪnd/', tag: 'strong' },
      { t: 'if', p: '/ɪf/', tag: 'weak', join: 'link', note: 'mind 的 /d/ 连到 if：迈恩-迪夫' },
      { t: 'I', p: '/aɪ/', tag: 'weak', join: 'link', note: 'if 的 /f/ 连 I：迪夫-艾' },
      { t: 'sit', p: '/sɪt/', tag: 'strong' },
      { t: 'here', p: '/hɪr/', tag: 'strong', join: 'stop', note: 'sit 的 /t/ 失去爆破，直接到 here' }
    ],
    links: 'D’ya mind-if-I sit-here，Do you → 揪，if I → 一夫艾。',
    examples: [
      { en: 'Do you mind if I open the window?', zh: '我开窗你介意吗？' },
      { en: 'Do you mind if I join you?', zh: '我能加入你吗？' }
    ],
    tip: '回答「不介意」要说 No, not at all / Go ahead，别用 Yes（那是介意）。'
  },
  {
    id: 10, cats: ['03', '06'],
    en: 'Can you give me a hand?', zh: '能搭把手吗？',
    ipa: '/kən juː ɡɪv miː ə hænd/', sound: '肯-优-给夫-米-阿-汉德',
    words: [
      { t: 'Can', p: '/kən/', tag: 'weak' },
      { t: 'you', p: '/juː/', tag: 'weak', join: 'link', note: 'Can 的 /n/ 连 you：肯-优' },
      { t: 'give', p: '/ɡɪv/', tag: 'strong' },
      { t: 'me', p: '/miː/', tag: 'weak', join: 'elision', note: 'give me 口语缩成 gimme /ˈɡɪmi/，/v/ 消失' },
      { t: 'a', p: '/ə/', tag: 'weak', join: 'link' },
      { t: 'hand', p: '/hænd/', tag: 'strong' }
    ],
    links: 'C’n ya gimme a hand，give me → gimme 是高频省音。',
    examples: [
      { en: 'Can you give me a hand with this box?', zh: '能帮我搬下这个箱子吗？' },
      { en: 'Sure, I can give you a hand.', zh: '当然，我能帮你。' }
    ],
    tip: 'give me a hand = 帮忙，不是字面「给我一只手」。gimme 一定要记住。'
  },

  /* ---------- 日常回应 ---------- */
  {
    id: 11, cats: ['02'],
    en: "I don't know.", zh: '我不知道。',
    ipa: '/aɪ doʊnt noʊ/', sound: '艾-冬特-诺',
    words: [
      { t: 'I', p: '/aɪ/', tag: 'strong' },
      { t: "don't", p: '/doʊnt/', tag: 'strong', note: 'do not 缩写' },
      { t: 'know', p: '/noʊ/', tag: 'strong', join: 'stop', note: "don't 的 /t/ 在 /n/ 前失去爆破，几乎不读，听感像「冬-诺」done-o" }
    ],
    links: "I don'(t) know，中间的 /t/ 省掉，口语常读成「艾冬诺」。",
    examples: [
      { en: "I don't know, maybe tomorrow.", zh: '我不知道，也许明天吧。' },
      { en: "I really don't know what to do.", zh: '我真不知道该怎么办。' }
    ],
    tip: '注意 don’t 的 t 不发音，很多人听成 "don know"，这就是失爆。'
  },
  {
    id: 12, cats: ['02'],
    en: "That's fine.", zh: '没关系。/ 好的。',
    ipa: '/ðæts faɪn/', sound: '扎茨-饭',
    words: [
      { t: "That's", p: '/ðæts/', tag: 'strong', note: 'that is 缩写；/ð/ 咬舌，别读成 z' },
      { t: 'fine', p: '/faɪn/', tag: 'strong', join: 'link', note: 'That’s 的 /s/ 连 fine：扎-茨饭' }
    ],
    links: "That's-fine，/s/ 连到 /f/，两个词贴紧。",
    examples: [
      { en: "Sorry I'm late. — That's fine.", zh: '抱歉我迟到了。——没事。' },
      { en: "Is tomorrow okay? — That's fine with me.", zh: '明天行吗？——我可以。' }
    ],
    tip: '既能表示「没关系」，也能表示「可以」，看语境。'
  },
  {
    id: 13, cats: ['02'],
    en: 'Sounds good.', zh: '听起来不错。/ 行啊。',
    ipa: '/saʊndz ɡʊd/', sound: '桑兹-古德',
    words: [
      { t: 'Sounds', p: '/saʊndz/', tag: 'strong', note: '结尾 /ndz/ 要读全' },
      { t: 'good', p: '/ɡʊd/', tag: 'strong', join: 'link', note: '/z/ 直接连到 /ɡ/：桑兹-古德' }
    ],
    links: 'Sounds-good，中间不停顿，重音在 Sounds。',
    examples: [
      { en: 'Let’s meet at 3. — Sounds good.', zh: '三点见。——行。' },
      { en: 'That sounds good to me.', zh: '我觉得挺好。' }
    ],
    tip: '表示同意的高频口语，比 OK 更自然。'
  },
  {
    id: 14, cats: ['02'],
    en: 'No big deal.', zh: '没什么大不了的。',
    ipa: '/noʊ bɪɡ diːl/', sound: '诺-必格-迪尔',
    words: [
      { t: 'No', p: '/noʊ/', tag: 'strong' },
      { t: 'big', p: '/bɪɡ/', tag: 'strong', join: 'stop', note: 'No 的 /oʊ/ 滑到 big；big 的 /ɡ/ 尾音收住' },
      { t: 'deal', p: '/diːl/', tag: 'strong', join: 'link', note: 'big 的 /ɡ/ 不爆破，直接连 deal：必-格迪尔' }
    ],
    links: 'No-big-deal，big 的 g 几乎听不见，连成「诺必迪尔」。',
    examples: [
      { en: "Sorry about that. — No big deal.", zh: '不好意思。——没事儿。' },
      { en: "It's no big deal, really.", zh: '真没什么大不了的。' }
    ],
    tip: '安慰别人或表示不在意，语气轻松。'
  },
  {
    id: 15, cats: ['02'],
    en: 'I was just saying.', zh: '我就是随口说说。',
    ipa: '/aɪ wəz dʒʌst ˈseɪɪŋ/', sound: '艾-沃兹-加斯特-赛影',
    words: [
      { t: 'I', p: '/aɪ/', tag: 'strong' },
      { t: 'was', p: '/wəz/', tag: 'weak', note: 'was 弱读成 /wəz/' },
      { t: 'just', p: '/dʒʌst/', tag: 'weak', join: 'link', note: 'was 的 /z/ 连 just：沃兹-加斯特' },
      { t: 'saying', p: '/ˈseɪɪŋ/', tag: 'strong', join: 'stop', note: 'just 的 /t/ 失爆，直接到 saying' }
    ],
    links: 'I was-just-saying，was / just 都弱读，重音在 sayin’。',
    examples: [
      { en: "Don't get me wrong, I was just saying.", zh: '别误会，我就是随口一说。' }
    ],
    tip: '用来缓和语气，表示自己没有恶意。'
  },

  /* ---------- 表达想法 ---------- */
  {
    id: 16, cats: ['02'],
    en: 'I mean...', zh: '我是说……/ 我的意思是……',
    ipa: '/aɪ miːn/', sound: '艾-敏',
    words: [
      { t: 'I', p: '/aɪ/', tag: 'strong' },
      { t: 'mean', p: '/miːn/', tag: 'strong', join: 'link', note: 'I 的 /aɪ/ 滑到 mean：艾-敏，口语常连得很紧' }
    ],
    links: 'I-mean，几乎连成一个词「艾敏」，说话时的填充语。',
    examples: [
      { en: 'I mean, it’s not that big a deal.', zh: '我是说，没那么严重。' },
      { en: 'I mean you could try again.', zh: '我的意思是你可以再试一次。' }
    ],
    tip: '美国人说话超高频的口头填充，用来解释或修正自己前面说的话。'
  },
  {
    id: 17, cats: ['02'],
    en: 'You know what?', zh: '你知道吗？/ 我跟你说……',
    ipa: '/juː noʊ wʌt/', sound: '优-诺-瓦特',
    words: [
      { t: 'You', p: '/juː/', tag: 'weak' },
      { t: 'know', p: '/noʊ/', tag: 'strong', join: 'link', note: 'You 的 /u/ 滑到 know：优-诺' },
      { t: 'what', p: '/wʌt/', tag: 'strong', join: 'link', note: 'know 的 /oʊ/ 连 what：诺-瓦特' }
    ],
    links: 'You-know-what，句尾 what 的 /t/ 常轻读或失爆。',
    examples: [
      { en: 'You know what? Let’s just do it.', zh: '我跟你说，咱们直接干吧。' }
    ],
    tip: '开启一个话题或突然想到什么时的口头语，不是在真的问你知道什么。'
  },
  {
    id: 18, cats: ['02'],
    en: 'The thing is...', zh: '问题是……/ 事情是这样的……',
    ipa: '/ðə θɪŋ ɪz/', sound: '泽-星-一兹',
    words: [
      { t: 'The', p: '/ðə/', tag: 'weak', note: '弱读 /ðə/，咬舌' },
      { t: 'thing', p: '/θɪŋ/', tag: 'strong', join: 'link', note: 'the 连到 thing：泽-星' },
      { t: 'is', p: '/ɪz/', tag: 'weak', join: 'link', note: 'thing 的 /ŋ/ 连 is：星-一兹' }
    ],
    links: 'The-thing-is，重音在 thing，前后两个虚词都弱读。',
    examples: [
      { en: 'The thing is, we don’t have enough time.', zh: '问题是，我们时间不够。' }
    ],
    tip: '引出真正想说的重点或难处，非常地道。'
  },
  {
    id: 19, cats: ['02'],
    en: 'As far as I know...', zh: '据我所知……',
    ipa: '/əz fɑːr əz aɪ noʊ/', sound: '厄兹-发尔-厄兹-艾-诺',
    words: [
      { t: 'As', p: '/əz/', tag: 'weak' },
      { t: 'far', p: '/fɑːr/', tag: 'strong', join: 'link', note: 'As 的 /z/ 连 far：厄兹-发' },
      { t: 'as', p: '/əz/', tag: 'weak', join: 'link' },
      { t: 'I', p: '/aɪ/', tag: 'weak', join: 'link', note: 'as 的 /z/ 连 I：厄兹-艾' },
      { t: 'know', p: '/noʊ/', tag: 'strong', join: 'link', note: 'I 滑到 know：艾-诺' }
    ],
    links: 'As-far-as-I-know，一路连读，重音只在 far 和 know。',
    examples: [
      { en: 'As far as I know, the meeting is at 3.', zh: '据我所知，会议在三点。' }
    ],
    tip: '表达「我了解到的信息是……」，给自己留余地。'
  },
  {
    id: 20, cats: ['02'],
    en: "What I'm saying is...", zh: '我想说的是……',
    ipa: '/wʌt aɪm ˈseɪɪŋ ɪz/', sound: '瓦特-艾姆-赛影-一兹',
    words: [
      { t: 'What', p: '/wʌt/', tag: 'strong' },
      { t: "I'm", p: '/aɪm/', tag: 'weak', join: 'stop', note: 'What 的 /t/ 失爆，连 I’m' },
      { t: 'saying', p: '/ˈseɪɪŋ/', tag: 'strong', join: 'link', note: 'I’m 的 /m/ 连 saying：艾姆-赛影' },
      { t: 'is', p: '/ɪz/', tag: 'weak', join: 'link', note: 'saying 的 /ŋ/ 连 is' }
    ],
    links: 'What-I’m-saying-is，What 尾音收住，saying is 连读。',
    examples: [
      { en: "What I'm saying is, we should be careful.", zh: '我想说的是，我们得小心点。' }
    ],
    tip: '强调、澄清自己观点时的固定开头。'
  },

  /* ---------- 口语缩减（连读核心） ---------- */
  {
    id: 21, cats: ['20', '15'],
    en: "I'm going to...", zh: '我打算……（口语 = I’m gonna）',
    ipa: '/aɪm ˈɡoʊɪŋ tə/', sound: '艾姆-狗影-特',
    words: [
      { t: "I'm", p: '/aɪm/', tag: 'strong' },
      { t: 'going', p: '/ˈɡoʊɪŋ/', tag: 'strong', join: 'link', note: 'I’m 的 /m/ 连 going' },
      { t: 'to', p: '/tə/', tag: 'weak', join: 'elision', note: 'going to 在口语里缩成 gonna /ˈɡʌnə/，going 的 /ŋ/ 都变了' }
    ],
    links: "I'm going to → I'm gonna，「狗影特」在真实口语里是「哥纳」。",
    examples: [
      { en: "I'm going to grab a coffee.", zh: '我去买杯咖啡。' },
      { en: "I'm gonna be late.", zh: '我要迟到了。' }
    ],
    tip: '这是听不懂老外的头号原因：going to 几乎永远说成 gonna。'
  },
  {
    id: 22, cats: ['20'],
    en: 'I want to...', zh: '我想……（口语 = I wanna）',
    ipa: '/aɪ wɑːnt tə/', sound: '艾-旺特-特',
    words: [
      { t: 'I', p: '/aɪ/', tag: 'strong' },
      { t: 'want', p: '/wɑːnt/', tag: 'strong' },
      { t: 'to', p: '/tə/', tag: 'weak', join: 'elision', note: 'want to → wanna /ˈwʌnə/，/t/ 消失并同化' }
    ],
    links: 'want to → wanna，「旺特图」实际是「瓦纳」。',
    examples: [
      { en: 'I want to go home.', zh: '我想回家。' },
      { en: 'I wanna ask you something.', zh: '我想问你点事。' }
    ],
    tip: '和 gonna 一样必记。注意 want to 后面还有个 to，别漏掉语义。'
  },
  {
    id: 23, cats: ['20'],
    en: "I've got to...", zh: '我必须……（口语 = I’ve gotta）',
    ipa: '/aɪv ɡɑːt tə/', sound: '艾夫-嘎特-特',
    words: [
      { t: "I've", p: '/aɪv/', tag: 'strong' },
      { t: 'got', p: '/ɡɑːt/', tag: 'strong' },
      { t: 'to', p: '/tə/', tag: 'weak', join: 'elision', note: 'got to → gotta /ˈɡʌtə/；也常说 have got to → have gotta' }
    ],
    links: 'got to → gotta，「嘎特图」=「嘎达」，表示「必须」。',
    examples: [
      { en: "I've got to go now.", zh: '我现在得走了。' },
      { en: "I gotta get this done today.", zh: '我今天必须把这个做完。' }
    ],
    tip: 'gotta = have got to = must，语气比 must 更口语。'
  },
  {
    id: 24, cats: ['20', '03'],
    en: 'Let me...', zh: '让我来……（口语 = lemme）',
    ipa: '/let miː/', sound: '莱特-米',
    words: [
      { t: 'Let', p: '/let/', tag: 'strong' },
      { t: 'me', p: '/miː/', tag: 'weak', join: 'elision', note: 'let me → lemme /ˈlemi/，/t/ 与 /m/ 同化，读成「莱米」' }
    ],
    links: 'let me → lemme，「莱特米」实际是「莱米」。',
    examples: [
      { en: 'Let me help you.', zh: '让我帮你。' },
      { en: 'Lemme see...', zh: '让我看看……' }
    ],
    tip: '高频到几乎都读 lemme。听见 lemme 别懵，就是 let me。'
  },
  {
    id: 25, cats: ['20'],
    en: 'Give me...', zh: '给我……（口语 = gimme）',
    ipa: '/ɡɪv miː/', sound: '给夫-米',
    words: [
      { t: 'Give', p: '/ɡɪv/', tag: 'strong' },
      { t: 'me', p: '/miː/', tag: 'weak', join: 'elision', note: 'give me → gimme /ˈɡɪmi/，/v/ 被 /m/ 吞掉，读「给米」' }
    ],
    links: 'give me → gimme，「给夫米」→「给米」。',
    examples: [
      { en: 'Give me a second.', zh: '给我一秒钟/稍等。' },
      { en: 'Gimme that.', zh: '把那个给我。' }
    ],
    tip: 'gimme a second / gimme a break 都是超常用搭配。'
  },
  {
    id: 26, cats: ['20'],
    en: 'Kind of...', zh: '有点儿……（口语 = kinda）',
    ipa: '/kaɪnd əv/', sound: '凯恩德-厄夫',
    words: [
      { t: 'Kind', p: '/kaɪnd/', tag: 'strong' },
      { t: 'of', p: '/əv/', tag: 'weak', join: 'elision', note: 'kind of → kinda /ˈkaɪndə/，of 弱化成 /ə/；也常读成 kinda' }
    ],
    links: 'kind of → kinda，「凯恩德厄夫」→「凯恩达」，表示「有点」。',
    examples: [
      { en: "I'm kind of tired.", zh: '我有点累。' },
      { en: "It's kinda hard to explain.", zh: '这有点难解释。' }
    ],
    tip: '和 sort of（sorta）同义，都是「有点」，让语气更委婉。'
  },

  /* ---------- 出行购物 ---------- */
  {
    id: 27, cats: ['08', '06'],
    en: 'How much is this?', zh: '这个多少钱？',
    ipa: '/haʊ mʌtʃ ɪz ðɪs/', sound: '豪-马奇-一兹-贼斯',
    words: [
      { t: 'How', p: '/haʊ/', tag: 'strong' },
      { t: 'much', p: '/mʌtʃ/', tag: 'strong', join: 'link', note: 'How 的 /aʊ/ 滑到 much：豪-马奇' },
      { t: 'is', p: '/ɪz/', tag: 'weak', join: 'link', note: 'much 的 /tʃ/ 连 is：马奇-一兹' },
      { t: 'this', p: '/ðɪs/', tag: 'strong', join: 'link', note: 'is 的 /z/ 连 this：一兹-贼斯；/ð/ 咬舌' }
    ],
    links: 'How-much-is-this，is 弱读，一路连到 this。',
    examples: [
      { en: 'How much is this shirt?', zh: '这件衬衫多少钱？' },
      { en: 'Excuse me, how much is this?', zh: '打扰一下，这个多少钱？' }
    ],
    tip: '购物必备。也可以简单说 How much?'
  },
  {
    id: 28, cats: ['08', '06'],
    en: "Where's the restroom?", zh: '洗手间在哪儿？',
    ipa: '/werz ðə ˈrestruːm/', sound: '外尔兹-泽-瑞斯特鲁姆',
    words: [
      { t: "Where's", p: '/werz/', tag: 'strong', note: 'Where is 缩写' },
      { t: 'the', p: '/ðə/', tag: 'weak', join: 'link', note: 'Where’s 的 /z/ 连 the：外尔兹-泽' },
      { t: 'restroom', p: '/ˈrestruːm/', tag: 'strong', join: 'link', note: 'the 连 restroom，重音在 REST' }
    ],
    links: "Where's-the-restroom，the 弱读，restroom 重音在前。",
    examples: [
      { en: "Excuse me, where's the restroom?", zh: '打扰一下，洗手间在哪儿？' }
    ],
    tip: '美语用 restroom，英式常说 toilet / loo。'
  },
  {
    id: 29, cats: ['08'],
    en: "I'm just looking.", zh: '我随便看看。',
    ipa: '/aɪm dʒʌst ˈlʊkɪŋ/', sound: '艾姆-加斯特-卢king',
    words: [
      { t: "I'm", p: '/aɪm/', tag: 'strong' },
      { t: 'just', p: '/dʒʌst/', tag: 'weak', join: 'link', note: 'I’m 的 /m/ 连 just' },
      { t: 'looking', p: '/ˈlʊkɪŋ/', tag: 'strong', join: 'stop', note: 'just 的 /t/ 失爆，直接连 looking' }
    ],
    links: "I'm-just-looking，just 弱读、尾音收住，重音在 lookin’。",
    examples: [
      { en: "Can I help you? — I'm just looking, thanks.", zh: '需要帮忙吗？——我随便看看，谢谢。' }
    ],
    tip: '店员来搭话时，这句能礼貌地把他打发走。'
  },
  {
    id: 30, cats: ['02'],
    en: "It's up to you.", zh: '由你决定。/ 看你。',
    ipa: '/ɪts ʌp tə juː/', sound: '一茨-阿普-特-优',
    words: [
      { t: "It's", p: '/ɪts/', tag: 'strong' },
      { t: 'up', p: '/ʌp/', tag: 'weak', join: 'link', note: 'It’s 的 /s/ 连 up：一茨-阿普' },
      { t: 'to', p: '/tə/', tag: 'weak', join: 'link', note: 'up 的 /p/ 连 to：阿普-特；to 弱读' },
      { t: 'you', p: '/juː/', tag: 'weak', join: 'assim', note: '/t/+/j/ → /tʃ/，to you 读成「丘」tcha' }
    ],
    links: "It's-up-t’ya，up to you 连成一串，to you → t’ya。",
    examples: [
      { en: "Pizza or pasta? — It's up to you.", zh: '披萨还是意面？——你定。' }
    ],
    tip: '把决定权交给对方，超常用。'
  }
];

/* 分类编码表：编号 -> 名称 / 说明。句子的 cats 数组存的就是这里的编号，可多个。 */
window.CATEGORIES = [
  { code: '01', name: '寒暄开场', desc: '打招呼、告别、道谢、祝福、请客、寒暄搭话' },
  { code: '02', name: '应答表态', desc: '同意/反对、确认/否认、回应对方、给出看法' },
  { code: '03', name: '请求帮助', desc: '请求、提供帮助、指令、提醒、邀约' },
  { code: '04', name: '建议劝告', desc: '建议、劝告、鼓励、给主意（should / better / Let\'s / Don\'t…）' },
  { code: '05', name: '情绪感受', desc: '喜怒哀乐、喜好、惊讶、遗憾、抱怨、感谢' },
  { code: '06', name: '日常询问', desc: '提问、打听信息或看法（带问号的句子）' },
  { code: '07', name: '工作学习', desc: '上班、求职、开会、校园、考试、学习' },
  { code: '08', name: '出行购物', desc: '交通、问路、旅行、购物、价格、付款' },
  { code: '09', name: '饮食健康', desc: '吃喝、点餐、生病、就医、运动、作息、减肥' },
  { code: '10', name: '居家生活', desc: '家务、住房、邻居、宠物、家庭日常、打电话' },
  { code: '11', name: '时间天气', desc: '时间、日期、日程、天气、季节' },
  { code: '12', name: '人物描述', desc: '描写人的性格、外貌、能力、身份、关系' },
  { code: '13', name: '做事过程', desc: '做某事、发生某个动作或事件' },
  { code: '14', name: '状态描述', desc: '事物/情况是什么样、存在与否、性质判断' },
  { code: '15', name: '计划打算', desc: '将来打算、决定、意图、安排' },
  { code: '16', name: '假设条件', desc: '如果/只要/不管/即使/万一等条件与让步' },
  { code: '17', name: '比较对照', desc: '比较、对比、差异、最…、倍数' },
  { code: '18', name: '因果逻辑', desc: '因为/所以/导致/以便/难怪等因果与目的' },
  { code: '19', name: '谚语格言', desc: '谚语、格言、固定说法、比喻' },
  { code: '20', name: '口语缩减', desc: 'gonna / wanna / gotta / lemme / gimme / kinda 等缩读（精讲层）' }
];
