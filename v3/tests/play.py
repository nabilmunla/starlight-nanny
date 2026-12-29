#!/usr/bin/env python3
"""The whole game as a player meets it: real taps and drags on a real page, at page coordinates.

  flock /tmp/sn3.lock python3 v3/tests/play.py [part ...]          no part: all of them
  first                390x664: title -> opening -> level 1 -> result -> shop -> level 2 -> level 3 -> level 4 -> level 5, from nothing
  later                390x664: level 6 -> ... -> level 10 -> closing cards -> present -> invitation -> the way to the penthouse -> its opening
  pent pent2           390x664: level 11 (from a save that ends with level 10) -> ... -> 15; 16 -> ... -> 20 -> closing cards -> present -> the way to the chalet
  chal chal2           390x664: level 21 (from a save that ends with level 20) -> ... -> 25; 26 -> ... -> 30 -> closing cards -> present -> the way to the court
  court court2         390x664: level 31 (from a save that ends with level 30) -> ... -> 35; 36 -> ... -> 40 -> present -> finale -> invitation -> the way to the steamer -> its opening
  steam steam2         390x664: level 41 (from a save that ends with level 40) -> ... -> 45; 46 -> ... -> 50 -> closing cards -> present -> to be continued; the finale once more
  en844 ru1280         levels of all houses on a phone lying down and on a computer
  small                two of each later house at 375x553
  save                 a save of the first release: everything is there, "Play" leads to level 4, the dedication lies with the houses
  moved                a save of the first ten levels: everything is there, a new house is open; from house to house and back; a line that breaks
  moved2               a save of the first twenty levels: the same into the chalet
  moved3               a save of the first thirty levels: the same into the court; guests who do not come; the finale waits for her
  moved4               a finished game of forty levels: the same onto the steamer; the finale stays; another stage of her world
  life                 page hidden, phone turned (also with a finger down), pause, restart, home, time out -> no rush, reload
  frantic              60 s of taps, drags, two fingers, turning and hiding at random

Every tap goes to a point found through SN.render.at and SN.render.pick; a thing out of view is dragged into view with a real drag.
What the test hurries is only the clock of the rules: between two taps the rules are stepped by hand (at most 3 s), so that
a level takes half a minute. Every tap that meant something else is told: what was wanted, what was hit, the camera, and a picture
in /tmp/sn3/miss. Any error on the page fails the part."""
import json, math, os, random, sys, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shots
from playwright.sync_api import sync_playwright

# part: size, language, density, fingers, its runs of levels, from nothing
PARTS = {'first': ('390x664', 'ru', 2, True, [(1, 5)]), 'later': ('390x664', 'ru', 2, True, [(6, 10)]),
         'pent': ('390x664', 'ru', 2, True, [(11, 15)]), 'pent2': ('390x664', 'ru', 2, True, [(16, 20)]),
         'chal': ('390x664', 'ru', 2, True, [(21, 25)]), 'chal2': ('390x664', 'ru', 2, True, [(26, 30)]),
         'en844': ('844x340', 'en', 2, True, [(5, 5), (7, 7), (9, 9), (12, 12), (17, 17), (23, 23), (28, 28), (33, 33), (38, 38), (43, 43), (47, 47), (48, 48)]), 'ru1280': ('1280x800', 'ru', 1, False, [(6, 6), (8, 8), (10, 10), (13, 13), (20, 20), (26, 26), (30, 30), (35, 35), (40, 40), (45, 45), (50, 50)]),
         'small': ('375x553', 'ru', 2, True, [(14, 14), (18, 18), (24, 24), (29, 29), (34, 34), (39, 39), (42, 42), (46, 46), (49, 49)]),
         'court': ('390x664', 'ru', 2, True, [(31, 35)]), 'court2': ('390x664', 'ru', 2, True, [(36, 40)]),
         'steam': ('390x664', 'ru', 2, True, [(41, 45)]), 'steam2': ('390x664', 'ru', 2, True, [(46, 50)])}
