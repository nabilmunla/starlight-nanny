#!/usr/bin/env python3
"""The whole game as a player meets it: real taps and drags on a real page, at page coordinates.

  flock /tmp/sn3.lock python3 v3/tests/play.py [part ...]          no part: all of them
  ru390 en844 ru1280   title -> opening -> level 1 -> result -> shop -> level 2 -> level 3 -> end -> dedication -> title
  life                 page hidden, phone turned (also with a finger down), pause, restart, home, time out -> no rush, reload
  frantic              60 s of taps, drags, two fingers, turning and hiding at random

Every tap goes to a point found through SN.render.at and SN.render.pick; a thing out of view is dragged into view with a real drag.
What the test hurries is only the clock of the rules: between two taps the rules are stepped by hand (at most 3 s), so that
a level takes half a minute. Any error on the page fails the part."""
import math, os, random, sys, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shots
from playwright.sync_api import sync_playwright

PARTS = {'ru390': ('390x664', 'ru', 2, True), 'en844': ('844x340', 'en', 2, True), 'ru1280': ('1280x800', 'ru', 1, False)}
DED = 'Для <b>Тебя</b> & только'
bad = []

HELP = r'''()=>{const G=window.G={},cv=document.getElementById('g');
  const dust=(S,id)=>{for(const p of S.ppl)if(p.dust&&p.dust.for.type==='f'&&p.dust.for.id===id)return p.who;return null};
  const norm=(S,r)=>{if(!r)return'';if(r.type==='f'){const w=dust(S,r.id);if(w)return'who '+w;if(r.id==='crib')return'who button'}
    if(r.type==='who'&&S.fight){const p=S.ppl.find(p=>p.who===r.id);if(p&&p.fight)return'who '+S.fight.who}return r.type+' '+r.id};
  G.same=(a,b)=>norm(SN.flow.S,a)===norm(SN.flow.S,b);
  /* a browser gives a finger that comes down close beside a button to that button */
  const button=(x,y)=>[[0,-12],[0,12],[-12,0],[12,0],[-12,-12],[12,-12],[-12,12],[12,12]].some(d=>{const e=document.elementFromPoint(x+d[0],y+d[1]);return!!e&&!!e.closest('button')});
  /* a point of the page where a finger hits this thing, or where the thing is, if there is none */
  G.spot=ref=>{const S=SN.flow.S,V=SN.cam,R=SN.render,p=R.at(S,ref),b=cv.getBoundingClientRect(),want=norm(S,ref);if(!p)return null;
    const X=(p[0]-V.x)*V.k+V.ox,Y=(p[1]-V.y)*V.k+V.oy,o=ref.type==='f'&&SN.house.byId[ref.id],mid=o?o.h/2+6:ref.type==='item'?9:26;
    for(const dy of[mid,mid+14,mid-14,8,0,mid+30,46,-12,66,88])for(const dx of[0,-14,14,-30,30,-50,50]){const x=X+dx*V.k,y=Y+dy*V.k;
      if(x<3||y<3||x>V.vw-3||y>V.play-3||document.elementFromPoint(x+b.left,y+b.top)!==cv||button(x+b.left,y+b.top)||R.arrow(x,y))continue;const r=R.pick(S,x,y);if(r&&norm(S,r)===want)return{x:x+b.left,y:y+b.top}}
    return{off:[X,Y],vw:V.vw,play:V.play}};
  G.next=()=>{const S=SN.flow.S;if(!S||SN.flow.mode!=='play'||S.q.filter(r=>!r.auto).length>=3)return null;return SN.sim.hint(S)};
  /* the clock of the rules goes on until she has less than two things to do */
  G.on=max=>{const S=SN.flow.S;for(let t=0;t<max&&S&&S.phase==='play'&&SN.flow.mode==='play';t+=.05){SN.sim.step(S,.05);SN.fx.step(.05);if(t>.4&&S.q.filter(r=>!r.auto).length+(S.n.job?1:0)<2&&G.next())break}};
  G.colours=()=>{const t=document.createElement('canvas');t.width=60;t.height=40;const y=t.getContext('2d',{willReadFrequently:true});y.drawImage(cv,0,0,60,40);const d=y.getImageData(0,0,60,40).data,s=new Set();for(let i=0;i<d.length;i+=4)s.add(d[i]>>4<<8|d[i+1]>>4<<4|d[i+2]>>4);return s.size};
  /* buttons of the card: all inside the window (a long card may scroll) and big enough for a thumb */
  G.card=()=>{for(const a of document.getAnimations())if(a.effect.getComputedTiming().iterations===1)a.finish();const out=[];for(const e of document.querySelectorAll('#screen button,#screen a')){const r=e.getBoundingClientRect();if(!r.width)continue;
    if(r.height<47.5||r.width<47.5)out.push('small '+Math.round(r.width)+'x'+Math.round(r.height)+' "'+e.textContent+'"');if(r.left<-1||r.right>innerWidth+1)out.push('outside "'+e.textContent+'"');
    if(e.scrollWidth>e.clientWidth+2&&!e.classList.contains('play'))out.push('cut off "'+e.textContent+'"')}return out}}'''

