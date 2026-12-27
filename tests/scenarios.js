/* BubbleTalk 前端功能测试场景（由 tests/run_e2e.py 注入到真实页面里运行）
   原则：按用户真实路径操作 DOM（点卡片、填答案、提交、翻页），验证结果、防呆与状态隔离；
   麦克风/语音这类浏览器硬件与 TTS 用测试桩或内部钩子代替。 */
(function () {
  'use strict';

  const view = window.__TEST_VIEW__ || 'mobile';
  const caseName = window.__TEST_CASE__ || 'smoke';
  const results = [];
  let failed = 0;

  const $ = id => document.getElementById(id);
  const wait = ms => new Promise(r => setTimeout(r, ms || 40));
  const need = (el, msg) => { if (!el) throw new Error('找不到元素：' + msg); return el; };
  const click = (el, msg) => { need(el, msg); el.click(); };
  const type = (el, val, ev) => {
    need(el, 'input');
    el.value = val;
    el.dispatchEvent(new Event(ev || 'input', { bubbles: true }));
  };
  const activeIds = () => [].slice.call(document.querySelectorAll('.page.active')).map(p => p.id);
  const isActive = id => $(id) && $(id).classList.contains('active');
  const text = id => (($(id) || {}).textContent || '').replace(/\s+/g, ' ').trim();
  const ok = (name, cond, extra) => {
    if (cond) results.push('PASS ' + name);
    else { failed++; results.push('FAIL ' + name + (extra !== undefined ? ' => ' + String(extra).slice(0, 320) : '')); }
  };
  const tab = page => {
    const b = document.querySelector('.tabbar button[data-page="' + page + '"]');
    click(b, '底部 Tab ' + page);
  };
  const rightOption = q => [].slice.call(document.querySelectorAll('#quizBox .opt')).find(o => o.dataset.o === q.zh);

  // 屏蔽真实语音合成，避免 headless 里回调/定时器互相干扰
  try { if (window.speechSynthesis) window.speechSynthesis.speak = function () {}; } catch (e) {}
  window.confirm = function () { return true; };
  window.alert = function (m) { (window.__alerts = window.__alerts || []).push(String(m)); };

  async function answerQuizAllCorrect() {
    let guard = 0;
    while (quizState && quizState.i < quizState.qs.length && guard++ < 40) {
      const q = quizState.qs[quizState.i];
      const opt = rightOption(q);
      if (!opt) throw new Error('找不到正确选项');
      opt.click();
      await wait(25);
      click($('qNext'), '下一题');
      await wait(35);
    }
  }

  const cases = {};

  /* ---------------- 冒烟 + 信息架构 ---------------- */
  cases.smoke = async function () {
    tab('practice'); await wait(70);
    tab('me'); await wait(70);
    tab('library'); await wait(70);
    tab('plan'); await wait(70);

    const tabs = [].slice.call(document.querySelectorAll('.tabbar button'));
    ok('底部 5 个一级 Tab 顺序：学习计划 / 句库 / 练习 / 翻译 / 我的',
      tabs.map(b => b.dataset.page).join(',') === 'plan,library,practice,trans,me',
      tabs.map(b => b.dataset.page + ':' + b.textContent.trim()).join(' | '));
    ok('Tab 文案正确', tabs[0].textContent.includes('学习计划') && tabs[1].textContent.includes('句库') &&
      tabs[2].textContent.includes('练习') && tabs[3].textContent.includes('翻译') && tabs[4].textContent.includes('我的'));

    // 默认首页 = 学习计划
    if (view === 'desktop') {
      ok('桌面双栏：左侧句库常驻 + 右侧学习计划', activeIds().join(',') === 'page-library,page-plan', activeIds().join(','));
    } else {
      ok('手机默认首页是学习计划', activeIds().join(',') === 'page-plan', activeIds().join(','));
    }
    ok('学习计划首页显示推荐 7 天开口热身与一键开始', /7 天开口热身/.test(text('planBox')) && !!$('planQuickStart'), text('planBox').slice(0, 120));
    ok('专项页已并入练习（无 page-hub / hubBox）', !$('page-hub') && !$('hubBox'));

    // 句库：列表直接可见 + 场景说明表入口
    tab('library'); await wait(60);
    ok('句库显示句子列表（无折叠按钮）', !$('libFold') && $('phrases').querySelectorAll('.ph').length > 0);
    ok('场景说明表入口在筛选信息行右侧，文案为「场景说明表」，不挤占分类 chips',
      !!$('catTableQuick') && /场景说明表/.test($('catTableQuick').textContent) && $('catTableQuick').closest('.searchinfo') && !document.querySelector('.catbar').querySelector('#catTableQuick'), '入口位置不对');
    click($('catTableQuick'), '场景说明表按钮'); await wait(40);
    ok('点场景说明表打开弹层且标题为「场景说明表」',
      !$('catModal').classList.contains('hide') && /场景说明表/.test($('catModal').querySelector('.modal-head').textContent),
      $('catModal').querySelector('.modal-head').textContent);
    const rows = $('catTableBody').querySelectorAll('tbody tr');
    const th = $('catTableBody').querySelectorAll('thead th');
    ok('场景说明表 20 行 × 4 列', rows.length === CAT_TABLE.length && th.length === 4, rows.length + '/' + th.length);
    const thAlign = getComputedStyle(th[3]).textAlign, tdAlign = getComputedStyle(rows[0].children[3]).textAlign;
    ok('场景说明表表头与句数列表项都右对齐', thAlign === 'right' && tdAlign === 'right', thAlign + '/' + tdAlign);
    ok('场景说明表首列/末列有固定列宽', getComputedStyle(th[0]).width !== 'auto' && getComputedStyle(th[3]).width !== 'auto',
      getComputedStyle(th[0]).width + '/' + getComputedStyle(th[3]).width);
    click($('catModalClose'), '关闭场景说明表'); await wait(30);
    ok('可关闭场景说明表', $('catModal').classList.contains('hide'));
    click($('catTableQuick'), '再次打开场景说明表'); await wait(30);
    const mbox=$('catModal').querySelector('.modal-box');
    if (view === 'mobile') {
      const mh = mbox.getBoundingClientRect().height;
      ok('手机端场景说明表弹层更紧凑，不铺满全屏（高度 ≤ 屏高 75%）', mh <= window.innerHeight * 0.75 + 1, mh + '/' + window.innerHeight);
    }
    // 手指按在表格内容上向下拖也能关（不只是顶部拖动条）
    const mcell = mbox.querySelector('table.codetable tbody tr:nth-child(3) td:nth-child(2)');
    const fire=(type,y)=>mcell.dispatchEvent(new MouseEvent(type,{bubbles:true,cancelable:true,clientY:y}));
    fire('touchstart',200); fire('touchmove',340); fire('touchend',340); await wait(30);
    ok('场景说明表支持下滑手势关闭（按在表格上也能滑走）', $('catModal').classList.contains('hide'));
    click($('catTableQuick'), '打开场景说明表测 Esc'); await wait(30);
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); await wait(30);
    ok('场景说明表支持 Esc 关闭', $('catModal').classList.contains('hide'));

    // 练习：综合 + 专项两组
    tab('practice'); await wait(70);
    const secs = [].slice.call(document.querySelectorAll('#practiceBox .hub-sec')).map(x => x.textContent.trim());
    ok('练习页分为「综合」「专项」两组', secs.join(',') === '综合,专项', secs.join(','));
    const opens = [].slice.call($('practiceBox').querySelectorAll('[data-open]')).map(b => b.dataset.open);
    ok('综合组含 造句/听力/填空，专项组含 背单词/音标（无学习计划卡）',
      ['drill', 'quiz', 'fill', 'vocab', 'phonics'].every(k => opens.includes(k)) && !opens.includes('plan'),
      opens.join(','));
    ok('语法学习保留规划中占位', /语法学习/.test(text('practiceBox')) && /规划中/.test(text('practiceBox')));

    // 我的页：精简 + 收藏入口
    tab('me'); await wait(70);
    ok('我的页不再内嵌场景说明表和四大收藏长列表', !$('meCatTable') && !$('favList') && !$('exFavList') && !$('wordFavList') && !$('transFavList'));
    ok('我的页保留 4 个收藏计数入口', $('favJump').querySelectorAll('[data-fav]').length === 4);
    ok('我的页保留造句卡壳本', /造句 · 卡壳本/.test(text('page-me')));

    ok('无 JS 运行时报错', (!window.__errs || window.__errs.length === 0), (window.__errs || []).join(' | '));
  };

  /* ---------------- 完整体验流程：听力 ---------------- */
  cases.listening = async function () {
    tab('practice'); await wait(60);
    const card = $('practiceBox').querySelector('[data-open="quiz"]');
    click(card, '练习页听力卡'); await wait(80);
    ok('点练习听力卡进入听力设置页', isActive('page-quiz') && !!$('qStart'));

    // 防呆：自定义题数越界会被夹到合法范围
    type($('qCount'), '2000', 'change'); await wait(40);
    const poolAll = quizPool(quizCfg.scope, quizCfg.level).length;
    ok('自定义题数 2000 超过题库会被夹到上限', quizCfg.count === poolAll, quizCfg.count + '/' + poolAll);
    type($('qCount'), '3', 'change'); await wait(40);
    ok('自定义题数为 3 生效', quizCfg.count === 3 && /3 题/.test(text('quizBox')), quizCfg.count + ' ' + text('quizBox').slice(0, 80));

    click($('qStart'), '开始测验'); await wait(140);
    ok('开始后为 3 道题并在 quiz 页', quizState && quizState.qs.length === 3 && isActive('page-quiz'));
    ok('每题 4 个互不相同的选项', new Set([].slice.call($('quizBox').querySelectorAll('.opt')).map(o => o.dataset.o)).size === 4);
    ok('未作答时「下一题」未显示', !$('qNext').classList.contains('show'));

    // 第 1 题故意答错
    const q0 = quizState.qs[0];
    const wrongOpt = [].slice.call($('quizBox').querySelectorAll('.opt')).find(o => o.dataset.o !== q0.zh);
    click(wrongOpt, '错误选项'); await wait(40);
    const optsAfter = [].slice.call($('quizBox').querySelectorAll('.opt'));
    ok('答完所有选项禁用、正确项高亮、显示正确答案和解析', optsAfter.every(o => o.disabled) && !!$('quizBox').querySelector('.opt.right') &&
      /正确答案/.test(text('qFb')) && $('qReveal').classList.contains('show'), text('qFb'));
    ok('作答后出现「下一题」', $('qNext').classList.contains('show'));
    ok('答完写入掌握度证据', mGet(q0.id).lv >= 1, JSON.stringify(mGet(q0.id)));
    click(optsAfter[0], '重复点选项'); await wait(20);
    ok('重复点击选项不重复计分', quizState.score === 0, quizState.score);

    // 翻到第 2 题，再点顶部「重新出题」：应换一组新题
    click($('qNext'), '下一题'); await wait(80);
    ok('点下一题进入第 2 题', quizState.i === 1 && quizState.score === 0);
    const idsBefore = quizState.qs.map(q => q.id);
    click($('qBack'), '重新出题'); await wait(140);
    const idsAfter = quizState.qs.map(q => q.id);
    ok('顶部「重新出题」立即换一组且留在听力页', isActive('page-quiz') && quizState.i === 0 && quizState.score === 0 && quizState.qs.length === 3 &&
      idsAfter.join(',') !== idsBefore.join(','), idsBefore.join(',') + ' -> ' + idsAfter.join(','));

    // 完整答对 3 题
    await answerQuizAllCorrect(); await wait(60);
    ok('完整答完显示结算页', /🎉/.test(text('quizBox')) && /3 \/ 3/.test(text('quizBox')) && !!$('qRetry') && !!$('qAgain') && !!$('qSetup'), text('quizBox').slice(0, 120));
    ok('听力最佳更新为 100%', best === 100 && store.get('best') === 100, best + '/' + store.get('best'));
    ok('结算页按钮文案：重考 / 换题 / 改范围', /重考这组题/.test(text('qRetry')) && /换题/.test(text('qAgain')) && /改出题范围/.test(text('qSetup')));

    // 重考同组：题目相同、进度归零
    const roundIds = quizState.qs.map(q => q.id).join(',');
    click($('qRetry'), '重考这组题'); await wait(80);
    ok('重考这组题保留原题并重置进度', quizState.qs.map(q => q.id).join(',') === roundIds && quizState.i === 0 && quizState.score === 0);

    // 中途切到其他 Tab 再回听力：普通进度保留在同一会话
    click($('qNext') ? $('quizBox').querySelector('.opt') : null, '选一个选项'); await wait(30);
    const savedScore = quizState.score;
    click($('qNext'), '下一题'); await wait(50);
    tab('practice'); await wait(60); tab('me'); await wait(50);
    tab('practice'); await wait(60);
    click($('practiceBox').querySelector('[data-open="quiz"]'), '再进听力卡'); await wait(90);
    ok('离开再回来恢复普通听力未完成进度', quizState.i === 1 && quizState.score === savedScore && isActive('page-quiz'), quizState.i + '/' + quizState.score);

    ok('无 JS 运行时报错', (!window.__errs || window.__errs.length === 0), (window.__errs || []).join(' | '));
  };

  /* ---------------- 完整体验流程：连读填空 ---------------- */
  cases.fill = async function () {
    tab('practice'); await wait(60);
    click($('practiceBox').querySelector('[data-open="fill"]'), '练习页填空卡'); await wait(80);
    ok('点练习填空卡进入填空设置页', isActive('page-fill') && !!$('fStart'));

    click($('fLevels').querySelector('[data-lv="A"]'), 'A 基础难度'); await wait(60);
    ok('切换难度 A 后设置生效', fillCfg.level === 'A' && fillCfg.level === 'A', fillCfg.level);
    click($('fStart'), '开始连读填空'); await wait(160);
    ok('开始填空进入答题', fillState && fillState.qs.length >= 1 && isActive('page-fill'));

    // 防呆：空输入不判题
    type($('fillIn'), '   ', 'input');
    click($('fillSubmit'), '空提交'); await wait(40);
    ok('空输入点提交不判题并提示', fillState.answered === false && fillState.score === 0 && /先填上/.test(text('qFb')) && !$('qNext').classList.contains('show'), text('qFb'));

    // 答错
    const q1 = fillState.qs[0];
    type($('fillIn'), 'zzzz', 'input');
    click($('fillSubmit'), '提交错误答案'); await wait(60);
    ok('提交后禁用输入、按钮变「已提交」、显示正确答案与完整原句',
      fillState.answered === true && $('fillIn').disabled && $('fillSubmit').disabled && $('fillSubmit').textContent.includes('已提交') &&
      /正确答案/.test(text('qFb')) && $('qReveal').classList.contains('show') && $('qNext').classList.contains('show'), text('qFb'));
    ok('提交后输入框失焦（手机上键盘收起便于看反馈）', document.activeElement !== $('fillIn'));
    ok('填空作答也写入掌握度证据', mGet(q1.id).lv >= 1, JSON.stringify(mGet(q1.id)));

    // 下一题 + 回车提交正确
    click($('qNext'), '下一题'); await wait(90);
    ok('进入第 2 题且输入框可编辑', fillState.i === 1 && !$('fillIn').disabled);
    const q2 = fillState.qs[1];
    if (!q2._block) q2._block = pickLinkBlock(q2);
    type($('fillIn'), q2._block.answer, 'input');
    $('fillIn').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await wait(60);
    ok('输入正确答案按回车提交计分', fillState.score === 1 && /答对了/.test(text('qFb')), fillState.score + ' ' + text('qFb'));

    // 顶部「重新出题」换一批
    const idsBefore = fillState.qs.map(q => q.id).join(',');
    click($('fillBack'), '重新出题'); await wait(140);
    const idsAfter = fillState.qs.map(q => q.id).join(',');
    ok('填空「重新出题」立即换一批新题并在填空页', isActive('page-fill') && fillState.i === 0 && fillState.score === 0 && idsAfter !== idsBefore, idsBefore + ' -> ' + idsAfter);

    // 全部答对走完结算
    let guard = 0;
    while (fillState && fillState.i < fillState.qs.length && guard++ < 20) {
      const q = fillState.qs[fillState.i];
      if (!q._block) q._block = pickLinkBlock(q);
      type($('fillIn'), q._block.answer, 'input');
      click($('fillSubmit'), '提交'); await wait(40);
      click($('qNext'), '下一题'); await wait(60);
    }
    ok('填空全部答完显示结算页', /🎉/.test(text('fillBox')) && !!$('fillRetry') && !!$('fillAgain') && !!$('fillSetup'), text('fillBox').slice(0, 120));
    ok('填空结算按钮：重做 / 换一批 / 改范围', /重做这组/.test(text('fillRetry')) && /换一批/.test(text('fillAgain')) && /改出题范围/.test(text('fillSetup')));
    click($('fillSetup'), '改范围 / 题量'); await wait(60);
    ok('点结算页「改范围」回到填空设置页', isActive('page-fill') && !!$('fStart') && fillState === null);

    ok('无 JS 运行时报错', (!window.__errs || window.__errs.length === 0), (window.__errs || []).join(' | '));
  };

  /* ---------------- 学习计划：首页主线 + 单元过关 + 与普通听力/填空进度隔离 ---------------- */
  cases.plan = async function () {
    // 清掉初始存档里的任何计划/最佳，保持独立
    localStorage.removeItem('lk_best');
    location.hash = '';
    if (location.search) { /* 页面已加载；后续由 API 状态驱动 */ }

    tab('plan'); await wait(70);
    click($('planQuickStart'), '一键开始 7 天热身'); await wait(120);
    const plan = planStore.active;
    ok('一键开始生成 7 单元 × 4 句的学习计划', plan && plan.title === '7 天开口热身' && plan.units.length === 7 && plan.units[0].ids.length === 4,
      plan && JSON.stringify(plan.units.map(u => u.ids.length)));
    ok('开始后进入第 1 单元页', isActive('page-planunit') && /跟读 0\/4/.test(text('planUnitBox')) && /小测 未测/.test(text('planUnitBox')), text('planUnitBox').slice(0, 80));
    const titles7 = plan.units.map(u => u.title);
    ok('7 天计划单元按场景轮转（不再 7 天全是同一个场景）', new Set(titles7).size >= 5, titles7.join(','));
    const newIds7 = plan.units.reduce((a, u) => a.concat(u.ids), []).filter(id => id >= 1021);
    ok('新建计划选入新收录的生活常用句（同难度下新句优先）', newIds7.length >= 4, 'new=' + newIds7.length);

    // 计划单元里点开某句 → 句库看别的句子 → 回学习计划应恢复刚才那句的详情
    const pid0 = plan.units[0].ids[0];
    click($('planUnitBox').querySelector('.pl-ph[data-pid]'), '计划单元里的第 1 句'); await wait(80);
    ok('从计划单元点句子进入该句详情', isActive('page-detail') && cur && cur.id === pid0, cur && cur.id);
    tab('library'); await wait(60);
    const libOther = [].slice.call($('phrases').querySelectorAll('.ph')).map(el => +el.dataset.id).find(id => id !== pid0);
    click($('phrases').querySelector('.ph[data-id="' + libOther + '"]'), '句库里另一句'); await wait(70);
    ok('句库打开的是另一句（计划记忆不应被覆盖）', isActive('page-detail') && cur && cur.id === libOther, cur && cur.id);
    tab('plan'); await wait(80);
    ok('点开计划句子后去了别的页面，再点学习计划仍回到该句详情',
      isActive('page-detail') && cur && cur.id === pid0 && $('dEn').textContent.trim() === PHRASE_BY_ID[pid0].en,
      activeIds().join(',') + ' | ' + (cur && cur.id));
    click($('page-detail').querySelector('[data-back]'), '详情返回单元'); await wait(80);
    ok('计划句子的详情页点返回回到计划单元页而不是别的页面',
      isActive('page-planunit') && $('planUnitTtl').textContent.includes('第 1 / 7 单元'), activeIds().join(','));

    // 开始计划单元小测（听力）
    click($('planQuizBtn'), '开始单元小测'); await wait(160);
    ok('计划单元小测复用听力页但带计划标记', isActive('page-quiz') && quizState && quizState.plan && quizState.plan.unitIdx === 0 && quizState.qs.length === 4);
    ok('计划小测顶部按钮是「返回单元」而非重新出题', /返回单元/.test($('qBack').textContent), $('qBack').textContent);
    await answerQuizAllCorrect(); await wait(80);
    ok('计划小测全对记录到单元 quizBest，且不污染普通听力最佳', planStore.active.units[0].quizBest === 100 && best === null && store.get('best', null) === null,
      'quizBest=' + planStore.active.units[0].quizBest + ' best=' + best);
    ok('计划小测结算提示还差 4 句跟读', /还差 4 句跟读/.test(text('quizBox')), text('quizBox').slice(0, 120));

    // 普通听力：单独进度
    tab('practice'); await wait(60);
    click($('practiceBox').querySelector('[data-open="quiz"]'), '普通听力'); await wait(80);
    ok('普通听力不受计划小测影响，回到自己的设置页', isActive('page-quiz') && !!$('qStart'), text('quizBox').slice(0, 60));
    type($('qCount'), '3', 'change'); await wait(40);
    click($('qStart'), '开始普通听力'); await wait(120);
    const n1 = quizState.qs[0]; rightOption(n1).click(); await wait(30);
    click($('qNext'), '下一题'); await wait(50);
    const normalRef = quizState;
    ok('普通听力进行到第 2 题（1 分）', normalRef.i === 1 && normalRef.score === 1 && !normalRef.plan);

    // 回到计划：仍停在刚才完成的计划小测结算页；点「返回单元」再开新一轮
    tab('plan'); await wait(80);
    ok('点开计划小测后去了别的页面，再点学习计划仍回到计划小测页',
      isActive('page-quiz') && !!$('qPlanBack') && quizState && quizState.plan && quizState.qs.length === 4 && /100%/.test(text('quizBox')),
      activeIds().join(',') + ' | ' + text('quizBox').slice(0, 80));
    click($('qPlanBack'), '计划小测结算页返回单元'); await wait(80);
    ok('计划小测「返回单元」真正回到单元页（中途切过 Tab 也不乱跳）',
      isActive('page-planunit') && $('planUnitTtl').textContent.includes('第 1 / 7 单元'), activeIds().join(','));
    click($('planQuizBtn'), '重考小测'); await wait(160);
    ok('计划小测重新开始是新题组，且普通听力状态原样保留', isActive('page-quiz') && quizState && quizState.plan && quizState !== normalRef &&
      normalQuizState && normalQuizState.i === 1 && normalQuizState.score === 1 && best === null,
      'plan=' + !!(quizState && quizState.plan) + ' normal=' + (normalQuizState && normalQuizState.i + '/' + normalQuizState.score));
    const pPlan = quizState.qs[0]; rightOption(pPlan).click(); await wait(30);
    ok('计划小测答题不影响普通听力进度', normalRef.i === 1 && normalRef.score === 1 && quizState.score === 1);

    // 回到练习→听力：普通听力恢复到 i=1
    tab('practice'); await wait(60);
    click($('practiceBox').querySelector('[data-open="quiz"]'), '普通听力'); await wait(90);
    ok('切回普通听力恢复之前未完成的进度', isActive('page-quiz') && quizState === normalQuizState && quizState.i === 1 && quizState.score === 1,
      quizState && (quizState.i + '/' + quizState.score));

    // 完成计划第 1 单元：跟读 4 句（用录音评分钩子模拟）+ 已有小测 100%
    tab('plan'); await wait(80);
    ok('计划小测答到一半切走，再回学习计划仍停在原题原进度',
      isActive('page-quiz') && quizState && quizState.plan && quizState.i === 0 && quizState.score === 1 && /第 1 \/ 4 题/.test(text('quizBox')),
      activeIds().join(',') + ' | ' + (quizState && (quizState.i + '/' + quizState.score)) + ' | ' + text('quizBox').slice(0, 60));
    click($('qBack'), '计划小测答题中返回单元'); await wait(80);
    ok('计划小测进行中点「返回单元」回到单元页', isActive('page-planunit') && $('planUnitTtl').textContent.includes('第 1 / 7 单元'), activeIds().join(','));
    const ids = planStore.active.units[0].ids.slice();
    ids.forEach(id => planOnRead(id, 62));
    renderPlanUnit(); await wait(40);
    ok('4 句跟读 + 小测已过 => 第 1 单元自动过关', planStore.active.units[0].passed === true &&
      /✓ 已过关/.test(text('planUnitBox')) && !!$('planNext'), text('planUnitBox').slice(0, 100));
    click($('planNext'), '下一单元'); await wait(90);
    ok('点下一单元进入第 2 单元', isActive('page-planunit') && $('planUnitTtl').textContent.includes('第 2 / 7 单元'), $('planUnitTtl') && $('planUnitTtl').textContent);

    // 计划首页：显示第 2 单元进度，未解锁单元禁用
    tab('plan'); await wait(80);
    ok('计划首页显示进度与继续按钮', /已过 1 \/ 7 单元/.test(text('planBox')) && /继续 · 第 2 单元/.test(text('planBox')), text('planBox').slice(0, 140));
    const chip2 = $('planBox').querySelector('.pl-chip[data-unit="2"]');
    const chip1 = $('planBox').querySelector('.pl-chip[data-unit="1"]');
    ok('顺序解锁防呆：第 3 单元置灰不可点，第 2 单元可点', chip2 && chip2.disabled === true && chip1 && chip1.disabled === false,
      chip2 && ('chip2.disabled=' + chip2.disabled + ' chip1.disabled=' + (chip1 && chip1.disabled)));
    /* 在计划首页时切走再回来，仍回首页；进入单元后再切走回来则恢复单元页 */
    tab('library'); await wait(50); tab('plan'); await wait(60);
    ok('计划首页切走再回仍显示计划首页', isActive('page-plan') && /已过 1 \/ 7 单元/.test(text('planBox')));
    click($('planBox').querySelector('.pl-chip[data-unit="1"]'), '进第 2 单元'); await wait(70);
    tab('me'); await wait(50); tab('plan'); await wait(70);
    ok('从单元页切走再回恢复该单元页', isActive('page-planunit') && $('planUnitTtl').textContent.includes('第 2 / 7 单元'), activeIds().join(','));

    // 计划单元里的连读填空：切走再回也恢复填空页
    const fillUnit = plan.units.findIndex(u => u.ids.some(id => PHRASE_BY_ID[id] && PHRASE_BY_ID[id].fillable));
    startPlanFill(fillUnit); await wait(120);
    ok('计划单元可进入连读填空页', isActive('page-fill') && fillState && fillState.plan, activeIds().join(','));
    tab('me'); await wait(50); tab('plan'); await wait(80);
    ok('计划填空切走再回仍停在计划填空页',
      isActive('page-fill') && fillState && fillState.plan && fillState.plan.unitIdx === fillUnit, activeIds().join(','));
    click($('fillBack'), '计划填空返回单元'); await wait(80);
    ok('计划填空点返回回到单元页', isActive('page-planunit'), activeIds().join(','));

    tab('plan'); await wait(60);
    ok('在计划内点学习计划 Tab 回计划首页', isActive('page-plan') && !!$('planGo'));

    // 每份计划各自保存进度：切到别的计划再切回来，两边进度都不丢
    const warmId = planStore.active.id;
    click($('planBox').querySelector('[data-tpl="daily21"]'), '切换到 21 天日常高频'); await wait(120);
    ok('切换另一份计划不会覆盖原计划，两份计划并存', planStore.plans.length === 2 && planStore.active.title === '21 天日常高频' &&
      planStore.active.id !== warmId && planStore.plans.find(p => p.id === warmId).units[0].passed === true,
      'plans=' + planStore.plans.length + ' active=' + (planStore.active && planStore.active.title));
    const dailyId = planStore.active.id;
    const warmPlan = planStore.plans.find(p => p.id === warmId);
    const warmIds = new Set(warmPlan.units.reduce((a, u) => a.concat(u.ids), []));
    const dailyIds = planStore.active.units.reduce((a, u) => a.concat(u.ids), []);
    const sharedWD = dailyIds.filter(id => warmIds.has(id)).length;
    ok('新建 21 天计划避开 7 天已选句子，两份计划不重合', sharedWD === 0, 'shared=' + sharedWD);
    const dailyTitles = planStore.active.units.map(u => u.title);
    ok('21 天计划单元覆盖多个场景而非扎堆同一类', new Set(dailyTitles).size >= 10, 'distinct=' + new Set(dailyTitles).size);
    const dailyFirst = planStore.active.units[0].ids[0];
    planOnRead(dailyFirst, 70); await wait(20);
    tab('plan'); await wait(80);
    const ptext = text('planBox');
    ok('计划页列表分别显示每份计划的进度', /21 天日常高频/.test(ptext) && /7 天开口热身/.test(ptext) &&
      /已过 1\/7 单元/.test(ptext) && /已过 0\/21 单元/.test(ptext), ptext.slice(0, 260));
    const pbarOf = id => {
      const c = $('planBox').querySelector(`[data-tpl="${id}"]`);
      return c ? c.querySelector('.hub-pbar') : null;
    };
    const warmBar = pbarOf('warm7'), dailyBar = pbarOf('daily21');
    ok('计划列表每份已有计划各显示自己的进度条（7 天 1/7、21 天 0/21，未开始的没有）',
      !!warmBar && warmBar.dataset.pct === '14' && warmBar.querySelector('i').style.width === '14%' &&
      !!dailyBar && dailyBar.dataset.pct === '0' && !pbarOf('cet30'),
      (warmBar && warmBar.dataset.pct) + '/' + (dailyBar && dailyBar.dataset.pct) + '/' + (!!pbarOf('cet30')));
    click($('planBox').querySelector('[data-tpl="warm7"]'), '切回 7 天开口热身'); await wait(120);
    ok('切回原计划恢复原有进度（第 2 单元），不是新开', planStore.active.id === warmId && planStore.active.units[0].passed === true &&
      isActive('page-planunit') && /第 2 \/ 7 单元/.test($('planUnitTtl').textContent),
      $('planUnitTtl').textContent + ' | ' + (planStore.active && planStore.active.id));
    ok('另一份计划的跟读进度同样保留', (() => {
      const p = planStore.plans.find(x => x.id === dailyId);
      return !!p && !!p.units[0].read[dailyFirst] && p.units.filter(x => x.passed).length === 0;
    })());
    const savedPlan = JSON.parse(localStorage.getItem('lk_plan') || '{}');
    ok('本地存档按计划列表保存并记住当前计划', Array.isArray(savedPlan.plans) && savedPlan.plans.length === 2 &&
      savedPlan.activeId === warmId && !('active' in savedPlan), 'keys=' + Object.keys(savedPlan).join(','));

    // 连读特训：可填空的精讲句全部优先排进前几单元
    tab('plan'); await wait(70);
    const introPoolIds = PHRASES.filter(p => p.id <= 30 && p.fillable).map(p => p.id);
    click($('planBox').querySelector('[data-tpl="link14"]'), '新建 14 天连读特训'); await wait(140);
    const linkIds = planStore.active && planStore.active.title === '14 天连读特训' ?
      planStore.active.units.reduce((a, u) => a.concat(u.ids), []) : [];
    const linkIntro = linkIds.filter(id => introPoolIds.indexOf(id) >= 0).length;
    ok('连读特训把可填空的精讲句全部优先排进去', introPoolIds.length > 0 && linkIntro === introPoolIds.length,
      linkIntro + '/' + introPoolIds.length);

    // 重建本计划：按当前句库重新排单元，进度清零，不影响其他计划
    tab('plan'); await wait(70);
    ok('计划卡上有「重建本计划」入口', !!$('planRebuild') && /重建本计划/.test($('planRebuild').textContent), text('planBox').slice(0, 120));
    const linkRef = planStore.active, linkId = linkRef.id;
    const otherSnap = () => planStore.plans.filter(p => p.id !== linkId).map(p =>
      p.id + ':' + p.units.filter(u => u.passed).length + ':' + JSON.stringify(p.units[0].ids)).join('|');
    const otherBefore = otherSnap();
    linkRef.units[0].passed = true; linkRef.units[0].quizBest = 100; linkRef.units[0].read[linkRef.units[0].ids[0]] = true;
    const beforeIds = linkRef.units.reduce((a, u) => a.concat(u.ids), []);
    click($('planRebuild'), '重建本计划'); await wait(150);
    const rb = planStore.active;
    ok('重建后单元数不变、进度清零', rb && rb.id === linkId && rb.units.length === 14 &&
      rb.units.every(u => !u.passed && u.quizBest === null && Object.keys(u.read || {}).length === 0),
      rb && JSON.stringify(rb.units.map(u => [u.passed, u.quizBest, Object.keys(u.read || {}).length])).slice(0, 120));
    const rbIds = rb.units.reduce((a, u) => a.concat(u.ids), []);
    ok('重建按当前句库选句，新收录句进入单元', rbIds.length === 70 && rbIds.some(id => id >= 1021),
      'new=' + rbIds.filter(id => id >= 1021).length);
    ok('重建真的换了句子（不是同一批原样重排）', rbIds.join(',') !== beforeIds.join(','),
      'same=' + rbIds.filter(id => beforeIds.indexOf(id) >= 0).length + '/' + rbIds.length);
    ok('重建本计划不影响其他计划', otherSnap() === otherBefore, otherBefore.slice(0, 100));

    ok('无 JS 运行时报错', (!window.__errs || window.__errs.length === 0), (window.__errs || []).join(' | '));
  };

  /* ---------------- 我的收藏：计数入口 + 收藏子页与移除 ---------------- */
  cases.favs = async function () {
    tab('library'); await wait(70);
    click($('phrases').querySelector('.ph'), '第一句'); await wait(80);
    ok('点击列表句子进入详情', isActive('page-detail') && !!cur);
    const fid = cur.id;
    click($('btnFav'), '收藏整句'); await wait(50);
    ok('详情页收藏整句生效并写入本机', favs.includes(fid) && $('btnFav').textContent.includes('已收藏') &&
      JSON.parse(localStorage.getItem('lk_favs') || '[]').includes(fid), $('btnFav').textContent);

    // 收藏例句
    const exBtn = $('exlist').querySelector('.exfav-mini');
    click(exBtn, '收藏例句按钮'); await wait(50);
    ok('详情页收藏例句生效', exFavs.length === 1 && JSON.parse(localStorage.getItem('lk_exFavs') || '[]').length === 1, JSON.stringify(exFavs));

    // 收藏单词（右键等效长按）
    const wf = $('dEn').querySelector('.wf');
    if (wf) {
      wf.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 20, clientY: 20 }));
      await wait(40);
    }
    ok('单词收藏可添加（右键/长按）', wordFavs.length >= 1 && !!localStorage.getItem('lk_wordFavs'), JSON.stringify(wordFavs).slice(0, 80));

    // 我的页计数 → 收藏子页
    tab('me'); await wait(70);
    ok('我的页四项收藏计数正确', $('jFav').textContent === String(favs.length) && $('jExFav').textContent === String(exFavs.length) &&
      $('jWordFav').textContent === String(wordFavs.length) && $('jTransFav').textContent === '0',
      [$('jFav').textContent, $('jExFav').textContent, $('jWordFav').textContent, $('jTransFav').textContent].join('/'));
    click($('favJump').querySelector('[data-fav="sent"]'), '收藏句子入口'); await wait(80);
    ok('点收藏句子进入独立收藏子页（句子标签）', isActive('page-favs') && $('favBox').querySelector('.favtabs') &&
      $('favBox').querySelector('[data-ft="sent"]').classList.contains('active') && $('favBox').querySelectorAll('.melist .ph').length === 1, activeIds().join(','));

    // 点收藏的句子回到详情
    click($('favBox').querySelector('.melist .ph'), '收藏的句子'); await wait(70);
    ok('收藏子页点句子回到句子详情', isActive('page-detail') && cur && cur.id === fid);

    // 例句标签 + 移除
    tab('me'); await wait(60);
    click($('favJump').querySelector('[data-fav="ex"]'), '收藏例句入口'); await wait(70);
    ok('收藏例句标签列出例句，并允许取消收藏', $('favBox').querySelector('[data-ft="ex"]').classList.contains('active') &&
      $('favBox').querySelectorAll('.melist .ph').length === 1 && !!$('favBox').querySelector('[data-unfav]'));
    click($('favBox').querySelector('[data-unfav]'), '取消收藏例句'); await wait(60);
    ok('取消收藏例句后为空并更新标签计数', exFavs.length === 0 && /还没收藏例句/.test(text('favBox')) &&
      $('favBox').querySelector('[data-ft="ex"]').textContent.includes('0'));

    // 单词标签 + 移除
    click($('favBox').querySelector('[data-ft="word"]'), '单词标签'); await wait(50);
    ok('收藏单词标签列出单词', $('favBox').querySelectorAll('.melist .ph').length >= 1 && !!$('favBox').querySelector('[data-unword]'));
    click($('favBox').querySelector('[data-unword]'), '取消收藏单词'); await wait(50);
    ok('取消收藏单词后为空', wordFavs.length === 0 && /还没收藏单词/.test(text('favBox')));

    // 句子标签 + 移除
    click($('favBox').querySelector('[data-ft="sent"]'), '句子标签'); await wait(50);
    click($('favBox').querySelector('[data-unfavs]'), '取消收藏句子'); await wait(60);
    ok('取消收藏句子后为空并更新本机存储', favs.length === 0 && JSON.parse(localStorage.getItem('lk_favs') || '[]').length === 0 && /还没收藏句子/.test(text('favBox')));
    ok('收藏翻译空态正常', /还没收藏翻译/.test((() => { const b = $('favBox').querySelector('[data-ft="trans"]'); b.click(); return text('favBox'); })()));

    // 返回键存在
    ok('收藏子页有返回顶部栏', !!$('page-favs').querySelector('.topbar .back[data-back]'));
    tab('me'); await wait(60);
    ok('移除后我的页计数归零', $('jFav').textContent === '0' && $('jExFav').textContent === '0' && $('jWordFav').textContent === '0');

    ok('无 JS 运行时报错', (!window.__errs || window.__errs.length === 0), (window.__errs || []).join(' | '));
  };

  /* ---------------- 录音防呆与错误提示 ---------------- */
  cases.record = async function () {
    tab('library'); await wait(60);
    click($('phrases').querySelector('.ph'), '第一句'); await wait(70);
    const msg = recEnvMsg();
    const secure = window.isSecureContext !== false;
    if (secure) {
      ok('https/localhost 下认为录音环境可用', msg === '', msg);
      let rejected = false;
      try {
        if (navigator.mediaDevices) {
          navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error('Permission denied'));
          rejected = true;
        }
      } catch (e) {}
      click($('btnRec'), '开始录音'); await wait(150);
      if (rejected) ok('麦克风被拒绝时给出明确提示，不静默失败', $('fallback').classList.contains('show') && /无法使用麦克风/.test(text('fallback')), text('fallback'));
      else ok('无媒体接口时给出不支持录音提示', $('fallback').classList.contains('show') && /不支持录音/.test(text('fallback')), text('fallback'));
    } else {
      ok('HTTP 局域网地址会明确提示浏览器限制麦克风', /HTTP|https/.test(msg), msg);
    }

    // 录音说明：页面只留一句操作提示，长说明收进「更多说明」气泡，点别处关闭
    ok('录音区只留短提示，长说明不再平铺在页面上',
      !!$('recHelpBtn') && !!$('localHint') && !/不联网也能用/.test(text('localHint')) && !document.querySelector('#page-detail .shadow .note'),
      text('localHint'));
    click($('recHelpBtn'), '更多说明'); await wait(30);
    ok('点「更多说明」弹出气泡说明', !$('recPop').classList.contains('hide') && /分数怎么来的/.test(text('recPop')) && $('recHelpBtn').getAttribute('aria-expanded') === 'true',
      text('recPop').slice(0, 40));
    click($('page-detail').querySelector('.sec-title'), '点别处'); await wait(30);
    ok('点别处关闭「更多说明」气泡', $('recPop').classList.contains('hide') && $('recHelpBtn').getAttribute('aria-expanded') === 'false');

    // 本地评分：开头直接念、念完立刻停（没有前后静音）也能正常出分，与前后留白版接近
    const t = Math.max(1, recTarget().syl);
    const tightFrames = () => {
      const expect = t * 0.19 + 0.35;
      const burst = Math.max(4, Math.round(expect * 100 / (2 * t)));
      const out = [];
      for (let s = 0; s < t; s++) {
        const amp = 0.18 * (s === 0 || s === t - 1 ? 0.9 : 0.6 + 0.3 * ((s * 7) % 5) / 4);
        for (let k = 0; k < burst; k++) out.push(amp * (0.58 + 0.42 * Math.sin(Math.PI * (k + 0.5) / burst)));
        out.push(amp * 0.4, amp * 0.4);   // 句内低谷较高，模拟连读少停顿
      }
      return out;
    };
    const durOf = s => parseFloat((s.match(/总 ([\d.]+)s/) || [])[1] || '0');
    env = tightFrames(); envHF = env.map(() => 0.2); envZ = env.map(() => 0.01);
    gradeRecording(); await wait(40);
    const tightScore = parseInt(text('scoreNum'), 10), tightDur = durOf(text('saidText'));
    ok('开头直接念、念完立刻停（无前后静音）也能正常评分', tightScore >= 85, tightScore + ' · ' + text('saidText'));
    const pad = new Array(20).fill(0.003);
    env = pad.concat(tightFrames(), pad); envHF = env.map(() => 0.2); envZ = env.map(() => 0.01);
    gradeRecording(); await wait(40);
    const padScore = parseInt(text('scoreNum'), 10), padDur = durOf(text('saidText'));
    ok('前后留白与否分数接近', Math.abs(tightScore - padScore) <= 8, tightScore + ' vs ' + padScore);
    ok('前后静音不计入「总时长」', tightDur > 0 && Math.abs(padDur - tightDur) <= 0.3, tightDur + ' vs ' + padDur);

    ok('无 JS 运行时报错', (!window.__errs || window.__errs.length === 0), (window.__errs || []).join(' | '));
  };

  /* ---------------- 例句页：循环读 + 录音跟读评分（不计入学习计划） ---------------- */
  cases.example = async function () {
    tab('library'); await wait(60);
    click($('phrases').querySelector('.ph'), '第一句'); await wait(70);
    click($('exlist').querySelector('.ex'), '第一条例句'); await wait(70);
    ok('点句子下方的例句进入例句详情页', isActive('page-example') && !!curEx);
    ok('例句页带循环读控件与速度/次数/缓冲设置',
      !!$('btnLoop') && !!$('loopStat') && !!$('loopRate') && !!$('loopTimes') && !!$('loopGap'));
    ok('例句循环读沿用句子详情同款样式（同款播放按钮 + 状态行 + 设置行）',
      $('btnLoop').classList.contains('play') && $('btnLoop').classList.contains('loop') && !!$('btnLoop').closest('.playbar') &&
      $('loopStat').classList.contains('detail-loopstat') && !!$('loopRate').closest('.detail-looprow') &&
      $('exSlow').closest('.playbar') === $('btnLoop').closest('.playbar') && !document.querySelector('.loopbox'),
      $('btnLoop').className + ' / ' + $('loopStat').className);
    click($('btnLoop'), '例句循环读'); await wait(40);
    ok('例句循环读可启动', /停止循环/.test($('btnLoop').textContent) && /第 1\/5 遍/.test(text('loopStat')),
      $('btnLoop').textContent + ' / ' + text('loopStat'));
    click($('btnLoop'), '停止例句循环读'); await wait(30);
    ok('例句循环读可停止', /循环读/.test($('btnLoop').textContent) && !/停止/.test($('btnLoop').textContent), $('btnLoop').textContent);

    ok('例句页带录音跟读评分控件', !!$('exRecBtn') && !!$('exPlayback') && !!$('exResult') && !!$('exFallback'));
    ok('例句页录音提示保持简短并带「更多说明」入口',
      !!$('exRecHelpBtn') && /不计入学习计划/.test(text('exLocalHint')) &&
      !$('exLocalHint').closest('.shadow').querySelector('.note') && /点一下开始录音/.test(text('exLocalHint')),
      text('exLocalHint'));
    click($('exRecHelpBtn'), '例句更多说明'); await wait(30);
    ok('例句「更多说明」气泡说明不计入计划', !$('recPop').classList.contains('hide') && /例句跟读/.test(text('recPop')) && /不计入学习计划/.test(text('recPop')),
      text('recPop').slice(-40));
    click($('exBigEn'), '点别处'); await wait(30);
    ok('点别处关闭例句说明气泡', $('recPop').classList.contains('hide'));
    if (navigator.mediaDevices) {
      navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error('Permission denied'));
    }
    click($('exRecBtn'), '例句录音'); await wait(150);
    ok('例句页权限被拒时在例句卡内给出明确提示', $('exFallback').classList.contains('show') && /无法使用麦克风|不支持录音/.test(text('exFallback')),
      text('exFallback'));

    /* 用本地评分的帧数据模拟一次完整跟读（绕过麦克风硬件） */
    const fakeFrames = () => {
      const t = Math.max(1, recTarget().syl);
      const expect = t * 0.19 + 0.35;
      const burst = Math.max(4, Math.round(expect * 100 / (2 * t)));
      const period = burst + 2;
      const total = period * t + 10;
      return Array.from({ length: total }, (_, i) => {
        const k = i % period;
        return (i < period * t && k < burst) ? 0.18 * Math.sin(Math.PI * k / burst) : 0.003;
      });
    };
    const m0 = Object.keys(mastery).length;
    env = fakeFrames(); envHF = env.map(() => 0.2); envZ = env.map(() => 0.01);
    gradeRecording(); await wait(40);
    ok('例句跟读能出本地四维评分', $('exResult').classList.contains('show') && /%/.test(text('exScoreNum')) &&
      /完整度/.test(text('exScoreDetail')), text('exScoreNum') + ' ' + text('exScoreDetail').slice(0, 90));
    ok('例句跟读不写句子掌握度', Object.keys(mastery).length === m0, JSON.stringify(mastery));

    /* 有进行中计划时，例句录音不写 planOnRead，详情页录音仍然写 */
    startPlanFromCfg(PLAN_TPL[0].cfg, PLAN_TPL[0].title);
    const pid = planStore.active.units[0].ids[0];
    showPage('library'); selectPhrase(pid); navigate('example'); await wait(70);
    const before = JSON.stringify(planStore.active.units[0].read || {});
    env = fakeFrames(); envHF = env.map(() => 0.2); envZ = env.map(() => 0.01);
    gradeRecording(); await wait(40);
    ok('计划进行中，例句跟读不写单元跟读记录', JSON.stringify(planStore.active.units[0].read || {}) === before,
      JSON.stringify(planStore.active.units[0].read));
    navigate('detail'); await wait(60);
    env = fakeFrames(); envHF = env.map(() => 0.2); envZ = env.map(() => 0.01);
    gradeRecording(); await wait(40);
    ok('详情页跟读仍按评分写入计划单元', !!planStore.active.units[0].read[pid],
      JSON.stringify(planStore.active.units[0].read));
    ok('无 JS 运行时报错', (!window.__errs || window.__errs.length === 0), (window.__errs || []).join(' | '));
  };

  window.addEventListener('load', function () {
    setTimeout(async function () {
      try {
        if (!cases[caseName]) throw new Error('未知测试场景：' + caseName);
        await cases[caseName]();
      } catch (e) {
        failed++;
        results.push('FAIL 场景异常 => ' + (e && e.stack || e));
      }
      const pre = document.createElement('pre');
      pre.id = 'testOut';
      pre.textContent = '===TEST===\n' + results.join('\n') + '\nRESULT ' + (failed ? 'FAIL ' + failed : 'PASS') + '\n===END===';
      document.body.appendChild(pre);
    }, 260);
  });
})();
