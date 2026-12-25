#!/usr/bin/env python3
"""BubbleTalk 前端功能测试 runner。

做三件事：
1. 起一个只监听 127.0.0.1 的临时静态服务（Python 标准库），把项目的 index.html 和真实静态资源原样提供；
2. 对每个场景起一个全新的无头浏览器配置目录（不污染本机浏览器），访问 /__test__.html?case=...&view=...；
   该路径由本脚本在 index.html 末尾注入 tests/scenarios.js 和错误收集器，测试在真实页面里点按钮、填输入框、走完整流程；
3. 读回 <pre id="testOut"> 的 PASS/FAIL 行，全部通过返回 0，否则返回 1。

用法（在项目根目录）：
    python tests/run_e2e.py                 # 跑全部场景
    python tests/run_e2e.py listening fill  # 只跑指定场景
    python tests/run_e2e.py --list          # 列出场景
浏览器可用环境变量 BROWSER_BIN 指定，否则自动查找 Edge / Chrome / Chromium。
"""
import html
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parent.parent

SPECS = [
    ('smoke', 'mobile'),
    ('smoke', 'desktop'),
    ('listening', 'mobile'),
    ('fill', 'mobile'),
    ('plan', 'mobile'),
    ('favs', 'mobile'),
    ('record', 'mobile'),
    ('example', 'mobile'),
]
SCENARIO_DESC = {
    'smoke': '信息架构与冒烟（5 Tab、学习计划首页、练习两组、场景说明表、我的页精简、收藏子页入口）',
    'listening': '听力完整流程：设范围/防呆 → 答题 → 错题反馈 → 重新出题 → 结算最佳 → 认进度 → 回切续答',
    'fill': '填空完整流程：难度切换 → 空提交防呆 → 错题反馈/失焦 → 回车提交正确 → 重新出题 → 结算 → 改设置',
    'plan': '学习计划：首页一键开始 → 单元点句子详情并切 Tab 记忆恢复 → 单元小测 → 与普通听力进度隔离 → 计划小测/填空切走再回恢复原页 → 跟读+小测过关 → 顺序解锁 → 首页进度',
    'favs': '我的收藏：详情收藏句/例句/单词 → 我的页计数 → 收藏子页标签 → 点回详情 → 取消收藏并归零',
    'record': '录音防呆与评分：权限被拒/不支持提示、更多说明气泡与点别处关闭、开口即录不依赖前后停顿也能正常评分',
    'example': '例句详情页：循环读沿用句子详情同款样式、启动/停止、录音评分、不计入学习计划与句子掌握度',
}


class TestHandler(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == '/__test__.html':
            qs = parse_qs(parsed.query)
            case = qs.get('case', ['smoke'])[0]
            view = qs.get('view', ['mobile'])[0]
            src = (ROOT / 'index.html').read_text(encoding='utf-8')
            collector = (
                '<script>window.__errs=[];'
                'window.addEventListener("error",function(e){window.__errs.push(String(e.message||e));});'
                'window.addEventListener("unhandledrejection",function(e){window.__errs.push(String(e.reason));});'
                '</script>'
            )
            src = src.replace('<head>', '<head>\n' + collector, 1)
            inject = (
                '<script>window.__TEST_CASE__=%s;window.__TEST_VIEW__=%s;</script>'
                '<script src="/tests/scenarios.js"></script></body>'
                % (json.dumps(case), json.dumps(view))
            )
            src = src.replace('</body>', inject, 1)
            data = src.encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Cache-Control', 'no-store')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        super().do_GET()


def find_browser():
    cands = [
        os.environ.get('BROWSER_BIN', ''),
        shutil.which('msedge') or '',
        shutil.which('microsoft-edge') or '',
        shutil.which('google-chrome') or '',
        shutil.which('chromium') or '',
        shutil.which('chromium-browser') or '',
        r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
        r'C:\Program Files\Microsoft\Edge\Application\msedge.exe',
        r'C:\Program Files\Google\Chrome\Application\chrome.exe',
        r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    ]
    for c in cands:
        if c and os.path.exists(c):
            return c
    return None


def run_case(browser, port, case, view):
    width, height = (390, 844) if view == 'mobile' else (1280, 900)
    prof = tempfile.mkdtemp(prefix='bt_e2e_')
    url = 'http://127.0.0.1:%d/__test__.html?case=%s&view=%s' % (port, case, view)
    args = [
        browser, '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
        '--disable-extensions', '--mute-audio', '--hide-scrollbars',
        '--user-data-dir=' + prof,
        '--window-size=%d,%d' % (width, height),
        '--virtual-time-budget=20000',
        '--dump-dom', url,
    ]
    try:
        p = subprocess.run(args, capture_output=True, timeout=90)
        dom = p.stdout.decode('utf-8', 'ignore')
        err = p.stderr.decode('utf-8', 'ignore')
    finally:
        shutil.rmtree(prof, ignore_errors=True)
    m = re.search(r'<pre id="testOut">(.*?)</pre>', dom, re.S)
    if not m:
        tail = '\n'.join([l for l in err.splitlines() if 'CONSOLE' in l or 'ERROR' in l][-4:])
        return None, ['FAIL 没有拿到测试结果（页面脚本未执行完或崩溃）'] + ([tail] if tail else []), err
    body = html.unescape(m.group(1))
    lines = [l for l in body.splitlines() if l and not l.startswith('===TEST===') and not l.startswith('===END===') and not l.startswith('RESULT ')]
    passed = not any(l.startswith('FAIL') for l in lines) and 'RESULT FAIL' not in body
    return passed, lines, err


def main(argv):
    if '--list' in argv:
        for case, view in SPECS:
            print('%-10s %-7s %s' % (case, view, SCENARIO_DESC.get(case, '')))
        return 0
    only = [a for a in argv if not a.startswith('-')]
    specs = [s for s in SPECS if not only or s[0] in only]
    if not specs:
        print('没有匹配的场景：', ', '.join(only))
        return 2
    browser = find_browser()
    if not browser:
        print('找不到 Edge / Chrome / Chromium；可用环境变量 BROWSER_BIN 指定浏览器可执行文件。')
        return 2
    handler = partial(TestHandler, directory=str(ROOT))
    srv = ThreadingHTTPServer(('127.0.0.1', 0), handler)
    port = srv.server_address[1]
    th = threading.Thread(target=srv.serve_forever, daemon=True)
    th.start()
    all_ok = True
    total_pass = total_fail = 0
    try:
        for case, view in specs:
            passed, lines, _ = run_case(browser, port, case, view)
            npass = sum(1 for l in lines if l.startswith('PASS'))
            nfail = sum(1 for l in lines if l.startswith('FAIL'))
            total_pass += npass
            total_fail += nfail
            mark = 'PASS' if (passed and npass > 0) else 'FAIL'
            print('\n[%s] %s (%s)  — %s  [%d 项通过 / %d 项失败]' % (mark, case, view, SCENARIO_DESC.get(case, ''), npass, nfail))
            for l in lines:
                print('   ' + l)
            if mark == 'FAIL':
                all_ok = False
    finally:
        srv.shutdown()
        srv.server_close()
    print('\n===== 合计：%d 项通过，%d 项失败（场景 %d 个）=====' % (total_pass, total_fail, len(specs)))
    if all_ok:
        print('全部通过 ✅  可以提交')
        return 0
    print('存在失败，请修复后再提交 ❌')
    return 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