class Run:
    def __init__(s, b, url, name, size, lang, dpr, touch, errs, init=None):
        w, h = map(int, size.split('x')); s.name, s.finger, s.errs, s.lang = name, touch, errs, lang
        s.ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr, has_touch=touch)
        s.pg = s.ctx.new_page(); s.js = s.pg.evaluate; s.taps = s.miss = s.drags = s.lost = 0
        s.pg.on('pageerror', lambda e: errs.append(f'{name}: page: {e}'))
        s.pg.on('console', lambda m: errs.append(f'{name}: console: {m.text}') if m.type == 'error' else None)
        if init: s.pg.add_init_script(init)
        s.url = url + '?lang=' + lang
        s.pg.goto(s.url); s.ready(); s.cdp = s.ctx.new_cdp_session(s.pg)

    def ready(s):
        s.pg.wait_for_function('window.SN&&SN.test&&SN.test.ready', timeout=20000); s.js('async()=>{SN.test.calmly=true;await SN.test.ready}'); s.js(HELP)

    def ok(s, c, text):
        if not c: bad.append(f'{s.name}: {text}'); print('FAIL ', s.name, text, flush=True)
        return c

    def sleep(s, ms): s.pg.wait_for_timeout(ms)
    mode = property(lambda s: s.js('SN.flow.mode'))
    screen = property(lambda s: s.js('SN.screens.open'))

    def wait(s, expr, ms=12000):
        try: s.pg.wait_for_function(expr, timeout=ms); return True
        except Exception: return s.ok(False, f'waited in vain for {expr}; mode {s.mode}, card {s.screen}')

    # ---------- fingers ----------
    def tap(s, x, y):
        s.pg.touchscreen.tap(x, y) if s.finger else s.pg.mouse.click(x, y)
    def touch(s, kind, *pts): s.cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': q[0], 'y': q[1], 'id': i} for i, q in enumerate(pts)]})
    def drag(s, a, z, rest=True, steps=8):
        if s.finger:
            s.touch('touchStart', a)
            for i in range(1, steps + 1): s.touch('touchMove', (a[0] + (z[0] - a[0]) * i / steps, a[1] + (z[1] - a[1]) * i / steps))
            if rest: s.sleep(90)
            s.touch('touchEnd')
        else:
            s.pg.mouse.move(*a); s.pg.mouse.down(); s.pg.mouse.move(*z, steps=steps)
            if rest: s.sleep(90)
            s.pg.mouse.up()

    def button(s, sel, what=''):
        """a real tap in the middle of a button of the page"""
        s.sleep(260)   # a card ignores taps in its first 220 ms
        e = s.pg.locator(sel).first
        try: e.wait_for(state='visible', timeout=8000)
        except Exception: return s.ok(False, f'no button {sel} {what}; card {s.screen}')
        e.scroll_into_view_if_needed(); s.js("()=>{for(const a of document.getAnimations())if(a.effect.getComputedTiming().iterations===1)a.finish()}")
        r = e.bounding_box(); s.tap(r['x'] + r['width'] / 2, r['y'] + r['height'] / 2); return True

    def card(s, name):
        if not s.wait(f"SN.screens.open==='{name}'"): return False
        s.sleep(120)
        for e in s.js('G.card()'): s.ok(False, f'card {name}: {e}')
        return True

    def hit(s, ref):
        """brings a thing into view by dragging and taps it; true if the tap meant it"""
        for i in range(5):
            q = s.js('r=>G.spot(r)', ref)
            if q is None: return False
            if 'x' in q: break
            if i == 4: break
            X, Y = q['off']; vw, play = q['vw'], q['play']
            dx = max(-vw * .6, min(vw * .6, vw / 2 - X)); dy = max(-play * .6, min(play * .6, play * .52 - Y))
            # a drag begins on the house, not on a button of the hint that lies there
            a = (vw / 2 - dx / 2, play * .52 - dy / 2); a = (a[0] + s.js('p=>[0,60,-60,120,-120].find(d=>document.elementFromPoint(p[0]+d,p[1])===document.getElementById("g"))||0', a), a[1]); s.drags += 1; s.drag(a, (a[0] + dx, a[1] + dy)); s.sleep(40)
        if 'x' not in q: s.lost += 1; return False
        s.js('()=>{SN.test.last=null}'); s.tap(q['x'], q['y']); s.taps += 1
        got = s.js('r=>!!SN.test.last&&G.same(SN.test.last,r)', ref)
        if not got: s.miss += 1
        return got

    def play(s, level, extra=None):
        """plays the level that runs, with real taps, to its result"""
        if not s.wait("SN.flow.mode==='play'"): return
        s.ok(s.js('SN.flow.S.id') == level, f'{level} expected, {s.js("SN.flow.S.id")} runs')
        s.sleep(500); s.ok(s.js('G.colours()') > 60, f'{level}: the house is not drawn')
        for i in range(700):
            st = s.js("()=>[SN.flow.mode,SN.flow.S.phase]")
            if st[0] != 'play': break
            ref = s.js('G.next()')
            if ref: s.hit(ref)
            if extra and i == 3: extra(s)
            s.js('max=>G.on(max)', 3 if ref else 1); s.sleep(25)
        s.wait("SN.flow.mode!=='end'")
        r = s.js('({phase:SN.flow.S.phase,clock:SN.flow.S.clock,left:SN.flow.S.left,made:SN.flow.S.made,caught:SN.flow.S.stats.caught})')
        s.ok(r['phase'] == 'won', f'{level} not won: {r}, mode {s.mode}')
        print(f'      {s.name} {level}: {r["phase"]} at {r["clock"]:.0f} s, mischief {r["made"]}, caught {r["caught"]}', flush=True)

    def finish(s, level):
        """the quick way to the end of a level, for the tests of what comes after"""
        s.js('''()=>{const S=SN.flow.S;for(let i=0;i<20000&&S.phase==='play';i++){SN.sim.step(S,.05);if(!S.q.length&&!S.n.job){const h=SN.sim.hint(S);if(h)SN.sim.tap(S,h)}}}''')
        s.wait("SN.screens.open==='result'||SN.screens.open==='over'")

    def story(s, n):
        for i in range(n):
            if not s.card('story'): return
            s.button('#screen .foot button.big', 'next in the story')

    def done(s):
        for e in s.js('SN.test.errors'): s.errs.append(f'{s.name}: game: {e}')
        s.ok(s.js('scrollX===0&&scrollY===0&&visualViewport.scale===1'), 'the page itself has moved')
        s.ctx.close()