DED = 'Для <b>Тебя</b> & только'
# written by the page of the first release itself: three levels won and paid for, two things bought, the dedication seen, every setting changed
FIRST = '{"v":1,"lang":null,"music":0,"fx":1,"easy":1,"glow":"blue","ded":"For a test & <b>nobody</b>","coins":350,"up":{"shoes":1,"mop":1,"wash":0,"coffee":0},"lv":{"l1":{"t":73.33339999999752,"star":1,"n":1},"l2":{"t":151.95480000000208,"star":1,"n":1},"l3":{"t":198.95000000001684,"star":1,"n":1}},"seen":{"open":1,"h1":1,"h3":1,"h4":1,"mid2":1,"h5":1,"h6":1,"h8":1,"h7":1,"mid3":1,"h9":1,"h11":1,"h10":1,"end":1}}'
# written by the page that had ten levels, played from the first to the last card of its house
TENTH = '{"v":1,"lang":null,"music":1,"fx":1,"easy":0,"glow":"red","ded":"","coins":659,"up":{"shoes":2,"mop":1,"wash":1,"coffee":1,"vac":1,"hands":1,"cook":1,"warm":1,"bag":1,"cookies":0,"robot":0},"lv":{"l1":{"t":55.266699999998856,"star":1,"n":1},"l2":{"t":133.9271999999963,"star":1,"n":1},"l3":{"t":164.39200000000818,"star":1,"n":1},"l4":{"t":83.95399999999566,"star":1,"n":1},"l5":{"t":123.19169999999325,"star":1,"n":1},"l6":{"t":117.72879999999152,"star":1,"n":1},"l7":{"t":121.39539999999108,"star":1,"n":1},"l8":{"t":101.08979999999578,"star":1,"n":1},"l9":{"t":126.54999999999296,"star":1,"n":1},"l10":{"t":164.99070000000555,"star":1,"n":1}},"seen":{"open":1,"h1":1,"h3":1,"h4":1,"mid2":1,"h5":1,"h6":1,"h8":1,"h7":1,"mid3":1,"h9":1,"h11":1,"h10":1,"s4":1,"h-sand":1,"s5":1,"h-dog":1,"s6":1,"h-seek":1,"s7":1,"h-photo":1,"s8":1,"h-tantrum":1,"s9":1,"h-roof":1,"s10":1,"h-bell":1,"h-cake":1,"gift-villa":1,"w-mimosa":1},"last":"l10","wear":{"apron":"mimosa","band":"yellow"}}'
# written by the page that had twenty levels
TWENTIETH = '{"v":1,"lang":null,"music":1,"fx":1,"easy":0,"glow":"red","ded":"","coins":677,"up":{"shoes":2,"mop":2,"wash":2,"coffee":2,"vac":2,"hands":2,"cook":1,"warm":1,"bag":1,"cookies":1,"robot":0},"lv":{"l1":{"t":55.2,"star":1,"n":1},"l2":{"t":133.9,"star":1,"n":1},"l3":{"t":164.3,"star":1,"n":1},"l4":{"t":83.9,"star":1,"n":1},"l5":{"t":123.1,"star":1,"n":1},"l6":{"t":117.7,"star":1,"n":1},"l7":{"t":121.3,"star":1,"n":1},"l8":{"t":101.0,"star":1,"n":1},"l9":{"t":126.5,"star":1,"n":1},"l10":{"t":164.9,"star":1,"n":1},"l11":{"t":96.5,"star":1,"n":1},"l12":{"t":97.9,"star":1,"n":1},"l13":{"t":135.0,"star":1,"n":1},"l14":{"t":80.9,"star":1,"n":1},"l15":{"t":138.0,"star":1,"n":1},"l16":{"t":69.1,"star":1,"n":1},"l17":{"t":129.9,"star":1,"n":1},"l18":{"t":118.5,"star":1,"n":1},"l19":{"t":75.2,"star":1,"n":1},"l20":{"t":133.7,"star":1,"n":1}},"seen":{"open":1,"h1":1,"h3":1,"h4":1,"mid2":1,"h5":1,"h6":1,"h8":1,"h7":1,"mid3":1,"h9":1,"h11":1,"h10":1,"s4":1,"h-sand":1,"s5":1,"h-dog":1,"s6":1,"h-seek":1,"s7":1,"h-photo":1,"s8":1,"h-tantrum":1,"s9":1,"h-roof":1,"s10":1,"h-bell":1,"h-cake":1,"gift-villa":1,"w-mimosa":1,"o2":1,"h2":1,"h-twins":1,"s12":1,"h-bird":1,"s13":1,"h-dress":1,"s14":1,"h-phone":1,"s15":1,"h-song":1,"s16":1,"s17":1,"s18":1,"h-foam":1,"s19":1,"s20":1,"gift-penthouse":1,"w-stars":1},"last":"l20","wear":{"apron":"stars","band":"yellow"}}'
# written by the page that had thirty levels
THIRTIETH = '{"v":1,"lang":null,"music":1,"fx":1,"easy":0,"glow":"red","ded":"","coins":1274,"up":{"shoes":3,"mop":2,"wash":2,"coffee":2,"vac":2,"hands":2,"cook":1,"warm":1,"bag":1,"cookies":1,"robot":1},"lv":{"l1":{"t":55.2,"star":1,"n":1},"l2":{"t":133.9,"star":1,"n":1},"l3":{"t":164.3,"star":1,"n":1},"l4":{"t":83.9,"star":1,"n":1},"l5":{"t":123.1,"star":1,"n":1},"l6":{"t":117.7,"star":1,"n":1},"l7":{"t":121.3,"star":1,"n":1},"l8":{"t":101,"star":1,"n":1},"l9":{"t":126.5,"star":1,"n":1},"l10":{"t":164.9,"star":1,"n":1},"l11":{"t":96.5,"star":1,"n":1},"l12":{"t":97.9,"star":1,"n":1},"l13":{"t":135,"star":1,"n":1},"l14":{"t":80.9,"star":1,"n":1},"l15":{"t":138,"star":1,"n":1},"l16":{"t":69.1,"star":1,"n":1},"l17":{"t":129.9,"star":1,"n":1},"l18":{"t":118.5,"star":1,"n":1},"l19":{"t":75.2,"star":1,"n":1},"l20":{"t":133.7,"star":1,"n":1},"l21":{"t":68.1684999999977,"star":1,"n":1},"l22":{"t":98.76099999999511,"star":1,"n":1},"l23":{"t":112.04439999999431,"star":1,"n":1},"l24":{"t":54.261099999999004,"star":1,"n":1},"l25":{"t":107.39559999999457,"star":1,"n":1},"l26":{"t":104.67859999999389,"star":1,"n":1},"l27":{"t":43.744999999999834,"star":1,"n":1},"l28":{"t":90.41059999999626,"star":1,"n":1},"l29":{"t":133.71139999999505,"star":1,"n":1},"l30":{"t":82.09369999999515,"star":1,"n":1}},"seen":{"open":1,"h1":1,"h3":1,"h4":1,"mid2":1,"h5":1,"h6":1,"h8":1,"h7":1,"mid3":1,"h9":1,"h11":1,"h10":1,"s4":1,"h-sand":1,"s5":1,"h-dog":1,"s6":1,"h-seek":1,"s7":1,"h-photo":1,"s8":1,"h-tantrum":1,"s9":1,"h-roof":1,"s10":1,"h-bell":1,"h-cake":1,"gift-villa":1,"w-mimosa":1,"o2":1,"h2":1,"h-twins":1,"s12":1,"h-bird":1,"s13":1,"h-dress":1,"s14":1,"h-phone":1,"s15":1,"h-song":1,"s16":1,"s17":1,"s18":1,"h-foam":1,"s19":1,"s20":1,"gift-penthouse":1,"w-stars":1,"o3":1,"h-snow":1,"s22":1,"h-log":1,"s23":1,"h-shake":1,"h-bowl":1,"s24":1,"h-tea":1,"s25":1,"s26":1,"h-fuse":1,"s27":1,"h-trim":1,"s28":1,"h-sleep":1,"s29":1,"s30":1,"gift-chalet":1,"w-knit":1},"last":"l30","wear":{"apron":"knit","band":"yellow"}}'
MISS = '/tmp/sn3/miss'
bad = []

