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
  python3 tests/play.py move       the game goes to another phone by its code and back; refusals; no clipboard; the Home Screen card
                                   (once, only in Safari on an iPhone); the line in a messenger's browser; day 40 ends with s27,
                                   the credits, then the paper; the gauge lies in the bottom bar, the chain over her head
  python3 tests/play.py tabs       two tabs with one save, both orders: on the title, in the room, the shop, on the pause card, over an evening
  python3 tests/play.py lost       a file that does not arrive, once and for ever; one that is broken off
  python3 tests/play.py small      a scene owed after a half-day; music after a scene in play; two thumbs; a lost "up"; complaints 101 and 102;
                                   the album after a memory; what the room says about presents; a slow phone's coarser canvas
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
    want = sys.argv[1:] or ['days', 'screens', 'old', 'move', 'tabs', 'lost', 'small']
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-background-networking', '--disable-component-update'])
        url = shots.serve()
        def page(name, size=(390, 664), save=None, q='', ua=None):
            c = b.new_context(viewport={'width': size[0], 'height': size[1]}, device_scale_factor=2 if size[0] < 1000 else 1, has_touch=True, locale='ru-RU', **({'user_agent': ua} if ua else {})); pg = c.new_page()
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
        def text0(pg): return pg.evaluate("(document.querySelector('.whisper span')||{textContent:''}).textContent")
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
                    pg.tap('#buy-shoes'); pg.wait_for_timeout(500); say(pg.evaluate('SN.save.d.tools.shoes') == (1 if money >= 40 else 0), 'the shop')
                    pg.tap('#bBack'); shown(pg, 'room'); pg.tap('#b-map'); shown(pg, 'map'); pg.tap('#day-d2'); shown(pg, 'card'); pg.wait_for_timeout(700); pg.tap('#bGo'); pg.wait_for_function("SN.flow.mode==='play'")
            errs.extend('days: ' + e for e in pg.evaluate('SN.test.errors')); c.close()

        if 'screens' in want:
            what = [('title', {}), ('clock', {}), ('old', {}), ('ded', {}), ('card', {'day': 'd1'}), ('card', {'day': 'd4', 'relaxed': True}), ('evening', {'day': 'd5', 'result': {'find': 'programme', 'disguise': 'palm'}}), ('evening', {'day': 'd1'}), ('pause', {}), ('settings', {}), ('tips', {}), ('room', {}), ('map', {}), ('shop', {'tab': 'tools'}), ('shop', {'tab': 'home'}), ('shop', {'tab': 'kerchiefs'})] + [('album', {'tab': t}) for t in ('photos', 'finds', 'papers', 'masks')] + [('look', {}), ('tuesday', {}), ('week', {'mods': ['cats', 'hens']}), ('week', {'place': 'train', 'mods': ['hush', 'tea']}), ('code', {}), ('home', {}), ('move', {}), ('move', {'icon': 1}), ('bring', {}), ('moved', {}), ('moved', {'undone': 1}), ('title', {'app': 1})]
            n = 0
            for size in SIZES:
                for lang in 'ru', 'en':
                    c, pg = page(f'{size} {lang}', size, q='?lang=' + lang)
                    pg.add_style_tag(content='*,*::before,*::after{animation-duration:.01ms!important;animation-delay:0s!important;transition:none!important}')
                    for wide in (False, True) if size[0] == 375 else (False,):
                        if wide: pg.add_style_tag(content='body *{letter-spacing:.05em!important}')
                        for name, a in what:
                            pg.evaluate('SN.test.unlockAll(40);SN.save.d.home={sewing:1,radio:1};SN.save.d.ded="Для той, кто всё это читает вслух по вечерам";SN.words.complaint.d5=52;SN.save.bring(SN.save.d);SN.env.app=false;0')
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
        if 'move' in want:
            text = lambda pg, sel: pg.evaluate("s=>{const e=document.querySelector(s);return e?e.textContent.replace(/[\u00a0\u2060]/g,' ').trim():null}", sel)
            # an old phone with twelve days behind it
            c, pg = page('move from'); pg.evaluate("SN.test.unlockAll(12);SN.save.d.coins=345;SN.save.d.relaxed=true;SN.save.d.ded='Для Нади';SN.save.write()"); pg.reload(); ready(pg)
            say(not pg.evaluate("!!document.getElementById('bCode')"), 'the title offers a code to somebody who plays already')
            pg.tap('#bPlay'); shown(pg, 'room'); pg.tap('#bSet'); shown(pg, 'settings'); pg.tap('#bMove'); shown(pg, 'move')
            pg.evaluate("Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>{window.CLIP=t;return Promise.resolve()}}})"); pg.tap('#bCopy'); pg.wait_for_timeout(200)
            code = pg.evaluate('window.CLIP'); say(code and 20 < len(code) < 110 and text(pg, '#bCopy') == 'Скопировано', f'copying: {code}')
            pg.evaluate("Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new Error('no'))}});document.execCommand=()=>false"); pg.tap('#bCopy'); pg.wait_for_timeout(200)
            say('выделен' in (text(pg, '.sheet>.small') or ''), 'without a clipboard nobody says what to do'); say(pg.evaluate("(()=>{const t=document.getElementById('mvOut');return t.selectionEnd-t.selectionStart===t.value.length&&t.value===window.CLIP})()"), 'the code is not selected')
            pg.fill('#mvIn', code); pg.tap('#bBring'); pg.wait_for_timeout(200); say('этой же игры' in (text(pg, '#mvSay') or ''), 'the own code is not recognised'); errs.extend('move from: ' + e for e in pg.evaluate('SN.test.errors')); c.close()
            # a new phone: from the title, first with half a code
            c, pg = page('move to'); pg.tap('#bCode'); shown(pg, 'move'); say(not pg.evaluate("!!document.getElementById('mvOut')"), 'a code of nothing')
            pg.tap('#bBring'); pg.wait_for_timeout(150); say('Сначала' in (text(pg, '.sheet .no') or ''), 'an empty line is not refused')
            pg.fill('#mvIn', code[:-3]); pg.tap('#bBring'); pg.wait_for_timeout(150); say('не подошёл' in (text(pg, '.sheet .no') or '') and pg.evaluate('SN.save.d.done') == 0, 'half a code is not refused')
            pg.fill('#mvIn', 'Вот: ' + code + ' '); pg.tap('#bBring'); shown(pg, 'moved'); pg.tap('#bOk'); shown(pg, 'room'); pg.reload(); ready(pg); d = pg.evaluate('SN.save.d')
            say(d['done'] == 12 and d['coins'] == 345 and d['relaxed'] is True and d['ded'] == 'Для Нади', f'what came: {d["done"]} days, {d["coins"]} coins')
            # a phone with a game of its own: asked first, and the old game comes back once
            pg.evaluate("SN.save.d.done=3;SN.save.d.coins=7;SN.save.write()"); pg.reload(); ready(pg); pg.tap('#bPlay'); shown(pg, 'room'); pg.tap('#bSet'); shown(pg, 'settings'); pg.tap('#bMove'); shown(pg, 'move'); say(not pg.evaluate("!!document.getElementById('bUndo')"), 'something to undo already')
            pg.fill('#mvIn', code); pg.tap('#bBring'); shown(pg, 'bring'); pg.tap('#bLeave'); shown(pg, 'move'); say(pg.evaluate('SN.save.d.coins') == 7, 'no was taken for yes')
            pg.fill('#mvIn', code); pg.tap('#bBring'); shown(pg, 'bring'); pg.tap('#bReplace'); shown(pg, 'moved'); say(pg.evaluate('SN.save.d.coins') == 345, 'the game was not replaced'); pg.tap('#bOk'); shown(pg, 'room')
            pg.reload(); ready(pg); pg.tap('#bPlay'); shown(pg, 'room'); pg.tap('#bSet'); shown(pg, 'settings'); pg.tap('#bMove'); shown(pg, 'move'); pg.tap('#bUndo'); pg.wait_for_timeout(350); say(pg.evaluate('SN.save.d.coins') == 345, 'undone by one tap'); pg.tap('#bUndo'); shown(pg, 'moved')
            say(pg.evaluate('[SN.save.d.done,SN.save.d.coins,!!SN.save.kept()]') == [3, 7, False], 'the old game did not come back once'); errs.extend('move to: ' + e for e in pg.evaluate('SN.test.errors')); c.close()
            # the end of a day on an iPhone in Safari, and elsewhere
            over = "()=>{const S=SN.flow.S;SN.emit('over',{S,result:Object.assign(SN.sim.result(S),{star:1,heart:1,coins:40,bonus:40,time:80})})}"
            IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) '; SAFARI = IOS + 'Version/18.5 Mobile/15E148 Safari/604.1'
            def end_day(pg, day):
                pg.evaluate("d=>{for(const k in SN.scenes)if(k!=='s27')SN.save.d.seen[k]=1;SN.flow.card(d)}", day); shown(pg, 'card'); pg.wait_for_timeout(900); pg.tap('#bGo'); pg.wait_for_function("SN.flow.mode==='play'"); pg.evaluate(over)
            for name, ua, card in ('Safari', SAFARI, True), ('Chrome on an iPhone', IOS + 'CriOS/137.0 Mobile/15E148 Safari/604.1', False), ('a computer', None, False):
                c, pg = page(name, ua=ua); pg.evaluate("window.ASKED=0;try{navigator.storage.persist=()=>{ASKED++;return Promise.reject(new Error('no'))}}catch(e){};0"); say(not pg.evaluate("!!document.querySelector('.note2')"), name + ' is taken for a messenger')
                for day in 'd1', 'd2':
                    end_day(pg, day); shown(pg, 'evening'); pg.tap('#bNext')
                    if card and day == 'd1':
                        if shown(pg, 'home'): pg.tap('#bGetCode'); shown(pg, 'move'); pg.tap('#bBack'); shown(pg, 'home'); pg.tap('#bNotNow')
                    shown(pg, 'room')
                say(pg.evaluate('ASKED') == 1, f'{name}: storage was asked for {pg.evaluate("ASKED")} times'); say(bool(pg.evaluate("SN.save.d.seen['x-home']")) == card, name + ': the Home Screen card'); errs.extend(name + ': ' + e for e in pg.evaluate('SN.test.errors')); c.close()
            for name, ua in ('Instagram', IOS + 'Mobile/15E148 Instagram 380.0'), ('Facebook', IOS + 'Mobile/15E148 [FBAN/FBIOS;FBAV/500.0]'), ('a bare webview', IOS + 'Mobile/15E148'), ('WhatsApp on Android', 'Mozilla/5.0 (Linux; Android 14; Pixel; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0 Mobile Safari/537.36 WhatsApp/2.24'):
                c, pg = page(name, ua=ua); say(('Chrome' if 'Android' in name else 'Safari') in (text(pg, '.note2') or ''), name + ' is not noticed'); c.close()
            # day 40: the last scene, the credits, the paper
            c, pg = page('day 40'); pg.evaluate("SN.test.unlockAll(39);SN.save.d.relaxed=false"); end_day(pg, 'd40'); pg.wait_for_timeout(1500)
            say(pg.evaluate("SN.scene.id") == 's27' and not pg.evaluate("SN.screens.open") and pg.evaluate("JSON.parse(localStorage['starlight-nanny-2']).done") == 40, 'day 40 does not end with s27'); pg.tap('#bSkip'); pg.wait_for_selector('#credits'); say(not pg.evaluate("SN.screens.open"), 'the paper comes before the credits'); pg.wait_for_timeout(900); pg.tap('#bSkipCredits')
            shown(pg, 'evening'); say('горячий' in (text(pg, '.tea') or ''), 'no hot tea'); pg.wait_for_timeout(700); pg.tap('#bNext'); shown(pg, 'room'); say(pg.evaluate('SN.save.d.flags.end') == 1, 'the story is not marked as finished')
            # the bars and the badge
            pg.evaluate("SN.test.still('d20',{t:40,seed:2,hud:1});SN.flow.S.chain.n=5;SN.hud.update(SN.flow.S,0)"); q = pg.evaluate("(()=>{const r=s=>document.querySelector(s).getBoundingClientRect(),S=SN.flow.S,V=SN.view;return[r('#gauge').top>=r('#bottom').top-1,r('#gauge').right<=r('#hGoal').left+1,r('#hQueue').right<=r('#gauge').left+1,r('#chain').bottom<=r('#stage').top+V.oy+(S.n.y-SN.cast.H('dasha'))*V.k+3]})()")
            say(all(q), f'the gauge in the bar, the chain over her head: {q}'); errs.extend('day 40: ' + e for e in pg.evaluate('SN.test.errors')); c.close(); print('play: moving house, the Home Screen, day 40')
        # a game that has got as far as day n
        GAME = "n=>{const d=SN.save.d;d.relaxed=false;d.done=n;d.coins=50;d.lang='ru';d.seen.room=1;d.seen.map=9;d.seen.gift=9;for(let i=1;i<=n;i++)d.days['d'+i]={s:1,m:0,h:0,t:90,n:1};for(const k in SN.scenes)d.seen[k]=1;SN.save.write()}"
        OVER = "()=>{const S=SN.flow.S;SN.emit('over',{S,result:Object.assign(SN.sim.result(S),{star:1,heart:1,coins:40,bonus:40,time:80})})}"
        if 'tabs' in want:
            c, one = page('tabs'); one.evaluate(GAME, 3); two = c.new_page(); two.route('**/fonts.g*/**', lambda r: r.abort()); two.goto(url); ready(two)
            disk = lambda k='starlight-nanny-2': (one.evaluate("k=>{const s=JSON.parse(localStorage[k]);return[s.done,s.coins]}", k))
            far = lambda pg, done, coins, more='': pg.evaluate("([n,c])=>{SN.save.sync&&SN.save.sync();const d=SN.save.d;d.done=n;d.coins=c;" + more + "SN.save.write()}", [done, coins])
            front = lambda pg: (pg.bring_to_front(), pg.evaluate("document.dispatchEvent(new Event('visibilitychange'))"), pg.wait_for_timeout(500))
            far(two, 12, 700, "d.lang='en';d.music=0;"); front(one); say(one.evaluate('SN.screens.open') == 'title' and one.evaluate("SN.lang+document.getElementById('bPlay').textContent") == two.evaluate("'en'+SN.dict['ui.btn.play'][1]"), 'tabs: the title does not take over the language')
            one.tap('#bPlay'); shown(one, 'room'); say(disk() == [12, 700] and disk('starlight-nanny-2b')[0] >= 3 and one.evaluate('SN.save.d.done') == 12, f'tabs: an old tab wrote over a newer game: {disk()}')
            one.tap('#bSet'); shown(one, 'settings'); one.tap('#set-fx'); one.wait_for_timeout(500); say(disk() == [12, 700] and disk('starlight-nanny-2b') == [12, 700], f'tabs: or over its copy: {disk("starlight-nanny-2b")}')
            # the other way round, with the shop open: it closes, and nothing is sold out of the old purse
            one.tap('#bOk'); shown(one, 'room'); one.tap('#b-shop'); shown(one, 'shop'); far(two, 13, 5); one.wait_for_timeout(500); shown(one, 'room'); say(one.evaluate('SN.save.d.coins') == 5, 'tabs: the shop kept the old purse')
            front(two); shown(two, 'title'); two.tap('#bPlay'); shown(two, 'room'); far(one, 14, 60); front(two); say(two.evaluate('[SN.save.d.done,SN.save.d.coins]') == [14, 60] and two.evaluate('SN.screens.open') == 'room', 'tabs: the second tab does not see the first')
            # during a day nothing is disturbed; settings and the evening go into the newest game
            one.bring_to_front(); one.evaluate("SN.flow.card('d2')"); shown(one, 'card'); one.wait_for_timeout(700); one.tap('#bGo'); one.wait_for_function("SN.flow.mode==='play'"); far(two, 20, 1000); one.wait_for_timeout(300); say(one.evaluate('SN.flow.mode') == 'play', 'tabs: a day was broken off')
            one.tap('#bPause'); shown(one, 'pause'); far(two, 21, 1100); one.wait_for_timeout(200); fx = one.evaluate("document.querySelector('#set-fx span').textContent"); one.tap('#set-fx'); one.wait_for_timeout(500); say(one.evaluate('SN.flow.mode') == 'pause' and fx != one.evaluate("document.querySelector('#set-fx span').textContent") and disk() == [21, 1100], f'tabs: a setting on the pause card: {disk()}')
            one.tap('#bResume'); one.wait_for_function("SN.flow.mode==='play'"); one.evaluate("window.onstorage=null;localStorage['starlight-nanny-2']=localStorage['starlight-nanny-2'].replace('\"done\":21','\"done\":22')"); one.evaluate(OVER); shown(one, 'evening')
            q = one.evaluate("JSON.parse(localStorage['starlight-nanny-2'])"); say(q['done'] == 22 and q['coins'] == 1180 and q['days']['d2']['n'] == 2, f"tabs: the evening of an old tab: day {q['done']}, {q['coins']} coins"); one.wait_for_timeout(1500); one.tap('#bNext'); shown(one, 'room')
            for pg in one, two: errs.extend('tabs: ' + e for e in pg.evaluate('SN.test.errors'))
            c.close(); print('play: two tabs')
        if 'lost' in want:
            for f, body in ('js/art/cast.js', None), ('js/places/yacht.art.js', None), ('css/style.css', None), ('js/scene/part1.js', '(function(SN){'), ('js/ui/screens.js', '(function(SN){'):
                for times in 1, 99:
                    c = b.new_context(viewport={'width': 390, 'height': 664}, has_touch=True); pg = c.new_page(); left = [times]
                    def hit(r):
                        left[0] -= 1
                        if left[0] < 0: r.continue_()
                        elif body is None: r.abort()
                        else: r.fulfill(body=body, content_type='text/javascript')
                    pg.route('**/' + f + '*', hit); pg.goto(url); n = f'{f} {"broken off" if body else "lost"} {"once" if times == 1 else "for good"}'; pg.wait_for_timeout(1500)
                    if body and 'part1' in f: say(times == 1 or not pg.evaluate("!!document.getElementById('name')"), n + ': the title waits for scenes'); c.close(); continue
                    if times == 1: say(pg.evaluate("!!(window.SN&&SN.screens&&SN.screens.open==='title')&&!document.getElementById('lost')&&!document.getElementById('name')"), n + ': the game does not start')
                    else:
                        t = pg.evaluate("(document.getElementById('lost')||{innerText:''}).innerText"); say('связь' in t and 'connection' in t, n + ': nobody says so'); left[0] = 0
                        if t: pg.tap('#lost button'); pg.wait_for_function("window.SN&&SN.screens&&SN.screens.open==='title'&&!document.getElementById('lost')", timeout=9000); pg.wait_for_function("document.readyState==='complete'"); pg.wait_for_timeout(100); say(pg.evaluate("sessionStorage.length") == 0, n + ': the mark stays')
                    c.close()
            # the name of the game is there before the game is
            c = b.new_context(viewport={'width': 390, 'height': 664}); pg = c.new_page(); hold = []; pg.route('**/js/main.js*', lambda r: hold.append(r)); pg.goto(url, wait_until='commit'); pg.wait_for_timeout(1500)
            say('Звёздная няня' in pg.evaluate('document.body.innerText'), 'lost: an empty page while the game is on its way'); [r.continue_() for r in hold]; pg.wait_for_function("window.SN&&SN.screens&&SN.screens.open==='title'"); say(not pg.evaluate("!!document.getElementById('name')"), 'lost: the name stays'); c.close(); print('play: lost files')
        if 'small' in want:
            c, pg = page('small')
            def again(n, more=''): pg.evaluate("localStorage.clear()"); pg.reload(); ready(pg); pg.evaluate(GAME, n); pg.evaluate("()=>{const d=SN.save.d;" + more + "SN.save.write()}")
            again(20, "d.half.d20h=1;d.days.d20h={s:1,m:0,h:0,t:60,n:1};delete d.seen[SN.day.get('d20h').scene.post];"); pg.tap('#bPlay'); pg.wait_for_timeout(500); say(pg.evaluate('SN.scene.id===SN.day.get("d20h").scene.post'), 'the scene after day 20 1/2 is lost'); shown(pg, 'room')
            # music comes back
            again(28); play = lambda d: (pg.evaluate("d=>{SN.flow.card(d);SN.flow.play();SN.hud.first=false}", d), pg.wait_for_timeout(400)); play('d29'); was = pg.evaluate('SN.audio.stats().track'); pg.evaluate("()=>{const S=SN.flow.S;delete SN.save.d.seen.s18;SN.emit('scene',{S,id:'s18',done(){}})}"); pg.wait_for_timeout(700)
            say(pg.evaluate('SN.audio.stats().track') != was, 's18 has no music of its own: test another scene'); pg.tap('#bSkip'); pg.wait_for_timeout(300); say(pg.evaluate('[SN.flow.mode,SN.audio.stats().track]') == ['play', was], 'after a scene in play its music stays')
            # thumbs
            finger = "(()=>{const S=SN.flow.S,V=SN.view,cv=document.getElementById('g'),r=cv.getBoundingClientRect(),l=S.items.filter(i=>i.k==='toys'&&!S.q.includes(i));window.EV=(t,id,i,dx=0)=>{const h=SN.sim.hit(S,i);cv.dispatchEvent(new PointerEvent(t,{pointerId:id,pointerType:'touch',clientX:r.left+V.ox+h.x*V.k+dx,clientY:r.top+V.oy+h.y*V.k,bubbles:true}))};window.L=l;return l.length})()"
            for name, js, n in ('two thumbs', "EV('pointerdown',1,L[0]);EV('pointerdown',2,L[1]);EV('pointerup',1,L[0]);EV('pointerup',2,L[1])", 2), ('two thumbs, the second one up first', "EV('pointerdown',1,L[0]);EV('pointerdown',2,L[1]);EV('pointerup',2,L[1]);EV('pointerup',1,L[0])", 2), ('a lost "up"', "EV('pointerdown',1,L[0]);EV('lostpointercapture',1,L[0]);EV('pointerdown',2,L[1]);EV('pointerup',2,L[1])", 1):
                again(1); play('d2'); say(pg.evaluate(finger) >= 2, 'day 2 has no two toys'); pg.evaluate('()=>{' + js + '}'); say(pg.evaluate('SN.flow.S.q.length') == n, f"{name}: {pg.evaluate('SN.flow.S.q.length')} jobs, not {n}")
            # the last two complaints
            again(40, 'd.flags.end=1;'); got = []
            for i in range(3):
                pg.evaluate("i=>{SN.flow.card(SN.day.endless('mansion',i+1,SN.rng('t'+i)));SN.flow.play()}", i); pg.evaluate(OVER); shown(pg, 'evening'); got.append(pg.evaluate("[...document.querySelectorAll('.pin span')].map(e=>(e.textContent.match(/№(\\d+)/)||[])[1]).join()"))
            say(got == ['101', '102', ''], f'complaints on the first three Tuesdays: {got}')
            # out of the album into a memory and back: twice, because the second time its button was dead
            again(12, "for(const f of SN.words.finds[0])d.finds[f]=1;for(const f of SN.words.finds[1])d.finds[f]=1;"); pg.tap('#bPlay'); shown(pg, 'room'); pg.tap('#b-album'); shown(pg, 'album'); pg.tap('#tab-finds'); pg.wait_for_timeout(500)
            for m in 'm1', 'm2':
                if not pg.evaluate("m=>!!document.getElementById('mem-'+m[1])", m): errs.append('no button for ' + m); break
                pg.evaluate("m=>document.getElementById('mem-'+m[1]).click()", m); pg.wait_for_timeout(700); say(pg.evaluate('SN.scene.id') == m, f'{m} does not play'); pg.tap('#bSkip'); pg.wait_for_timeout(600); say(pg.evaluate('[SN.screens.open,SN.flow.mode,SN.save.d.mem[SN.save.d.mem.m2?"m2":"m1"]]') == ['album', 'room', 1], f'after {m}: {pg.evaluate(STATE)}')
            pg.tap('#bBack'); shown(pg, 'room')
            # a word about each present, once; two on the evening of day 36
            again(36, "delete d.seen.gift;d.seen.gift=3;"); pg.tap('#bPlay'); shown(pg, 'room'); said = []
            for _ in range(3): said.append(text0(pg)); pg.tap('#bSet'); shown(pg, 'settings'); pg.tap('#bOk'); shown(pg, 'room')
            say(said == [pg.evaluate("SN.t('gift.jam')"), pg.evaluate("SN.t('gift.notch')"), ''], f'presents: {said}')
            # hasty double taps: Next stops in the room, a price sells one level
            def twice(sel, gap):
                q = pg.locator(sel).bounding_box(); x, y = q['x'] + q['width'] / 2, q['y'] + q['height'] / 2
                pg.evaluate("([x,y,g])=>new Promise(r=>{const hit=()=>{const e=document.elementFromPoint(x,y);if(e)e.click()};hit();setTimeout(()=>{hit();r()},g)})", [x, y, gap]); pg.wait_for_timeout(700)
            for gap in 60, 180, 300:
                again(5, "d.coins=900;"); play('d2'); pg.evaluate(OVER); shown(pg, 'evening'); twice('#bNext', gap); say(pg.evaluate('SN.screens.open') == 'room', f'a double tap on Next ({gap} ms) goes past the room')
                pg.evaluate("document.getElementById('b-shop').click()"); shown(pg, 'shop'); twice('#buy-shoes', gap); say(pg.evaluate('SN.save.d.tools.shoes') == 1, f'a double tap on a price ({gap} ms) buys {pg.evaluate("SN.save.d.tools.shoes")} levels')
            # a slow phone: nothing in play, at once on the pause card, and never an empty canvas
            again(1); play('d2'); w = 'document.getElementById("g").width'; pg.wait_for_timeout(400); a = pg.evaluate(w); pg.evaluate("SN.emit('slow',{level:2})"); pg.wait_for_timeout(700); say(pg.evaluate(w) == a, 'the canvas changed in play'); pg.tap('#bPause'); pg.wait_for_timeout(400); say(pg.evaluate(w) < a or pg.evaluate('SN.view.vw*SN.view.ch*Math.min(devicePixelRatio,3)**2') <= 1.6e6, f'the coarser canvas waits: {a} {pg.evaluate(w)}')
            errs.extend('small: ' + e for e in pg.evaluate('SN.test.errors')); c.close(); print('play: small things')
        b.close()
    if errs: sys.exit('play: FAILED\n  ' + '\n  '.join(dict.fromkeys(errs)))
    print('play: ok')
if __name__ == '__main__': main()