def whole(r):
    """title to dedication with fingers only"""
    s = r
    v2 = s.js('d=>{const v=JSON.stringify({v:2,ded:d});localStorage.setItem("starlight-nanny-2",v);return v}', DED); s.pg.reload(); s.ready()
    s.card('title'); s.ok(s.js('document.documentElement.lang') == s.lang, 'wrong language')
    s.button('#screen .btn.play', 'play'); s.story(3); s.card('level')
    s.ok(s.js('SN.flow.S.id') == 'l1', 'the game does not begin with level 1'); s.button('#screen .foot button.big', 'start')
    def extras(s):
        """the broom and the pause, once, by hand"""
        for _ in range(3):
            ref = s.js('G.next()')
            if ref: s.hit(ref)
        if s.js('SN.flow.S.q.length') >= 2:
            s.button('.clear', 'broom'); s.ok(s.js('SN.flow.S.q.filter(r=>!r.auto).length') == 0, 'the broom does not clear the list')
        s.button('.menu', 'menu'); s.card('pause'); t = s.js('SN.flow.S.t'); s.sleep(700); s.ok(s.js('SN.flow.S.t') == t, 'time runs in the pause')
        s.button('#screen .foot button.big', 'resume'); s.sleep(400); s.ok(s.mode == 'play' and s.js('SN.flow.S.t') > t, 'resume does not resume')
    s.play('l1', extras)
    for level, nxt, cards in (('l1', 'l2', 1), ('l2', 'l3', 1)):
        if not s.card('result'): return
        s.ok(s.js('l=>!!SN.save.d.lv[l]', level), f'{level} is not saved')
        s.button('#screen .foot button.big', 'next'); s.card('shop')
        money = s.js('SN.save.d.coins')
        if s.js("!!document.querySelector('#screen .btn.price:not([disabled])')"):
            s.button('#screen .btn.price:not([disabled])', 'buy'); s.sleep(300)
            s.ok(s.js('SN.save.d.coins') < money, 'buying costs nothing'); print(f'      {s.name} shop: {money} coins, now {s.js("SN.save.d.coins")}, has {s.js("Object.keys(SN.save.d.up).filter(k=>SN.save.d.up[k])")}')
        else: s.ok(level != 'l1', f'nothing to buy after level 1 with {money} coins')
        s.button('#screen .foot button.big', 'leave the shop'); s.story(cards); s.card('level')
        s.ok(s.js('SN.flow.S.id') == nxt, f'after {level} comes {s.js("SN.flow.S.id")}'); s.button('#screen .foot button.big', 'start'); s.play(nxt)
    if not s.card('result'): return
    s.button('#screen .foot button.big', 'next'); s.story(2)
    if s.card('ded'):
        s.ok(s.js("(document.querySelector('.c-ded .hand')||{}).textContent") == DED, 'the dedication does not show the words as they are')
        s.ok(s.js("!document.querySelector('.c-ded b b,.c-ded .hand *')"), 'the words became HTML')
        s.sleep(2100); s.button('#screen .foot button.big', 'after the dedication')
        s.card('title'); s.ok(s.js('localStorage.getItem("starlight-nanny-2")') == v2, "version 2's save was changed")
        s.ok(s.js('Object.keys(SN.save.d.lv).join()') == 'l1,l2,l3', 'three levels are not saved')
    print(f'      {s.name}: {s.taps} taps on things, {s.miss} meant something else, {s.drags} drags, {s.lost} times a thing could not be brought under the finger')
    s.ok(s.miss <= max(3, s.taps * .06), f'{s.miss} of {s.taps} taps hit the wrong thing')
    s.ok(s.lost <= 2, f'{s.lost} times a thing could not be reached by dragging')


