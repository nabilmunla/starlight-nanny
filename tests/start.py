#!/usr/bin/env python3
"""The game starts: from a file and over http in a subfolder, with every save of docs/CORPUS.md,
in both languages, and day 1 is played to the evening by real taps. No error may appear."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shots
from playwright.sync_api import sync_playwright
OLD, NEW = 'starlight-nanny', 'starlight-nanny-2'
SAVES = {'empty': {}, 'v1 day 1': {OLD: '{"lv":1,"st":{},"coins":160,"up":{"shoes":1},"snd":1,"ru":0}'},
  'v1 all': {OLD: '{"lv":14,"st":{"0":1,"3":1,"11":1},"coins":900,"up":{"shoes":3,"mop":3,"wash":3,"cook":3,"arms":3,"beans":3},"snd":0,"ru":1}'},
  'v1 broken': {OLD: '{oops'}, 'v2 broken': {NEW: '{oops'}}
SIZES = [(375, 553), (390, 664), (393, 852), (430, 932), (1280, 800)]
STATE = '(()=>{const S=SN.flow.S;return JSON.stringify([SN.flow.mode,S.t,S.phase,S.left,S.q.map(t=>t.k),S.items.map(i=>[i.k,i.x,i.y]),S.n.x,S.n.y])})()'
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-background-networking', '--disable-component-update'])
    def page(name, url, size, save=None, **kw):
        c = b.new_context(viewport={'width': size[0], 'height': size[1]}, device_scale_factor=2, has_touch=True, **kw); pg = c.new_page()
        pg.on('pageerror', lambda e: errs.append(f'{name}: {e}'))
        pg.on('console', lambda m: errs.append(f'{name}: {m.text}') if m.type == 'error' and 'ERR_FAILED' not in m.text else None)
        pg.route('**/fonts.g*/**', lambda r: r.abort())
        pg.goto(url)
        if save: pg.evaluate('s=>{localStorage.clear();for(const k in s)localStorage[k]=s[k]}', save); pg.reload()
        pg.wait_for_function('window.SN&&SN.test', timeout=15000); pg.wait_for_timeout(200)
        return c, pg
    def done(name, c, pg):
        errs.extend(f'{name}: {e}' for e in pg.evaluate('SN.test.errors')); c.close()
    file, http = 'file://' + shots.ROOT + '/index.html', shots.serve()
    for i, (name, save) in enumerate(SAVES.items()):
        c, pg = page(name, http, SIZES[i], save)
        if OLD in save and pg.evaluate(f'localStorage["{OLD}"]') != save[OLD]: errs.append(name + ': version 1 save was changed')
        done(name, c, pg)
    for lang in 'ru', 'en':
        c, pg = page(lang, http + '?lang=' + lang, (390, 664))
        missing = pg.evaluate('document.body.innerText.match(/<[a-z]+\\.[\\w.]+>/g)')
        if missing: errs.append(f'{lang}: {missing}')
        done(lang, c, pg)
    # day 1 by hand
    for name, url in ('file', file), ('http', http):
        c, pg = page('day 1 ' + name, url + '?day=d1', (390, 664))
        pg.evaluate('SN.test.over=null;SN.on("over",d=>{SN.test.over=d.result.time});0')
        pg.tap('#bGo')
        for _ in range(450):
            if pg.evaluate('SN.test.over!=null'): break
            q = pg.evaluate('''()=>{const S=SN.flow.S,V=SN.view;if(!S||S.q.length>1)return null;const f=t=>!S.q.includes(t);
              const o=S.npc.find(n=>n.need&&f(n))||S.items.find(f)||Object.values(S.st).find(s=>s.dirty&&f(s));
              if(!o)return null;const r=document.getElementById("g").getBoundingClientRect();
              return[r.left+V.ox+o.x*V.k,r.top+V.oy+(o.y-(o.type==="npc"?20:o.type==="item"?6:14))*V.k]}''')
            if q: pg.touchscreen.tap(*q)
            pg.wait_for_timeout(200)
        else: errs.append(name + ': day 1 did not end in 90 s: ' + str(pg.evaluate(STATE)))
        pg.wait_for_timeout(300); print(f'start: day 1 from {name} took', pg.evaluate('Math.round(SN.test.over)'), 's')
        done('day 1 ' + name, c, pg)
    b.close()
if errs: sys.exit('start: FAILED\n  ' + '\n  '.join(dict.fromkeys(errs)))
print('start: ok, 5 saves, 5 sizes, 2 languages, file and http')