HELP = r'''()=>{const G=window.G={},cv=document.getElementById('g');
  const dust=(S,id)=>{for(const p of S.ppl)if(p.dust&&p.dust.for.type==='f'&&p.dust.for.id===id)return p.who;return null};
  const norm=(S,r)=>{if(!r)return'';if(r.type==='f'){const w=dust(S,r.id);if(w)return'who '+w;const b=S.babies.find(b=>b.crib===r.id);if(b)return'who '+b.id}
    if(r.type==='who'&&S.fight){const p=S.ppl.find(p=>p.who===r.id);if(p&&p.fight)return'who '+S.fight.who}return r.type+' '+r.id};
  G.same=(a,b)=>norm(SN.flow.S,a)===norm(SN.flow.S,b);
  /* a browser gives a finger that comes down close beside a button to that button */
  const button=(x,y)=>[[0,-12],[0,12],[-12,0],[12,0],[-12,-12],[12,-12],[-12,12],[12,12]].some(d=>{const e=document.elementFromPoint(x+d[0],y+d[1]);return!!e&&!!e.closest('button')});
  /* a point of the page where a finger hits this thing, also if it trembles; if there is none, one on the very edge; else where the thing is */
  G.spot=ref=>{const S=SN.flow.S,V=SN.cam,R=SN.render,p=R.at(S,ref),b=cv.getBoundingClientRect(),want=norm(S,ref);if(!p)return null;
    const X=(p[0]-V.x)*V.k+V.ox,Y=(p[1]-V.y)*V.k+V.oy,o=ref.type==='f'&&SN.house.byId[ref.id],mid=o?o.kind==='door'?44:(o.h-(o.z||0))/2+6:ref.type==='item'?9:26;
    for(const sure of[1,0])for(const dy of[mid,mid+14,mid-14,8,0,mid+30,46,-12,66,88])for(const dx of[0,-14,14,-30,30,-50,50]){const x=X+dx*V.k,y=Y+dy*V.k;
      if(x<3||y<3||x>V.vw-3||y>V.play-3||document.elementFromPoint(x+b.left,y+b.top)!==cv||button(x+b.left,y+b.top)||R.arrow(x,y)||SN.hud.aim(x,y))continue;const r=R.pick(S,x,y);if(r&&norm(S,r)===want&&(!sure||[[4,0],[-4,0],[0,4],[0,-4]].every(d=>{const r=R.pick(S,x+d[0],y+d[1]);return r&&norm(S,r)===want})))return{x:x+b.left,y:y+b.top,cam:[V.x,V.y,V.k],at:p,t:S.t,now:performance.now()}}
    return{off:[X,Y],vw:V.vw,play:V.play}};
  /* what lay under the finger instead */
  G.told=(ref,q)=>{const S=SN.flow.S,V=SN.cam,e=document.elementFromPoint(q.x,q.y),t=SN.test.tap;return{wanted:ref.type+' '+ref.id,hit:SN.test.last?SN.test.last.type+' '+SN.test.last.id:t&&t.arrow?'an arrow to '+t.arrow:t?'nothing':'the canvas felt no tap',now_there:e===cv?'canvas':(e&&(e.id||e.className))||'?',
    camera:[Math.round((V.x-q.cam[0])*V.k),Math.round((V.y-q.cam[1])*V.k),V.k-q.cam[2]],thing:(p=>p&&[Math.round((p[0]-q.at[0])*V.k),Math.round((p[1]-q.at[1])*V.k)])(SN.render.at(S,ref)),ms:Math.round(performance.now()-q.now),rules:+(S.t-q.t).toFixed(2),mode:SN.flow.mode,level:S.id,t:+S.t.toFixed(1),still:S.phase}};
  G.next=()=>{const S=SN.flow.S;if(!S||SN.flow.mode!=='play'||S.q.filter(r=>!r.auto).length>=3)return null;return SN.sim.hint(S)};
  /* the clock of the rules goes on until she has less than two things to do */
  G.on=max=>{const S=SN.flow.S;for(let t=0;t<max&&S&&S.phase==='play'&&SN.flow.mode==='play';t+=.05){SN.sim.step(S,.05);SN.fx.step(.05);if(t>.4&&S.q.filter(r=>!r.auto).length+(S.n.job?1:0)<2&&G.next())break}};
  G.colours=()=>{const t=document.createElement('canvas');t.width=60;t.height=40;const y=t.getContext('2d',{willReadFrequently:true});y.drawImage(cv,0,0,60,40);const d=y.getImageData(0,0,60,40).data,s=new Set();for(let i=0;i<d.length;i+=4)s.add(d[i]>>4<<8|d[i+1]>>4<<4|d[i+2]>>4);return s.size};
  /* buttons of the card: all inside the window (a long card may scroll) and big enough for a thumb */
  G.card=()=>{for(const a of document.getAnimations())if(a.effect.getComputedTiming().iterations===1)a.finish();const out=[];for(const e of document.querySelectorAll('#screen button,#screen a')){const r=e.getBoundingClientRect();if(!r.width)continue;
    if(r.height<47.5||r.width<47.5)out.push('small '+Math.round(r.width)+'x'+Math.round(r.height)+' "'+e.textContent+'"');if(r.left<-1||r.right>innerWidth+1)out.push('outside "'+e.textContent+'"');
    if(e.scrollWidth>e.clientWidth+2&&!e.matches('.play,.num'))out.push('cut off "'+e.textContent+'"')}return out}}'''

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
        if 'x' not in q:
            r = s.js('''r=>{const S=SN.flow.S,V=SN.cam,p=SN.render.at(S,r),X=p&&(p[0]-V.x)*V.k+V.ox,Y=p&&(p[1]-V.y)*V.k+V.oy,e=p&&document.elementFromPoint(X,Y+20),g=p&&SN.render.pick(S,X,Y+20);
              return{level:S.id,t:+S.t.toFixed(1),at:p&&[Math.round(X),Math.round(Y)],view:[V.vw,V.play],useful:SN.sim.useful(S).some(u=>u.type===r.type&&u.id===r.id),lies_there:e&&(e.id||e.className),arrow:!!p&&!!SN.render.arrow(X,Y+20),pick:g&&g.type+' '+g.id,mode:SN.flow.mode}}''', ref)
            # who has settled meanwhile, while the test was dragging, is not out of reach
            if r['useful']: s.lost += 1; print('      out of reach', ref, json.dumps(r, ensure_ascii=False), flush=True)
            return False
        s.js('()=>{SN.test.last=SN.test.tap=null}'); s.tap(q['x'], q['y']); s.taps += 1
        got = s.js('r=>!!SN.test.last&&G.same(SN.test.last,r)', ref)
        if not got: s.miss += 1; s.told(ref, q)
        return got

    def told(s, ref, q):
        """a tap that meant something else: why? The picture has the finger in it"""
        os.makedirs(MISS, exist_ok=True); f = f'{MISS}/{s.name}-{s.miss}.png'; r = s.js('([r,q])=>G.told(r,q)', [ref, q])
        s.js("q=>{const e=document.createElement('i');e.id='finger';e.style.cssText=`position:fixed;z-index:99;pointer-events:none;left:${q.x-12}px;top:${q.y-12}px;width:24px;height:24px;border:3px solid #f0f;border-radius:50%`;document.body.append(e)}", q)
        s.pg.screenshot(path=f); s.js("document.getElementById('finger').remove()"); print('      miss', json.dumps(r, ensure_ascii=False), f, flush=True)

    def play(s, level, extra=None):
        """plays the level that runs, with real taps, to its result"""
        if not s.wait("SN.flow.mode==='play'"): return
        s.ok(s.js('SN.flow.S.id') == level, f'{level} expected, {s.js("SN.flow.S.id")} runs')
        s.sleep(500); s.ok(s.js('G.colours()') > 60, f'{level}: the house is not drawn')
        for i in range(1200):
            st = s.js("()=>[SN.flow.mode,SN.flow.S.phase]")
            if st[0] != 'play': break
            ref = s.js('G.next()')
            if ref: s.hit(ref)
            if extra and i == 3: extra(s)
            s.js('max=>G.on(max)', 3 if ref else 1); s.sleep(25)
        s.wait("SN.flow.mode!=='end'")
        r = s.js('({phase:SN.flow.S.phase,clock:SN.flow.S.clock,left:SN.flow.S.left,made:SN.flow.S.made,caught:SN.flow.S.stats.caught})')
        s.ok(r['phase'] == 'won', f'{level} not won: {r}, mode {s.mode}')
        if r['phase'] != 'won': print('      where it stood', json.dumps(s.js('(S=>({queue:S.q.concat(S.was||[]),job:S.n.job&&S.n.job.kind,hold:S.n.hold,at:[S.n.x,S.n.y],to:S.n.to,wait:S.n.wait,hint:SN.sim.hint(S),useful:SN.sim.useful(S).length,babies:S.babies.map(b=>[b.id,b.need,b.mood]),calls:S.calls,ppl:S.ppl.map(p=>[p.who,p.anim,p.dust&&p.dust.for]),seen:Object.keys(SN.save.d.seen).length}))(SN.flow.S)'), ensure_ascii=False)[:1500], flush=True)
        print(f'      {s.name} {level}: {r["phase"]} at {r["clock"]:.0f} s, mischief {r["made"]}, caught {r["caught"]}', flush=True)

    def finish(s, level):
        """the quick way to the end of a level, for the tests of what comes after"""
        s.js('''()=>{const S=SN.flow.S;for(let i=0;i<20000&&S.phase==='play';i++){SN.sim.step(S,.05);if(!S.q.length&&!S.n.job){const h=SN.sim.hint(S);if(h)SN.sim.tap(S,h)}}}''')
        s.wait("SN.screens.open==='result'||SN.screens.open==='over'")

    def story(s, n):
        for i in range(n):
            if not s.card('story'): return
            s.ok(s.js("document.querySelector('#screen .words').textContent[0]!=='<'"), 'a story card has no words')
            s.button('#screen .foot button.big', 'next in the story')

    def way(s, house, first=True):
        """from house to house: the invitation, the suitcase, the card that fills; nothing of the old house stays in the memory"""
        if first and s.card('invite'): s.button('#screen .foot button.big', 'pack the suitcase')
        s.wait("SN.screens.open==='way'"); t = time.time()
        if first: s.wait("!!document.querySelector('.c-way .big:not([disabled])')"); s.card('way'); s.button('#screen .foot button.big', 'off we go')
        else: s.wait("SN.screens.open!=='way'")
        s.ok(s.js('SN.house.id') == house, f'{s.js("SN.house.id")} instead of {house}')
        s.ok(s.js('SN.spr.all().every(p=>!/^f\\//.test(p.key)||p.key.split("/")[1] in SN.house.byId)'), 'pictures of the old house are still there')
        print(f'      {s.name}: moved to {house} in {time.time() - t:.1f} s, pictures {s.js("SN.render.bytes()/1048576"):.0f} MB', flush=True)

    def finale(s):
        """photograph, socks, the best seat, the last words. What they say is not told here: only how long they are, and a number made of them"""
        s.wait("SN.screens.open==='fin'", 30000)
        for n in range(4):
            s.wait(f"document.querySelector('.c-fin').dataset.step==='{n}'"); s.sleep(400)
            if n < 3: s.ok(s.js("n=>document.querySelector('.say .words').textContent===SN.t('f.'+(n+1))", n), f'finale {n}: other words')
            s.wait("!document.querySelector('.c-fin .foot').matches('.wait')"); s.card('fin'); s.ok(s.js("document.querySelector('.film').toDataURL('image/jpeg',.5).length") > 40000, f'finale {n}: no picture')
            if n == 3:
                last = s.js("()=>{const l=[...document.querySelectorAll('.letter .hand span')],t=l.map(e=>e.textContent).join('\\n'),r=l.map(e=>e.getClientRects().length);let h=2166136261;for(const b of new TextEncoder().encode(t))h=Math.imul(h^b,16777619)>>>0;return[t.length,h,r.join(),document.querySelector('.letter .hand').scrollWidth<=innerWidth]}")
                s.ok(last == [30, 3191287440, '1,1', True], f'the last words are not what they were: {last}')
            s.button('#screen .foot button.big', 'on through the finale')

    def done(s):
        for e in s.js('SN.test.errors'): s.errs.append(f'{s.name}: game: {e}')
        s.ok(s.js('scrollX===0&&scrollY===0&&visualViewport.scale===1'), 'the page itself has moved')
        s.ctx.close()