HIDE = "h=>{Object.defineProperty(document,'hidden',{value:h,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}"

def life(s):
    s.card('title'); s.button('#screen .btn.play'); s.button('#screen .skip'); s.card('level'); s.button('#screen .foot button.big'); s.wait("SN.flow.mode==='play'"); s.sleep(400)
    for _ in range(3):
        ref = s.js('G.next()')
        if ref: s.hit(ref)
    # the page goes away in the middle
    s.js(HIDE, True); s.sleep(100); s.ok(s.mode == 'pause', f'hidden: mode {s.mode}'); t = s.js('SN.flow.S.t'); s.sleep(1200); s.ok(s.js('SN.flow.S.t') == t, 'the game goes on while hidden')
    s.js(HIDE, False); s.sleep(300); s.ok(s.mode == 'pause' and s.screen == 'pause', 'back again, there is no pause card')
    s.button('#screen .foot button.big'); s.sleep(400); s.ok(s.mode == 'play' and s.js('SN.flow.S.t') > t, 'does not go on after the pause')
    # the phone is turned, and back, the second time with a finger on the glass
    q0 = s.js('[SN.flow.S.q.length,SN.flow.S.left]')
    for n, (w, h) in enumerate(((664, 390), (390, 664), (844, 340), (390, 664))):
        if n % 2: s.touch('touchStart', (100, 200)); s.touch('touchMove', (140, 230))
        s.pg.set_viewport_size({'width': w, 'height': h}); s.sleep(120); early = s.js('G.colours()'); s.sleep(900)
        if n % 2: s.touch('touchEnd')
        s.ok(early > 60 and s.js('G.colours()') > 60, f'turned to {w}x{h}: an empty picture ({early})')
        s.ok(s.js('SN.cam.vw') == w, f'turned to {w}x{h}: the picture is {s.js("SN.cam.vw")} wide')
        if s.mode == 'pause': s.button('#screen .foot button.big'); s.sleep(300)
        s.ok(s.mode == 'play', f'turned to {w}x{h}: mode {s.mode}')
        ref = s.js('G.next()')
        if ref: s.ok(s.hit(ref) or s.hit(s.js('G.next()') or ref), f'turned to {w}x{h}: a tap does not hit')
        s.js('G.on(2)')
    print(f'      life: turned four times, queue and counter {q0} -> {s.js("[SN.flow.S.q.length,SN.flow.S.left]")}')
    # pause: settings and back, restart, home
    s.button('.menu'); s.card('pause'); s.button('#screen .foot .pair button:nth-child(1)'); s.card('settings'); s.button('#screen .foot button.big'); s.card('pause')
    s.button('#screen .foot > button:not(.big)', 'restart'); s.card('level'); s.button('#screen .foot button.big'); s.wait("SN.flow.mode==='play'"); s.ok(s.js('SN.flow.S.t') < 1.5, 'restart does not restart')
    s.button('.menu'); s.card('pause'); s.button('#screen .foot .pair button:nth-child(2)'); s.card('title'); s.ok(s.mode == 'title', 'home does not lead home')
    # time out, then no rush
    s.button('#screen .btn.play'); s.card('level'); s.button('#screen .foot button.big'); s.wait("SN.flow.mode==='play'")
    s.js('()=>{SN.flow.S.clock=SN.flow.S.limit-12}'); s.sleep(500); s.ok(s.js("!!document.querySelector('.cap.late')"), 'no warning before the limit')
    s.js('()=>{SN.flow.S.clock=SN.flow.S.limit-.3}'); coins = s.js('SN.save.d.coins')
    if s.card('over'):
        s.ok(s.js('SN.save.d.coins') == coins and not s.js('SN.save.d.lv.l1'), 'a lost level is counted')
        s.button('#screen .foot button:not(.big)', 'no rush'); s.card('level'); s.button('#screen .foot button.big'); s.wait("SN.flow.mode==='play'")
        s.ok(s.js('SN.flow.S.easy') == 1 and s.js('SN.save.d.easy') == 1, 'no rush is not on')
        s.js('()=>{SN.flow.S.clock=SN.flow.S.limit+100}'); s.sleep(900); s.ok(s.mode == 'play' and s.js('SN.flow.S.phase') == 'play', 'with no rush the level is still lost')
        s.ok(not s.js("!!document.querySelector('.cap.late')"), 'with no rush the clock still warns')
    # reload keeps the progress
    s.js('()=>{SN.flow.S.clock=20}'); s.finish('l1'); s.card('result'); s.button('#screen .foot button.big'); s.card('shop'); s.button('#screen .btn.price:not([disabled])'); s.sleep(300)
    kept = s.js('JSON.stringify([SN.save.d.lv,SN.save.d.coins,SN.save.d.up,SN.save.d.easy,SN.save.d.seen.open])')
    s.pg.reload(); s.ready()
    s.ok(s.js('JSON.stringify([SN.save.d.lv,SN.save.d.coins,SN.save.d.up,SN.save.d.easy,SN.save.d.seen.open])') == kept, 'the save changed in a reload')
    s.card('title'); s.button('#screen .btn.play'); s.card('story'); s.button('#screen .foot button.big'); s.card('level'); s.ok(s.js('SN.flow.S.id') == 'l2', 'after a reload Play does not lead to level 2')
    s.button('#screen .foot button.big'); s.wait("SN.flow.mode==='play'")
    s.ok(s.js('SN.flow.S.up.shoes+SN.flow.S.up.mop+SN.flow.S.up.wash+SN.flow.S.up.coffee') >= 1, 'what was bought does not come along')
    # a reload in the middle of a level: back to the title, nothing lost
    s.sleep(600); s.pg.reload(); s.ready(); s.card('title'); s.ok(s.js('!!SN.save.d.lv.l1'), 'a reload in play loses the progress')
    s.button('#screen .btn.play'); s.card('level'); s.ok(s.js('SN.flow.S.id') == 'l2', 'Play after that')
    # the list of levels and the language
    s.pg.reload(); s.ready(); s.card('title'); s.button('#screen .links button:nth-child(1)', 'levels'); s.card('levels')
    s.ok(s.js("[...document.querySelectorAll('.btn.lvl')].map(e=>e.disabled?0:1).join('')") == '110', 'which levels are open'); s.button('#screen .foot button.big')


