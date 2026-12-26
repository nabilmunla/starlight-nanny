#!/usr/bin/env python3
"""The game as a stranger meets it: real taps on a real page.

  python3 tests/play.py            everything
  python3 tests/play.py days       days 1 and 2 from the title to the evening paper (a stroke over three messes,
                                   one job taken off the bottom bar, pause, the clock switched, tips reopened,
                                   the tab hidden, the save read back after a reload)
  python3 tests/play.py screens    every screen, five sizes, both languages: nothing cut off, nothing outside the
                                   stage, buttons at least 48 px (44 in the bars), letters at least 14 px;
                                   on the smallest once more with letters 5% wider, because the web fonts are blocked here
  python3 tests/play.py old        saves of version 1: the welcome card and both ways on
No error may appear on the page."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shots
from playwright.sync_api import sync_playwright
SIZES = [(375, 553), (390, 664), (393, 852), (430, 932), (1280, 800)]
errs = []
STATE = '(()=>{const S=SN.flow.S;return{mode:SN.flow.mode,open:SN.screens.open,phase:S&&S.phase,left:S&&S.left,q:S?S.q.length:0,t:S&&S.t}})()'
HINT = '''()=>{const S=SN.flow.S,V=SN.view;if(!S||SN.flow.mode!=='play'||S.q.length>1)return null;const t=SN.sim.hint(S);if(!t)return null;
  const h=SN.sim.hit(S,t),r=document.getElementById('g').getBoundingClientRect(),b=t.bubble;return[r.left+V.ox+(b?h.bx:h.x)*V.k,r.top+V.oy+(b?h.by:h.y)*V.k]}'''
# three messes near one another, as points on the page
ROW = '''()=>{const S=SN.flow.S,V=SN.view,r=document.getElementById('g').getBoundingClientRect(),l=S.items.filter(i=>!S.q.includes(i)&&i.k!=='clothes'&&i.k!=='trash');let best=null,d=1e9;
  for(const a of l){const n=l.filter(b=>b.room===a.room).sort((p,q)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(q.x-a.x,q.y-a.y)).slice(0,3);if(n.length<3)continue;const e=Math.hypot(n[2].x-a.x,n[2].y-a.y);if(e<d){d=e;best=n}}
  return best&&best.map(i=>[r.left+V.ox+i.x*V.k,r.top+V.oy+(i.y-6)*V.k])}'''
CHECK = '''()=>{for(const a of document.getAnimations())try{a.finish()}catch(e){a.cancel()}   // a loaded machine must not be caught half way
  const bad=[],st=document.getElementById('stage').getBoundingClientRect(),scr=[...document.querySelectorAll('.scr:not(.out)')].pop(),all=[...(scr?scr.querySelectorAll('*'):[]),...document.querySelectorAll('#top:not([hidden]) *,#bottom:not([hidden]) *,#note *')];
  const seen=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'},name=e=>(e.id?'#'+e.id:e.tagName.toLowerCase()+'.'+e.className)+' "'+e.textContent.trim().slice(0,30)+'"';
  for(const e of all){if(!seen(e)||e.tagName==='CANVAS')continue;const roll=e.closest('.page,.tips'),r=e.getBoundingClientRect(),bar=e.closest('#top,#bottom');
    if(e.tagName==='BUTTON'){const m=bar?44:48;if(e.offsetHeight<m-.5||e.offsetWidth<m-.5)bad.push('small '+Math.round(e.offsetWidth)+'x'+Math.round(e.offsetHeight)+' '+name(e))}
    const own=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(!own&&e.tagName!=='BUTTON')continue;
    if(own&&parseFloat(getComputedStyle(e).fontSize)<14)bad.push('letters '+getComputedStyle(e).fontSize+' '+name(e));
    if(own){const g=document.createRange();g.selectNodeContents(e);const t=g.getBoundingClientRect(),box=e.closest('button,.sheet,.item,.card3,.news,.marks,.pin,.clip,.ph,.set,.novel,.tag,.purse,#note,.drawer,.foot2');
      if(t.left<st.left-1||t.right>st.right+1)bad.push('outside, sideways '+name(e));if(!roll&&(t.top<st.top-1||t.bottom>st.bottom+1))bad.push('outside, up or down '+name(e));
      if(box){const b=box.getBoundingClientRect();if(t.left<b.left-1||t.right>b.right+1||(!e.closest('.tips')&&(t.bottom>b.bottom+2||t.top<b.top-2)))bad.push('sticks out '+name(e)+' of '+(box.id||box.className))}}
    else if(!roll&&(r.top<st.top-1||r.bottom>st.bottom+1||r.left<st.left-1||r.right>st.right+1))bad.push('button outside '+name(e))}
  const txt=document.body.innerText.match(/<[a-z]+\\.[\\w.]+>/g);if(txt)bad.push('no words for '+txt.join());return[...new Set(bad)]}'''

def main():
    want = sys.argv[1:] or ['days', 'screens', 'old']
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-background-networking', '--disable-component-update'])
        url = shots.serve()
        def page(name, size=(390, 664), save=None, q=''):
            c = b.new_context(viewport={'width': size[0], 'height': size[1]}, device_scale_factor=2 if size[0] < 1000 else 1, has_touch=True, locale='ru-RU'); pg = c.new_page()
            pg.on('pageerror', lambda e: errs.append(f'{name}: {e}'))
            pg.on('console', lambda m: errs.append(f'{name}: {m.text}') if m.type == 'error' and 'ERR_FAILED' not in m.text else None)
            pg.route('**/fonts.g*/**', lambda r: r.abort()); pg.goto(url + q); ready(pg)
            if save: pg.evaluate('s=>{localStorage.clear();for(const k in s)localStorage[k]=s[k]}', save); pg.reload(); ready(pg)
            return c, pg
        def ready(pg): pg.wait_for_function('window.SN&&SN.test&&SN.screens.open', timeout=15000); pg.wait_for_timeout(250)
        def say(cond, text):
            if not cond: errs.append(text)
        def shown(pg, name, ms=9000):
            try:   # a scene may come first: turn a page by touch, then skip the rest
                pg.wait_for_function(f"SN.screens.open==='{name}'||document.getElementById('bSkip')", timeout=ms)
                if pg.evaluate("!!document.getElementById('bSkip')"):
                    pg.wait_for_timeout(1500); w = pg.viewport_size; pg.touchscreen.tap(w['width'] / 2, w['height'] / 2); pg.wait_for_timeout(700)
                    if pg.evaluate("!!document.getElementById('bSkip')"): pg.tap('#bSkip')
                pg.wait_for_function(f"SN.screens.open==='{name}'", timeout=ms); pg.wait_for_timeout(500); return True
            except Exception: errs.append(f'expected the screen "{name}": {pg.evaluate(STATE)}'); return False
        def finish(pg, day, limit=300):
            for _ in range(limit * 4):
                if pg.evaluate("SN.screens.open==='evening'"): return True
                q = pg.evaluate(HINT)
                if q: pg.touchscreen.tap(*q)
                pg.wait_for_timeout(250)
            errs.append(f'day {day} did not end: {pg.evaluate(STATE)}'); return False

        if 'days' in want:
            c, pg = page('days'); touch = c.new_cdp_session(pg)
            def stroke(pts):
                send = lambda k, q: touch.send('Input.dispatchTouchEvent', {'type': k, 'touchPoints': [{'x': q[0], 'y': q[1]}] if q else []})
                send('touchStart', pts[0])
                for a, z in zip(pts, pts[1:]):
                    for i in range(1, 7): send('touchMove', [a[0] + (z[0] - a[0]) * i / 6, a[1] + (z[1] - a[1]) * i / 6]); pg.wait_for_timeout(16)
                send('touchEnd', None)
            say(pg.evaluate("SN.screens.open") == 'title', 'the game does not begin with the title')
            pg.tap('#bPlay'); shown(pg, 'clock'); pg.tap('#bClock-on'); shown(pg, 'card'); say(pg.evaluate('SN.flow.S.id') == 'd1', 'the first day is not day 1')
            pg.wait_for_timeout(800); pg.tap('#bGo'); pg.wait_for_function("SN.flow.mode==='play'"); pg.wait_for_timeout(2500)
            t0 = pg.evaluate('SN.flow.S.t'); pg.wait_for_timeout(900); say(pg.evaluate('SN.flow.S.t') == t0 < 1.5, 'the clock does not wait for the first tap')
            say(pg.evaluate("!document.getElementById('hand').hidden&&!!document.getElementById('note')"), 'nobody shows what to do')
            r = pg.evaluate(ROW); say(bool(r), 'day 1 has no three messes together')
            if r: stroke(r); n = pg.evaluate('SN.flow.S.q.length'); say(n >= 3, f'a stroke over three messes queued {n}')
            pg.evaluate("SN.test.off=0;SN.on('unqueue',()=>SN.test.off++);0"); pg.tap('.ticket:not([hidden]):not(.first)'); say(pg.evaluate('SN.test.off') == 1, 'a tap in the bottom bar did not take the job off the list')
            pg.tap('#bPause'); shown(pg, 'pause'); t0 = pg.evaluate('SN.flow.S.t'); pg.tap('#set-clock'); pg.wait_for_timeout(400); say(pg.evaluate('SN.flow.S.relaxed&&SN.save.d.relaxed') is True, 'the clock cannot be switched off')
            pg.tap('#set-clock'); pg.wait_for_timeout(400); say(pg.evaluate('SN.flow.S.relaxed') is False, 'the clock cannot be switched on again')
            pg.tap('#bHelp'); shown(pg, 'tips'); say(pg.evaluate("document.querySelectorAll('.tip').length") >= 5, 'no tips in the pause'); pg.tap('#bBack'); shown(pg, 'pause')
            say(pg.evaluate('SN.flow.S.t') == t0, 'time goes on in the pause'); pg.tap('#bResume'); pg.wait_for_function("SN.flow.mode==='play'")
            pg.evaluate("Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))"); say(pg.evaluate('SN.flow.mode') == 'pause', 'a hidden tab does not pause')
            pg.evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))"); pg.wait_for_timeout(500); pg.tap('#bResume')
            for day in 1, 2:
                if not finish(pg, day): break
                print(f'play: day {day} took', pg.evaluate('Math.round(SN.flow.S.t)'), 's'); pg.wait_for_timeout(2300)
                say(pg.evaluate(f'SN.save.d.done') == day, f'day {day} is not in the save'); pg.tap('#bNext'); shown(pg, 'room')
                if day == 1:
                    kept = pg.evaluate('JSON.stringify([SN.save.d.done,SN.save.d.coins,SN.save.d.days])'); pg.reload(); ready(pg)
                    say(pg.evaluate('JSON.stringify([SN.save.d.done,SN.save.d.coins,SN.save.d.days])') == kept, 'the save changed after a reload')
                    pg.tap('#bPlay'); shown(pg, 'room'); pg.tap('#b-shop'); shown(pg, 'shop'); money = pg.evaluate('SN.save.d.coins')
                    pg.tap('#buy-shoes'); pg.wait_for_timeout(300); say(pg.evaluate('SN.save.d.tools.shoes') == (1 if money >= 40 else 0), 'the shop')
                    pg.tap('#bBack'); shown(pg, 'room'); pg.tap('#b-map'); shown(pg, 'map'); pg.tap('#day-d2'); shown(pg, 'card'); pg.wait_for_timeout(700); pg.tap('#bGo'); pg.wait_for_function("SN.flow.mode==='play'")
            errs.extend('days: ' + e for e in pg.evaluate('SN.test.errors')); c.close()

        if 'screens' in want:
            what = [('title', {}), ('clock', {}), ('old', {}), ('ded', {}), ('card', {'day': 'd1'}), ('card', {'day': 'd4', 'relaxed': True}), ('evening', {'day': 'd5', 'result': {'find': 'programme', 'disguise': 'palm'}}), ('evening', {'day': 'd1'}), ('pause', {}), ('settings', {}), ('tips', {}), ('room', {}), ('map', {}), ('shop', {'tab': 'tools'}), ('shop', {'tab': 'home'}), ('shop', {'tab': 'kerchiefs'})] + [('album', {'tab': t}) for t in ('photos', 'finds', 'papers', 'masks')] + [('look', {}), ('tuesday', {})]
            n = 0
            for size in SIZES:
                for lang in 'ru', 'en':
                    c, pg = page(f'{size} {lang}', size, q='?lang=' + lang)
                    pg.add_style_tag(content='*,*::before,*::after{animation-duration:.01ms!important;animation-delay:0s!important;transition:none!important}')
                    for wide in (False, True) if size[0] == 375 else (False,):
                        if wide: pg.add_style_tag(content='body *{letter-spacing:.05em!important}')
                        for name, a in what:
                            pg.evaluate('SN.test.unlockAll(40);SN.save.d.home={sewing:1,radio:1};SN.save.d.ded="Для той, кто всё это читает вслух по вечерам";SN.words.complaint.d5=52;0')
                            pg.evaluate('([n,a])=>{SN.test.screen(n,a)}', [name, {**a, 'lang': lang}]); pg.wait_for_timeout(450 if name == 'evening' else 250); n += 1
                            for e in pg.evaluate(CHECK): errs.append(f"{size[0]}x{size[1]} {lang}{' wide' if wide else ''} {name} {a.get('tab', a.get('day', ''))}: {e}")
                    # the bars with everything on them
                    pg.evaluate("l=>{SN.test.still('d5',{t:35,seed:2,lang:l,hud:1});const S=SN.flow.S;while(S.q.length<10&&S.items.length>S.q.length)S.q.push(S.items.find(i=>!S.q.includes(i)));S.coins=248;S.left=38;S.n.carry={k:'clothes',n:8,list:[]};SN.hud.update(S,0);SN.hud.note({icon:'broom',text:SN.t('help.bedtime')})}", lang); pg.wait_for_timeout(500)
                    for e in pg.evaluate(CHECK): errs.append(f'{size[0]}x{size[1]} {lang} bars: {e}')
                    say(pg.evaluate("[...document.querySelectorAll('#top *')].filter(e=>getComputedStyle(e).pointerEvents!=='none'&&e.tagName==='BUTTON').length") == 1, 'more than pause can be tapped in the top bar')
                    errs.extend(f'{size} {lang}: {e}' for e in pg.evaluate('SN.test.errors')); c.close()
            print(f'play: {n} screens looked over')

        if 'old' in want:
            v1 = {'starlight-nanny': '{"lv":14,"st":{"0":1,"3":1,"11":1},"coins":900,"up":{"shoes":3,"mop":3,"wash":3,"cook":3,"arms":3,"beans":3},"snd":0,"ru":1}'}
            for way, done in ('#bFirst', 0), ('#bOn', 10):
                c, pg = page('old', save=v1); pg.tap('#bPlay')
                if shown(pg, 'old'):
                    pg.tap(way); shown(pg, 'clock'); pg.tap('#bClock-off'); shown(pg, 'card' if not done else 'room'); d = pg.evaluate('SN.save.d')
                    say(d['done'] == done and d['coins'] == 900 and d['tools']['shoes'] == 3 and d['relaxed'] is True, f'{way}: {d["done"]} days, {d["coins"]} coins')
                    say(pg.evaluate('localStorage["starlight-nanny"]') == v1['starlight-nanny'], 'version 1 save was changed')
                errs.extend('old: ' + e for e in pg.evaluate('SN.test.errors')); c.close()
            print('play: old saves')
        b.close()
    if errs: sys.exit('play: FAILED\n  ' + '\n  '.join(dict.fromkeys(errs)))
    print('play: ok')
if __name__ == '__main__': main()