STORY = {1: 3, 11: 3, 21: 3, 31: 3, 41: 3}   # cards before a level; all others have one
APRON = {10: 'mimosa', 20: 'stars', 30: 'knit', 40: 'garnet', 50: 'sailor'}   # the last levels of the houses that are out, and their presents

WAY = {10: ('penthouse', 'l11'), 20: ('chalet', 'l21'), 30: ('court', 'l31'), 40: ('steamer', 'l41')}   # where the present is followed by an invitation
HOUSE = lambda n: ('villa', 'penthouse', 'chalet', 'court', 'steamer')[(n - 1) // 10]

def whole(s, runs):
    """from the title through the levels, with fingers only. After the last level of the house: closing cards, present, the houses"""
    v2 = s.js('d=>{const v=JSON.stringify({v:2,ded:d});localStorage.setItem("starlight-nanny-2",v);return v}', DED)
    def extras(s):
        """the broom and the pause, once, by hand"""
        for _ in range(3):
            ref = s.js('G.next()')
            if ref: s.hit(ref)
        if s.js('SN.flow.S.q.length') >= 2:
            s.button('.clear', 'broom'); s.ok(s.js('SN.flow.S.q.filter(r=>!r.auto).length') == 0, 'the broom does not clear the list')
        s.button('.menu', 'menu'); s.card('pause'); t = s.js('SN.flow.S.t'); s.sleep(700); s.ok(s.js('SN.flow.S.t') == t, 'time runs in the pause')
        s.button('#screen .foot button.big', 'resume'); s.sleep(400); s.ok(s.mode == 'play' and s.js('SN.flow.S.t') > t, 'resume does not resume')
    for a, z in runs:
        if a > 1: s.js("a=>{const d=SN.save.d;d.coins=600;d.lv={};for(let i=1;i<a;i++)d.lv['l'+i]={t:900,star:0,n:1};d.seen={open:1};if(a>10)d.seen['gift-villa']=1;if(a>11)d.seen.o2=1;if(a>20)d.seen['gift-penthouse']=1;if(a>21)d.seen.o3=1;if(a>30)d.seen['gift-chalet']=1;if(a>31)d.seen.o4=1;if(a>40)d.seen['gift-court']=d.seen.fin=1;if(a>41)d.seen.o5=1;d.last='l'+(a-1);SN.save.write()}", a)
        s.pg.reload(); s.ready(); s.card('title'); s.ok(s.js('document.documentElement.lang') == s.lang, 'wrong language'); s.ok(s.js('SN.house.id') == HOUSE(max(1, a - 1)), f'she wakes up in {s.js("SN.house.id")}'); s.button('#screen .btn.play', 'play')
        for n in range(a, z + 1):
            if n in (11, 21, 31, 41): s.way(HOUSE(n))
            level = f'l{n}'; s.story(STORY.get(n, 1)); s.card('level'); s.ok(s.js('SN.flow.S.id') == level, f'{level} should come, {s.js("SN.flow.S.id")} is there')
            s.button('#screen .foot button.big', 'start'); s.play(level, extras if n == a else None)
            if not s.card('result'): return
            s.ok(s.js('l=>!!SN.save.d.lv[l]', level), f'{level} is not saved')
            if n in APRON: break
            s.button('#screen .foot button.big', 'next'); s.card('shop'); money = s.js('SN.save.d.coins')
            if s.js("!!document.querySelector('#screen .btn.price:not([disabled])')"):
                s.button('#screen .btn.price:not([disabled])', 'buy'); s.sleep(300)
                s.ok(s.js('SN.save.d.coins') < money, 'buying costs nothing'); print(f'      {s.name} shop: {money} coins, now {s.js("SN.save.d.coins")}, has {s.js("Object.entries(SN.save.d.up).filter(e=>e[1]).join(` `)")}')
            else: s.ok(n > 1, f'nothing to buy after level 1 with {money} coins')
            if n < z: s.button('#screen .foot button.big', 'leave the shop')
        if z in APRON:
            # by way of the shop: every thing in it has a name and a picture
            coins = s.js('SN.save.d.coins'); s.button('#screen .pair button:last-child', 'shop'); s.card('shop'); s.ok('<' not in s.js("document.querySelector('#screen').textContent") and not s.js('SN.test.errors.length'), 'the shop sells something without a name or a picture')
            s.button('#screen .foot button.big', 'next')
            if z != 40: s.story(2)
            if s.card('gift'): s.ok(s.js('SN.save.d.coins') == coins + 200, 'the present has no coins in it'); s.button('#screen .foot button.big', 'wear it'); s.ok(s.js("SN.save.d.wear.apron+SN.people.outfit.apron") == APRON[z] * 2, 'the apron is not worn')
            if z == 40: s.finale()
            if z in WAY:
                house, first = WAY[z]; s.way(house); s.story(3); s.card('level'); s.ok(s.js('SN.flow.S.id') == first, f'the new house does not begin with {first}')
                s.pg.reload(); s.ready(); s.card('title'); s.ok(s.js('SN.house.id') == house, 'the title is not in the new house'); s.button('#screen .links button:nth-child(1)', 'houses'); s.card('map')
                s.ok(s.js("!!document.querySelector('.btn.again')") == (z == 40), 'the houses tell of a dedication nobody has seen, or not of the finale')
            else:
                if s.card('soon'): s.button('#screen .foot button.big', 'the houses'); s.card('map')
                s.button('#screen .btn.again', 'the dedication once more'); s.way('court', False); s.finale(); s.card('map')
            s.pg.reload(); s.ready(); s.card('title'); s.button('#screen .btn.play'); s.card('level' if z in WAY else 'map'); s.ok(s.js('SN.save.d.coins') == coins + 200, 'the present came twice, or not at all')
    s.ok(s.js('localStorage.getItem("starlight-nanny-2")') == v2, "version 2's save was changed")
    print(f'      {s.name}: {s.taps} taps on things, {s.miss} meant something else, {s.drags} drags, {s.lost} times a thing could not be brought under the finger')
    s.ok(s.miss <= max(3, s.taps * .03), f'{s.miss} of {s.taps} taps hit the wrong thing')
    s.ok(s.lost <= 2, f'{s.lost} times a thing could not be reached by dragging')


def save(s):
    """whoever comes back after the first release finds everything, and new levels"""
    s.js('t=>{localStorage.clear();localStorage.setItem("starlight-nanny-3",t)}', FIRST); s.pg.reload(); s.ready(); was = json.loads(FIRST)
    def there(when, more=()):
        d = s.js('SN.save.d'); disk = json.loads(s.js('localStorage.getItem("starlight-nanny-3")'))
        for o, where in ((d, 'game'), (disk, 'store')):
            for k, v in was.items():
                got = {q: o[k].get(q) for q in v} if isinstance(v, dict) else o[k]
                s.ok(got == v or k in more, f'{when}, in the {where}: {k} was {v}, is {got}')
    s.card('title'); there('after opening')
    s.ok(s.js('SN.audio.stats().track') == 'title' and s.js('SN.render.red') == '#1450FF', 'the settings do not work')
    s.button('#screen .btn.play', 'play'); s.story(1); s.card('level'); s.ok(s.js('SN.flow.S.id') == 'l4', f'Play leads to {s.js("SN.flow.S.id")}'); there('before level 4')
    s.button('#screen .foot button.big'); s.wait("SN.flow.mode==='play'"); s.ok(s.js('SN.flow.S.easy===1&&SN.flow.S.up.shoes===1&&SN.flow.S.up.mop===1'), 'level 4 begins without what she had')
    s.finish('l4'); s.card('result'); there('after level 4', ('coins',)); s.ok(s.js('SN.save.d.coins') > 350 and s.js('!!SN.save.d.lv.l4'), 'level 4 is not paid')
    # the dedication she has seen lies with the houses, with the old end
    s.pg.reload(); s.ready(); s.card('title'); s.button('#screen .links button:nth-child(1)', 'houses'); s.card('map')
    s.ok(s.js("[...document.querySelectorAll('.num')].map(e=>e.disabled?0:1).join('')") == '11111' + '0' * 45, 'which levels are open')
    s.button('#screen .btn.again', 'the dedication'); s.story(2)
    if s.card('ded'):
        s.ok(s.js("(document.querySelector('.c-ded .hand')||{}).textContent") == was['ded'], 'the dedication does not show the words as they are')
        s.ok(s.js("!document.querySelector('.c-ded b b,.c-ded .hand *')"), 'the words became HTML'); s.sleep(2100); s.button('#screen .foot button.big', 'after the dedication'); s.card('map')
    s.button('#screen .foot button.big', 'back'); s.card('title'); there('at the end', ('coins',))
    # she won the last level and left before its cards: the present waits behind "Play"
    s.js("()=>{for(let i=1;i<11;i++)SN.save.d.lv['l'+i]={t:900,star:0,n:1};SN.save.write()}"); s.pg.reload(); s.ready(); s.card('title'); s.button('#screen .btn.play'); s.story(2); s.card('gift'); s.ok(s.js("SN.save.d.seen['gift-villa']") == 1, 'no present')


def moved(s):
    """whoever finished the villa when it was the only house: nothing lost, and the penthouse is open"""
    s.js('t=>{localStorage.clear();localStorage.setItem("starlight-nanny-3",t)}', TENTH); s.pg.reload(); s.ready(); was = json.loads(TENTH)
    was['wear']['band'] = 'sky'   # who had won the blue band and never looked at it begins with it now (save.js)
    def there(when, more=()):
        d = s.js('SN.save.d' if when == 'after opening' else 'SN.save.check(JSON.parse(localStorage.getItem("starlight-nanny-3")))')   # as the game would read it: turning back writes nothing
        for k, v in was.items():
            got = {q: d[k].get(q) for q in v} if isinstance(v, dict) else d[k]
            s.ok(got == v or k in more or k == 'lang', f'{when}: {k} was {v}, is {got}')
    s.card('title'); there('after opening'); s.ok('Cloud Nine' in s.js("(document.querySelector('.news')||{}).textContent||''"), 'the title does not tell of the new house')
    s.ok(s.js('SN.house.id') == 'villa' and s.js('SN.people.outfit.apron') == 'mimosa', 'not in the villa, or without her apron')
    s.button('#screen .btn.play', 'play'); s.card('invite'); s.button('#screen .foot button:not(.big)', 'not yet'); s.card('title'); s.ok(s.js('SN.house.id') == 'villa', 'back leads away'); there('after turning back')
    # a line that breaks: no pictures, friendly words, nothing changed; then it works again
    s.pg.reload(); block = lambda r: r.abort(); s.pg.route('**/houses/penthouse/furn.js*', block); s.ready(); s.card('title'); s.button('#screen .btn.play', 'play'); s.card('invite'); s.button('#screen .foot button.big')
    s.wait("document.querySelector('.c-way .words').textContent===SN.t('way.lost')"); s.ok(s.js("SN.house.id==='villa'&&!SN.render.busy"), 'a lost file changes the house'); s.card('way')
    s.errs[:] = [e for e in s.errs if 'ERR_FAILED' not in e]
    s.button('#screen .foot button:not(.big)', 'back'); s.card('title'); s.ok(s.js('G.colours()') > 60, 'the title is empty after a lost line')
    s.pg.unroute('**/houses/penthouse/furn.js*'); s.button('#screen .btn.play', 'play'); s.way('penthouse'); s.story(3); s.card('level'); there('on the way to level 11', ('last',))
    s.button('#screen .foot button.big'); s.wait("SN.flow.mode==='play'"); s.ok(s.js('SN.flow.S.id==="l11"&&SN.flow.S.up.shoes===2'), 'level 11 begins without what she had'); s.finish('l11'); s.card('result'); there('after level 11', ('last', 'coins'))
    # back to the villa, and to the penthouse once more: by itself, without a button; the memory stays that of one house
    mb = []
    for level, house in (('l3', 'villa'), ('l11', 'penthouse'), ('l10', 'villa'), ('l12', 'penthouse')):
        s.js('SN.flow.map()'); s.card('map'); s.ok(s.js("[...document.querySelectorAll('.num')].map(e=>e.disabled?0:1).join('')") == '1' * 12 + '0' * 38, 'which levels are open')
        s.button(f'.num[aria-label^="Level {level[1:]}:"]', level); s.way(house, False); mb.append(s.js('SN.render.bytes()/1048576'))
        if level == 'l12': s.story(1)
        s.card('level'); s.ok(s.js('SN.flow.S.id') == level, f'{level} should come')
    s.ok(max(mb[2] - mb[0], mb[3] - mb[1]) < 3, f'the memory grows with every move: {mb}')
    # she sleeps in the penthouse; without a line she wakes up in the villa, and it still works
    s.pg.reload(); s.ready(); s.card('title'); s.ok(s.js('SN.house.id') == 'penthouse', 'she does not wake up where she was'); s.pg.route('**/houses/penthouse/shell.js*', block); s.pg.reload(); s.ready(); s.card('title')
    s.ok(s.js('SN.house.id') == 'villa' and s.js('G.colours()') > 60, 'without a line there is no title'); s.ok(s.js("!document.getElementById('lost')"), 'an error lies over a title that works'); s.errs[:] = [e for e in s.errs if 'ERR_FAILED' not in e]; s.pg.unroute('**/houses/penthouse/shell.js*')
    # the closing cards of a house wait for her, and she is in the other one: they come with that house, and with its pictures
    for won, last, house, then in ((20, 'l3', 'penthouse', 'invite'), (11, 'l11', 'villa', ('penthouse', 'l12')), (30, 'l3', 'chalet', 'invite'), (21, 'l21', 'penthouse', ('chalet', 'l22')), (31, 'l31', 'chalet', ('court', 'l32')), (40, 'l3', 'court', 'fin')):
        d = json.loads(TENTH); d['last'] = last; d['lv'].update({f'l{i}': {'t': 300, 'star': 0, 'n': 1} for i in range(11, won + 1)})
        d['seen'].update({'o2': 1, **({'o3': 1} if won > 20 else {}), **({'gift-penthouse': 1} if won > 21 else {}), **({'o4': 1} if won > 30 else {}), **({'gift-chalet': 1} if won > 31 else {})})
        if won == 11: d['seen'].pop('gift-villa')
        s.js('t=>{localStorage.clear();localStorage.setItem("starlight-nanny-3",t)}', json.dumps(d)); s.pg.reload(); s.ready(); s.card('title'); s.button('#screen .btn.play', 'play')
        if won < 40: s.story(2)
        else: s.wait("SN.screens.open==='gift'")
        s.ok(s.js('SN.house.id') == house, f'the end of a house is told in the other one ({won} levels won)'); s.card('gift'); s.button('#screen .foot button.big', 'wear it')
        if isinstance(then, str): s.card(then)
        else: s.way(then[0], False); s.story(1); s.card('level'); s.ok(s.js('SN.flow.S.id') == then[1], f'after the present she is sent back, not on to {then[1]}')


def moved2(s):
    """whoever finished the penthouse when the chalet was not there yet"""
    s.js('t=>{localStorage.clear();localStorage.setItem("starlight-nanny-3",t)}', TWENTIETH); s.pg.reload(); s.ready(); was = json.loads(TWENTIETH); was['wear']['band'] = 'sky'
    def there(when, more=()):
        d = json.loads(s.js('localStorage.getItem("starlight-nanny-3")')) if when != 'after opening' else s.js('SN.save.d')
        for k, v in was.items():
            got = {q: d[k].get(q) for q in v} if isinstance(v, dict) else d[k]
            s.ok(got == v or k in more or k == 'lang', f'{when}: {k} was {v}, is {got}')
    s.card('title'); there('after opening'); s.ok('Bullfinch' in s.js("(document.querySelector('.news')||{}).textContent||''"), 'the title does not tell of the new house'); s.ok(s.js('SN.house.id') == 'penthouse', 'not where she was')
    s.button('#screen .btn.play', 'play'); s.way('chalet'); s.story(3); s.card('level'); there('on the way to level 21', ('last',))
    s.button('#screen .foot button.big'); s.wait("SN.flow.mode==='play'"); s.ok(s.js('SN.flow.S.id==="l21"&&SN.flow.S.up.shoes===2'), 'level 21 begins without what she had'); s.finish('l21'); s.card('result'); there('after level 21', ('last', 'coins'))
    # Beetle is for sale now, and once he is hers he comes along into every house
    s.js("()=>{SN.save.d.coins=5000;SN.save.write()}"); s.button('#screen .foot button.big', 'next'); s.card('shop'); s.button('#screen .btn.price[aria-label^="Beetle"]', 'Beetle'); s.sleep(300); s.ok(s.js('SN.save.d.up.robot') == 1, 'Beetle is not bought')
    mb = []
    for level, house in (('l3', 'villa'), ('l21', 'chalet'), ('l12', 'penthouse'), ('l22', 'chalet'), ('l3', 'villa')):
        s.js('SN.flow.map()'); s.card('map'); s.button(f'.num[aria-label^="Level {level[1:]}:"]', level); s.way(house, False); mb.append(s.js('SN.render.bytes()/1048576'))
        if level == 'l22': s.story(1)
        s.card('level'); s.ok(s.js('SN.flow.S.id') == level, f'{level} should come'); s.ok(s.js('!!SN.flow.S.robot'), f'Beetle is not in the {house}')
    s.ok(max(mb[3] - mb[1], mb[4] - mb[0]) < 3, f'the memory grows with every move: {mb}')


def moved3(s):
    """whoever finished the chalet when the court was not there yet"""
    s.js('t=>{localStorage.clear();localStorage.setItem("starlight-nanny-3",t)}', THIRTIETH); s.pg.reload(); s.ready(); was = json.loads(THIRTIETH); was['wear']['band'] = 'sky'
    def there(when, more=()):
        d = json.loads(s.js('localStorage.getItem("starlight-nanny-3")')) if when != 'after opening' else s.js('SN.save.d')
        for k, v in was.items():
            got = {q: d[k].get(q) for q in v} if isinstance(v, dict) else d[k]
            s.ok(got == v or k in more or k == 'lang', f'{when}: {k} was {v}, is {got}')
    s.card('title'); there('after opening'); s.ok('Pomegranate' in s.js("(document.querySelector('.news')||{}).textContent||''"), 'the title does not tell of the new house'); s.ok(s.js('SN.house.id') == 'chalet', 'not where she was')
    s.button('#screen .btn.play', 'play'); s.way('court'); s.story(3); s.card('level'); there('on the way to level 31', ('last',))
    s.button('#screen .foot button.big'); s.wait("SN.flow.mode==='play'"); s.ok(s.js('SN.flow.S.id==="l31"&&SN.flow.S.up.shoes===3&&!!SN.flow.S.robot'), 'level 31 begins without what she had'); s.finish('l31'); s.card('result'); there('after level 31', ('last', 'coins'))
    mb = []
    for level, house in (('l3', 'villa'), ('l31', 'court'), ('l21', 'chalet'), ('l32', 'court'), ('l3', 'villa')):
        s.js('SN.flow.map()'); s.card('map'); s.button(f'.num[aria-label^="Level {level[1:]}:"]', level); s.way(house, False); mb.append(s.js('SN.render.bytes()/1048576'))
        if level == 'l32': s.story(1)
        s.card('level'); s.ok(s.js('SN.flow.S.id') == level, f'{level} should come')
    s.ok(max(mb[3] - mb[1], mb[4] - mb[0]) < 3, f'the memory grows with every move: {mb}')
    # the feast with a weak line: whoever cannot come is not waited for, neither at the door nor with a glass, and the finale goes on without him
    d = dict(was, last='l39', lv=dict(was['lv'], **{f'l{i}': {'t': 300, 'star': 0, 'n': 1} for i in range(31, 40)}), seen=dict(was['seen'], o4=1))
    s.js('t=>{localStorage.clear();localStorage.setItem("starlight-nanny-3",t)}', json.dumps(d)); s.pg.route('**/houses/chalet/cast.js*', lambda r: r.abort()); s.pg.reload(); s.ready(); s.card('title'); s.button('#screen .btn.play', 'play'); s.story(1); s.card('level')
    s.button('#screen .foot button.big'); s.wait("SN.flow.mode==='play'"); s.ok(s.js('SN.flow.S.id==="l40"&&SN.flow.S.lv.guests.join()') == 'mark,lina,stella', 'the guests of level 40 without the chalet'); s.finish('l40'); s.card('result')
    # she leaves on the result card, comes back, and leaves again after the present: each time "Play" goes on where she was
    s.pg.reload(); s.ready(); s.card('title'); s.button('#screen .btn.play', 'play'); s.card('gift'); s.button('#screen .foot button.big'); s.wait("SN.screens.open==='fin'", 30000); s.pg.reload(); s.ready(); s.card('title'); s.button('#screen .btn.play', 'play'); s.finale(); s.card('invite'); s.button('#screen .foot button:not(.big)', 'not yet'); s.card('title')
    s.errs[:] = [e for e in s.errs if 'ERR_FAILED' not in e]
    # a finished game in the code for another phone: all of it but the words
    s.ok(s.js("()=>{const a=SN.save.d,d=SN.code.read(SN.code.make(a)).d;return Object.keys(d.lv).length===40&&Object.keys(a.seen).every(k=>k.startsWith('x-')||d.seen[k])&&!!d.seen.fin&&d.coins===a.coins&&JSON.stringify(d.up)===JSON.stringify(a.up)&&!d.ded}"), 'the code does not hold a finished game')
    s.js("SN.test.screen('move')"); s.card('move'); s.ok(s.js("document.querySelector('.code').textContent===SN.code.make(SN.save.d)"), 'the card does not show the code')


def moved4(s):
    """whoever finished the game when it had forty levels, finale and all"""
    was = json.loads(THIRTIETH); was['lv'].update({f'l{i}': {'t': 400.5 + i, 'star': i % 2, 'n': 2} for i in range(31, 41)}); was['seen'].update({k: 1 for k in ['o4', *(f's{i}' for i in range(32, 41)), 'gift-court', 'fin', 'w-garnet']}); was.update(last='l40', wear={'apron': 'garnet', 'band': 'sky'})
    s.js('t=>{localStorage.clear();localStorage.setItem("starlight-nanny-3",t)}', json.dumps(was)); s.pg.reload(); s.ready()
    def there(when, more=()):
        d = json.loads(s.js('localStorage.getItem("starlight-nanny-3")')) if when != 'after opening' else s.js('SN.save.d')
        for k, v in was.items():
            got = {q: d[k].get(q) for q in v} if isinstance(v, dict) else d[k]
            s.ok(got == v or k in more or k == 'lang', f'{when}: {k} was {v}, is {got}')
    s.card('title'); there('after opening'); s.ok('Slow Ahead' in s.js("(document.querySelector('.news')||{}).textContent||''"), 'the title does not tell of the new house'); s.ok(s.js('SN.house.id') == 'court', 'not where she was')
    s.ok(s.js("document.querySelector('.play small').textContent") == 'Level 41', 'the button names a level nobody has fetched')
    s.button('#screen .links button:nth-child(1)', 'houses'); s.card('map'); s.ok(s.js("!!document.querySelector('.btn.again')"), 'the finale is gone'); s.ok(s.js("[...document.querySelectorAll('.num')].map(e=>e.disabled?0:1).join('')") == '1' * 41 + '0' * 9, 'which levels are open'); s.button('#screen .foot button.big'); s.card('title')
    # a line that breaks at the very first of the late files, and in the middle of them
    for lose in ('more/rules', 'houses/steamer/levels'):
        s.pg.reload(); s.pg.route(f'**/js/{lose}.js*', lambda r: r.abort()); s.ready(); s.card('title'); s.button('#screen .btn.play', 'play'); s.card('invite'); s.button('#screen .foot button.big')
        s.wait("document.querySelector('.c-way .words').textContent===SN.t('way.lost')", 20000); s.ok(s.js("SN.house.id==='court'&&!SN.render.busy"), 'a lost file changes the house'); s.button('#screen .foot button:not(.big)', 'back'); s.card('title'); s.pg.unroute(f'**/js/{lose}.js*'); s.errs[:] = [e for e in s.errs if 'ERR_FAILED' not in e]
    s.button('#screen .btn.play', 'play'); s.way('steamer'); s.story(3); s.card('level'); there('on the way to level 41', ('last',))
    s.button('#screen .foot button.big'); s.wait("SN.flow.mode==='play'"); s.ok(s.js('SN.flow.S.id==="l41"&&SN.flow.S.up.shoes===3&&!!SN.flow.S.robot&&SN.shell.stage==="pier"'), 'level 41 begins without what she had'); s.finish('l41'); s.card('result'); there('after level 41', ('last', 'coins'))
    # her world has stages: the next one is painted behind the card, and the button waits for it
    s.js("()=>{for(let i=42;i<50;i++){SN.save.d.lv['l'+i]={t:300,star:0,n:1};SN.save.d.seen['s'+i]=1}SN.save.write()}")
    for level, stage in (('l47', 'lock'), ('l42', 'river'), ('l43', 'river')):
        s.js('SN.flow.map()'); s.card('map'); s.button(f'.num[aria-label^="Level {level[1:]}:"]', level); s.card('level'); s.wait("!document.querySelector('.c-level .big').disabled"); s.ok(s.js('[SN.shell.stage,SN.render.stale,SN.render.busy]') == [stage, False, False], f'{level} is not in the {stage}')
        s.button('#screen .foot button.big'); s.wait("SN.flow.mode==='play'"); s.sleep(300); s.ok(s.js('G.colours()') > 60, f'{level}: nothing is drawn'); s.js('SN.flow.pause()')
    mb = []
    for level, house in (('l3', 'villa'), ('l44', 'steamer'), ('l40', 'court'), ('l45', 'steamer'), ('l3', 'villa')):
        s.js('SN.flow.map()'); s.card('map'); s.button(f'.num[aria-label^="Level {level[1:]}:"]', level); s.way(house, False); mb.append(s.js('SN.render.bytes()/1048576')); s.card('level'); s.ok(s.js('SN.flow.S.id') == level, f'{level} should come')
    s.ok(max(mb[3] - mb[1], mb[4] - mb[0]) < 3, f'the memory grows with every move: {mb}')
    # a time that is good enough now: her star comes with the levels
    s.js("()=>{const l=SN.save.d.lv;l.l42={t:200,star:0,n:1};SN.save.d.last='l3';SN.save.write()}"); s.pg.reload(); s.ready(); s.js("async()=>{await SN.need('steamer')}"); s.ok(json.loads(s.js('localStorage.getItem("starlight-nanny-3")'))['lv']['l42']['star'] == 1, 'an old time does not get its star')
    # played again: the chest has less in it
    s.js("()=>{SN.save.d.lv.l48={t:300,star:0,n:1};return SN.test.level('l48',{seed:1}).then?0:0}"); s.wait("SN.flow.S&&SN.flow.S.id==='l48'&&SN.flow.mode==='play'", 20000); s.finish('l48'); s.ok(s.js('SN.flow.S.loot') == 10, f'the chest pays {s.js("SN.flow.S.loot")} the second time')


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
    s.pg.reload(); s.ready(); s.card('title'); s.button('#screen .links button:nth-child(1)', 'houses'); s.card('map')
    s.ok(s.js("[...document.querySelectorAll('.num')].map(e=>e.disabled?0:1).join('')") == '11' + '0' * 48, 'which levels are open'); s.button('#screen .foot button.big')


def frantic(s, seconds=60):
    """a small child and a cat at once"""
    R = random.Random(7)
    s.js("()=>{for(const k of['open','mid2','mid3','s4','s5','s6','s7','s8','s9','s10','o2','o3','o4','o5'])SN.save.d.seen[k]=1;SN.test.level('l10',{seed:5})}")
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
            back = time.time() + 8; s.js("R=>{SN.screens.hide();return SN.test.level('l'+R,{seed:R+2})&&1}", R.randrange(1, 51))
    s.pg.set_viewport_size({'width': 390, 'height': 664}); s.sleep(900)
    print(f'      frantic: {n}, longest list {queued}, mode {s.mode}, card {s.screen}')
    s.ok(s.mode in ('play', 'pause', 'title', 'card'), f'mode {s.mode}')
    s.ok(s.js("()=>Promise.race([Promise.all([SN.test.house('penthouse'),SN.test.house('villa')]).then(()=>true),new Promise(ok=>setTimeout(ok,30000,false))])"), 'two moves at once never end')
    s.js("async()=>{SN.screens.hide();await SN.test.level('l2',{seed:2})}"); s.sleep(500)   # perhaps out of another house: that takes a moment
    ref = s.js('G.next()'); s.ok(ref and s.hit(ref), 'after all that a tap does nothing')
    s.ok(s.js('(S=>Number.isFinite(S.n.x+S.n.y+S.clock+S.score))(SN.flow.S)') and s.js('G.colours()') > 60, 'something is broken')


def main():
    want = sys.argv[1:] or list(PARTS) + ['save', 'moved', 'moved2', 'moved3', 'moved4', 'life', 'frantic']
    with sync_playwright() as p:
        url = shots.serve()
        for part in want:
            errs = []; t = time.time(); b = shots.launch(p); before = len(bad)
            try:
                if part in PARTS: r = Run(b, url, part, *PARTS[part][:4], errs); whole(r, PARTS[part][4])
                elif part == 'save': r = Run(b, url, part, '390x664', 'en', 2, True, errs); save(r)
                elif part == 'moved': r = Run(b, url, part, '390x664', 'en', 2, True, errs); moved(r)
                elif part == 'moved2': r = Run(b, url, part, '390x664', 'en', 2, True, errs); moved2(r)
                elif part == 'moved3': r = Run(b, url, part, '390x664', 'en', 2, True, errs); moved3(r)
                elif part == 'moved4': r = Run(b, url, part, '390x664', 'en', 2, True, errs); moved4(r)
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