def frantic(s, seconds=60):
    """a small child and a cat at once"""
    R = random.Random(7)
    s.js("()=>{for(const k of['open','mid2','mid3'])SN.save.d.seen[k]=1;SN.test.level('l3',{seed:5})}")
    end = time.time() + seconds; n = {'tap': 0, 'drag': 0, 'two': 0, 'other': 0}; back = time.time() + 8; queued = 0
    while time.time() < end:
        w, h = s.pg.viewport_size['width'], s.pg.viewport_size['height']
        pt = lambda: (R.uniform(1, w - 1), R.uniform(1, h - 1))
        k = R.random()
        try:
            if k < .55: s.tap(*pt()); n['tap'] += 1
            elif k < .62: p = pt(); s.tap(*p); s.tap(*p); n['tap'] += 2
            elif k < .82: s.drag(pt(), pt(), rest=R.random() < .3, steps=R.randint(1, 6)); n['drag'] += 1
            elif k < .92:
                a, b, c, d = pt(), pt(), pt(), pt(); s.touch('touchStart', a); s.touch('touchStart', a, b)
                for i in range(1, 5): s.touch('touchMove', (a[0] + (c[0] - a[0]) * i / 4, a[1] + (c[1] - a[1]) * i / 4), (b[0] + (d[0] - b[0]) * i / 4, b[1] + (d[1] - b[1]) * i / 4))
                s.touch('touchCancel' if R.random() < .3 else 'touchEnd'); n['two'] += 1
            elif k < .94: s.js(HIDE, True); s.sleep(60); s.js(HIDE, False); n['other'] += 1
            elif k < .945: s.pg.set_viewport_size({'width': h, 'height': w}); n['other'] += 1
            elif k < .965: s.pg.keyboard.press(R.choice(['Escape', 'Enter', 'Tab', ' '])); n['other'] += 1
            elif k < .985: s.pg.mouse.wheel(R.uniform(-200, 200), R.uniform(-400, 400)); n['other'] += 1
            else: s.js('G.on(6)')
            queued = max(queued, s.js('SN.flow.S?SN.flow.S.q.length:0'))
        except Exception as e: s.ok(False, f'the page does not answer: {e}'); break
        if time.time() > back:   # back into the thick of it
            back = time.time() + 8; s.js("R=>{SN.screens.hide();SN.test.level(['l1','l2','l3'][R],{seed:R+2})}", R.randrange(3))
    s.pg.set_viewport_size({'width': 390, 'height': 664}); s.sleep(900)
    print(f'      frantic: {n}, longest list {queued}, mode {s.mode}, card {s.screen}')
    s.ok(s.mode in ('play', 'pause', 'title', 'card'), f'mode {s.mode}')
    s.js("()=>{SN.screens.hide();SN.test.level('l2',{seed:2})}"); s.sleep(500)
    ref = s.js('G.next()'); s.ok(ref and s.hit(ref), 'after all that a tap does nothing')
    s.ok(s.js('(S=>Number.isFinite(S.n.x+S.n.y+S.clock+S.score))(SN.flow.S)') and s.js('G.colours()') > 60, 'something is broken')


