#!/usr/bin/env python3
"""Pictures of the game, to be looked at. They go to /tmp/sn3/shots (or --out DIR).

  shots.py l3 --t 40 --size 390x664,844x340 --lang ru       a level, played by the bot to second 40, frozen
  shots.py title map open story level result over shop look settings move pause gift soon ded write fin  (--level l3 where it matters,
                                                            --ids s5 for a story, --save FILE: with this save)
  shots.py --house chalet sheet:people | sheet:furn | sheet:dirty | sheet:items | sheet:icons        (also a house that is not out)
  shots.py edges                                            which sprites are cut off (SN.test.edges)

Several names at once are fine. Also: --seed 1  --think .5  --cam 14,9  --z 1  --k 1.18 (scale in css px per unit)  --nohud  --easy
--up shoes=1,mop=1  --dpr 3 (1 for 1280x800, 2 for 768x1024, if not given)  --scale 1 (sheets)  --http (serve instead of file://)
Take the lock: flock /tmp/sn3.lock python3 v3/tests/shots.py ...   Any error on the page makes this script fail."""
import argparse, base64, functools, http.server, json, os, re, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCREENS = 'title map open story level result over shop look settings move pause gift soon ded write invite way fin'.split()
LEVEL = re.compile(r'l\d+$')
ARGS = ['--no-sandbox', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--no-first-run']

def serve():
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=os.path.dirname(ROOT)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{s.server_port}/{os.path.basename(ROOT)}/index.html'   # in a subfolder, as on the real address

def launch(p): return p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)

def open_page(b, size, dpr=None, lang='ru', url=None, errs=None, query='', touch=True):
    w, h = map(int, size.split('x')); dpr = dpr or (1 if w >= 1200 or w == 800 else 2 if w >= 700 and h >= 700 else 3)
    pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=dpr, has_touch=touch)
    if errs is not None:
        pg.on('pageerror', lambda e: errs.append('page: ' + str(e)))
        pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
    pg.goto((url or 'file://' + ROOT + '/index.html') + '?lang=' + lang + query)
    pg.wait_for_function('window.SN&&SN.test&&SN.test.ready', timeout=15000); pg.evaluate('async()=>{SN.test.calmly=true;await SN.test.ready}')
    return pg

def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('what', nargs='+'); a.add_argument('--t', type=float, default=20); a.add_argument('--size', default='390x664'); a.add_argument('--lang', default='ru')
    a.add_argument('--seed', type=int, default=1); a.add_argument('--think', type=float, default=.5); a.add_argument('--cam'); a.add_argument('--z', type=float, default=1); a.add_argument('--k', type=float)
    a.add_argument('--level', default='l1'); a.add_argument('--ids', default=''); a.add_argument('--save'); a.add_argument('--house'); a.add_argument('--up', default=''); a.add_argument('--easy', action='store_true'); a.add_argument('--nohud', action='store_true'); a.add_argument('--dpr', type=float); a.add_argument('--scale', type=float, default=1)
    a.add_argument('--http', action='store_true'); a.add_argument('--out', default='/tmp/sn3/shots'); a.add_argument('--tag', default='')
    o = a.parse_args(); os.makedirs(o.out, exist_ok=True); url = serve() if o.http else None; errs, made = [], []
    with sync_playwright() as p:
        b = launch(p)
        try:
            for size in o.size.split(','):
                pg = open_page(b, size, o.dpr, o.lang, url, errs)
                if o.save: pg.evaluate('t=>localStorage.setItem("starlight-nanny-3",t)', open(o.save).read()); pg.reload(); pg.wait_for_function('window.SN&&SN.test&&SN.test.ready'); pg.evaluate('async()=>{SN.test.calmly=true;await SN.test.ready}')
                if o.house and not pg.evaluate('id=>SN.test.house(id)', o.house): sys.exit(f'shots: the pictures of {o.house} do not come')
                for what in o.what:
                    f = f'{o.out}/{what.replace(":", "-")}{"-t%g" % o.t if LEVEL.match(what) else "-" + o.level if what == "level" else "-" + o.ids if o.ids else ""}{"" if size == "390x664" else "-" + size}{"" if o.lang == "ru" else "-" + o.lang}{o.tag}.png'
                    if what == 'edges': print('edges:', json.dumps(pg.evaluate('SN.test.edges()'), indent=1)); continue
                    if what.startswith('sheet:'):
                        open(f, 'wb').write(base64.b64decode(pg.evaluate('([n,s])=>SN.test.sheet(n,s).toDataURL().slice(22)', [what[6:], o.scale]))); made.append(f); continue
                    if what in SCREENS: pg.evaluate('([n,o])=>{SN.test.screen(n,o)}', [what, dict({'level': o.level, 'lang': o.lang}, **({'ids': o.ids.split(',')} if o.ids else {}))]); pg.wait_for_timeout(500)
                    elif LEVEL.match(what):
                        opt = {'t': o.t, 'seed': o.seed, 'think': o.think, 'z': o.z, 'lang': o.lang, 'hud': 0 if o.nohud else 1, 'easy': 1 if o.easy else 0}
                        if o.up: opt['up'] = {k: int(v) for k, v in (q.split('=') for q in o.up.split(','))}
                        if o.cam: opt['cam'] = [float(v) for v in o.cam.split(',')]
                        r = pg.evaluate('async([i,o,k])=>{const r=await SN.test.still(i,o);if(k)SN.test.view(...(o.cam||SN.levels[i].cam),k);r.k=SN.cam.k;return r}', [what, opt, o.k]); print(what, size, json.dumps(r)); pg.wait_for_timeout(120)
                    else: sys.exit(f'shots: what is "{what}"?')
                    pg.screenshot(path=f); made.append(f)
                errs += ['game: ' + e for e in pg.evaluate('SN.test.errors')]; pg.close()
        finally: b.close()
    print('\n'.join(made))
    if errs: sys.exit('shots: FAILED\n  ' + '\n  '.join(dict.fromkeys(errs)))

if __name__ == '__main__': main()
