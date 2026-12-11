#!/usr/bin/env python3
"""網站上線前檢查。正本說明在 Notion「20261211_秘書處_Claude_網站上線前自動檢查程式」，對不上以 Notion 為準。
用法：python3 tools/check.py        檢查全站
      python3 tools/check.py --push  另外檢查這次要推的頁面 sitemap 日期是不是今天
有「錯誤」就回傳 1（推送會被擋下）；「提醒」不擋。"""
import os, re, sys, subprocess, datetime, html
from urllib.parse import urlparse, unquote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://edjumptw.github.io/me/'
REAL_NAME = '陳建' + '蒲'  # 拆開寫，避免本檔自己被抓到
# 只放「台灣繁體不會用到」的簡體字
SIMPLIFIED = set('这们说时发过还么个对让进动开关认应实题门问间长东车见览简体经书写读学习产业电话网页语该样从与专运营数据库设计软钮务类项将账户员给联线组织统级视频图论坛讯标响复杂条带变')
errors, warns = [], []

def files(ext):
    for d, ds, fs in os.walk(ROOT):
        ds[:] = [x for x in ds if not x.startswith('.')]
        for f in fs:
            if f.endswith(ext):
                yield os.path.join(d, f)

def rel(p): return os.path.relpath(p, ROOT)
def is_redirect(s): return 'http-equiv="refresh"' in s and 'noindex' in s

pages = {}
for p in files('.html'):
    pages[rel(p)] = open(p, encoding='utf-8').read()

# 1. 真名
for p in list(files('.html')) + list(files('.xml')) + list(files('.md')):
    if REAL_NAME in open(p, encoding='utf-8', errors='ignore').read():
        errors.append(f'{rel(p)}：出現真名')

ids = {k: set(re.findall(r'\sid="([^"]+)"', v)) for k, v in pages.items()}
for name, s in pages.items():
    if is_redirect(s):
        continue
    body = re.sub(r'<script.*?</script>|<style.*?</style>', '', s, flags=re.S)
    text = html.unescape(re.sub(r'<[^>]+>', ' ', body))
    # 2. 簡體字
    bad = sorted({c for c in text if c in SIMPLIFIED})
    if bad:
        for c in bad:
            i = text.find(c)
            errors.append(f'{name}：疑似簡體字「{c}」…{text[max(0,i-8):i+8].strip()}…')
    # 3. 站內連結與錨點
    for url in re.findall(r'(?:href|src)="([^"]+)"', s):
        if url.startswith(SITE):
            url = '/' + url[len(SITE):]
            base = ''
        elif url.startswith('/me/'):
            url = url[3:]
            base = ''
        elif re.match(r'^(https?:|mailto:|tel:|data:|javascript:|//)', url):
            continue
        else:
            base = os.path.dirname(name)
        u = urlparse(url)
        path, frag = unquote(u.path), u.fragment
        if not path:
            target = name
        else:
            target = os.path.normpath(path.lstrip('/') if path.startswith('/') else os.path.join(base, path))
            full = os.path.join(ROOT, target)
            if os.path.isdir(full) or path.endswith('/'):
                target = os.path.join(target, 'index.html')
            if not os.path.exists(os.path.join(ROOT, target)):
                errors.append(f'{name}：連結壞掉 {url}')
                continue
        if frag and target in ids and frag not in ids[target]:
            errors.append(f'{name}：錨點不存在 {url}')

# 4. sitemap
sm = open(os.path.join(ROOT, 'sitemap.xml'), encoding='utf-8').read()
locs = dict(re.findall(r'<loc>([^<]+)</loc>\s*<lastmod>([^<]+)</lastmod>', sm))
def loc_of(name):
    return SITE + (name[:-len('index.html')] if name.endswith('index.html') else name)
for name, s in pages.items():
    if not is_redirect(s) and loc_of(name) not in locs:
        warns.append(f'{name}：不在 sitemap（如果是刻意不收錄可忽略）')
for loc in locs:
    n = loc[len(SITE):]
    n = n + 'index.html' if n == '' or n.endswith('/') else n
    if n not in pages:
        errors.append(f'sitemap 收了不存在的頁面 {loc}')

if '--push' in sys.argv:
    today = datetime.date.today().isoformat()
    try:
        changed = subprocess.run(['git', 'diff', '--name-only', 'origin/main', 'HEAD'], cwd=ROOT,
                                 capture_output=True, text=True).stdout.split()
    except Exception:
        changed = []
    for name in changed:
        if name.endswith('.html') and name in pages and not is_redirect(pages[name]):
            lm = locs.get(loc_of(name))
            if lm and lm != today:
                errors.append(f'{name}：這次有改，但 sitemap 日期還是 {lm}（應為 {today}）')

for w in warns: print('提醒：' + w)
for e in errors: print('錯誤：' + e)
print(f'檢查 {len(pages)} 頁：錯誤 {len(errors)}、提醒 {len(warns)}')
sys.exit(1 if errors else 0)