def main():
    want = sys.argv[1:] or list(PARTS) + ['life', 'frantic']
    with sync_playwright() as p:
        url = shots.serve()
        for part in want:
            errs = []; t = time.time(); b = shots.launch(p); before = len(bad)
            try:
                if part in PARTS: r = Run(b, url, part, *PARTS[part], errs); whole(r)
                elif part == 'life': r = Run(b, url, part, '390x664', 'ru', 2, True, errs); life(r)
                elif part == 'frantic':
                    r = Run(b, url, part, '390x664', 'ru', 2, True, errs, init="addEventListener('click',e=>{if(e.target.closest&&e.target.closest('a'))e.preventDefault()},true)"); frantic(r)
                else: sys.exit('play: no part ' + part)
                r.done()
            except Exception as e:
                import traceback; traceback.print_exc(); bad.append(f'{part}: the test broke: {e}')
            finally: b.close()
            for e in dict.fromkeys(errs): bad.append(e); print('FAIL ', e)
            print(f'play {part}: {"ok" if len(bad) == before else "FAILED"} in {time.time() - t:.0f} s', flush=True)
    if bad: sys.exit('play: FAILED\n  ' + '\n  '.join(dict.fromkeys(bad)))
    print('play: ok')

if __name__ == '__main__': main()
