#!/usr/bin/env python3
"""Pictures of the game, to be looked at. They go to /tmp/starlight/shots (or --out DIR).

  shots.py d5 --t 40 --tod .7 --size 390x664 --lang ru     a day, played by itself to second 40, frozen
  shots.py title | room | map | shop | album | card | evening | pause
  shots.py scene:s04 [--panel 3]      shots.py mini:flip
  shots.py kit | cast | items | stations                   a sheet: tests/sheets/<name>.js

Several names may be given at once. --size takes a list (375x553,390x664), --tod too (0,.7,1).
Also: --seed 1  --think .8  --relaxed  --dpr 3  --http (serve instead of file://)  --hud (bars over a day)
      --only text  (sheets: only pictures whose name contains it)
A sheet file sets SN.sheets.<name>=function(){return {name:canvas,...}}; it may be async.
Any error on the page makes this script fail."""
import argparse, base64, functools, http.server, json, os, re, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCREENS = 'title room map shop album card evening pause'.split()

def serve():
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=os.path.dirname(ROOT)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{s.server_port}/{os.path.basename(ROOT)}/index.html'   # in a subfolder, as on Pages

def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('what', nargs='+')
    a.add_argument('--t', type=float, default=20); a.add_argument('--tod', default='')
    a.add_argument('--size', default='390x664'); a.add_argument('--lang', default='ru')
    a.add_argument('--seed', type=int, default=1); a.add_argument('--think', type=float, default=.8)
    a.add_argument('--panel', type=int, default=0); a.add_argument('--relaxed', action='store_true')
    a.add_argument('--dpr', type=float, default=3); a.add_argument('--http', action='store_true')
    a.add_argument('--hud', action='store_true'); a.add_argument('--only', default='')
    a.add_argument('--out', default='/tmp/starlight/shots')
    o = a.parse_args()
    os.makedirs(o.out, exist_ok=True)
    url = serve() if o.http else 'file://' + ROOT + '/index.html'
    errs, made = [], []

    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-background-networking', '--disable-component-update'])
        try:
            for size in o.size.split(','):
                w, h = map(int, size.split('x'))
                pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=o.dpr, has_touch=True)
                pg.on('pageerror', lambda e: errs.append('page: ' + str(e)))
                pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' and 'ERR_FAILED' not in m.text else None)
                pg.route('**/fonts.g*/**', lambda r: r.abort())

                def fresh():
                    pg.goto(url + '?lang=' + o.lang); pg.wait_for_function('window.SN&&SN.test', timeout=15000)
                def snap(name):
                    pg.wait_for_timeout(120); f = f'{o.out}/{name}.png'; pg.screenshot(path=f); made.append(f)

                for what in o.what:
                    fresh(); tag = '' if size == '390x664' else '-' + size; lang = '' if o.lang == 'ru' else '-' + o.lang
                    sheet = f'{ROOT}/tests/sheets/{what}.js'
                    if what in SCREENS:
                        pg.evaluate('n=>{SN.test.screen(n)}', what); snap(what + tag + lang)
                    elif what.startswith('scene:'):
                        pg.evaluate('([i,n])=>{SN.test.scene(i,n)}', [what[6:], o.panel]); snap(f'{what[6:]}-{o.panel}{tag}{lang}')
                    elif what.startswith('mini:'):
                        pg.evaluate('i=>{SN.test.mini(i)}', what[5:]); snap(f'mini-{what[5:]}{tag}{lang}')
                    elif os.path.exists(sheet):
                        pg.evaluate('SN.sheets={}'); pg.evaluate(open(sheet, encoding='utf8').read())
                        for k, data in pg.evaluate('''async([n,only])=>{const r=await SN.sheets[n]();
                              return Object.entries(r).filter(([k])=>k.includes(only)).map(([k,c])=>[k,c.toDataURL().slice(22)])}''', [what, o.only]):
                            f = f'{o.out}/{what}-{k}.png'; open(f, 'wb').write(base64.b64decode(data)); made.append(f)
                    elif re.fullmatch(r'[de]\w+', what):
                        for tod in o.tod.split(',') if o.tod else [None]:
                            r = pg.evaluate('([i,o])=>{if(!SN.day.get(i))throw new Error("no day "+i);return SN.test.still(i,o)}', [what,
                                {'t': o.t, 'seed': o.seed, 'lang': o.lang, 'think': o.think, 'relaxed': o.relaxed, 'hud': o.hud, 'tod': None if tod is None else float(tod)}])
                            snap(what + (f'-tod{tod}' if tod else '') + tag + lang)
                            if r: print(what, json.dumps(r))
                    else:
                        sys.exit(f'shots: what is "{what}"?')
                    errs += ['game: ' + e for e in pg.evaluate('SN.test.errors')]
                pg.close()
        finally:
            b.close()
    print('\n'.join(made))
    if errs: sys.exit('shots: FAILED\n  ' + '\n  '.join(dict.fromkeys(errs)))

if __name__ == '__main__': main()
