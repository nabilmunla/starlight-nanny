#!/usr/bin/env python3
"""Break the game on the real page (task F1). One browser, one part after another.

  python3 tests/soak.py                       every part
  python3 tests/soak.py days                  42 days and 6 endless days in each place, played by tests/bot.js in the page
  python3 tests/soak.py story                 title to credits by taps, every scene, both languages
  python3 tests/soak.py layout                every screen, card, panel and small game at five sizes, DOM boxes
  python3 tests/soak.py saves                 the save corpus and damaged saves through the real page
  python3 tests/soak.py events                reload, hidden tab, rotation, double taps, two fingers, pause
  python3 tests/soak.py monkey [--secs 300]   frantic fingers on six days
  python3 tests/soak.py env                   frame with a strict policy, no storage, no sound, less motion, no fonts

The days are accelerated by steps: the player of bot.js thinks 1.5 s of the day between two real frames of the page,
so the real flow, the real listeners, the real bars and the real save are used. Run it with `nice`."""
import sys, os, json, time, random, argparse, functools, threading, http.server
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shots
from playwright.sync_api import sync_playwright

ROOT = shots.ROOT
SIZES = [(375, 553), (390, 664), (393, 852), (430, 932), (1280, 800)]
KEY = 'starlight-nanny-2'
ERRS, NOTES, ROWS = [], [], []
def bad(text):
    if text not in ERRS:
        ERRS.append(text); print('  FAIL', text[:700], flush=True)
def note(text):
    if text not in NOTES:
        NOTES.append(text); print('  note', text[:700], flush=True)
def row(check, numbers):
    ROWS.append((check, numbers)); print(f'== {check}: {numbers}', flush=True)

# ---------------------------------------------------------------- in the page
BOT = open(os.path.join(ROOT, 'tests', 'bot.js'), encoding='utf8').read()
LIB = '(()=>{window.__bot=(()=>{const module={exports:{}};' + BOT + '\n;return module.exports})();' + r'''
window.__over=null;SN.on('over',d=>{__over={S:d.S,r:d.result,q:d.S.q.length,left:d.S.left,coins:d.S.coins}});
window.__shown=[];const p=SN.scene.play;SN.scene.play=(id,done,o)=>{__shown.push(id);return p(id,done,o)};
window.__frame=()=>new Promise(r=>{let d=0;const f=()=>{if(!d){d=1;r()}};requestAnimationFrame(f);setTimeout(f,500)});
window.__players=new WeakMap();
/* the day that is on the screen, to its evening paper. o: batch (ticks of .05 s between frames), until (seconds of
   S.now, or a phase), keep (leave scenes and small games to the caller) */
window.__drive=async(o={})=>{const F=SN.flow,S=F.S;let B=__players.get(S);if(!B){B=__bot.player(SN,S.spec,{S,seed:o.seed||1,think:1.2,hands:false});__players.set(S,B)}
  const out={minQ:0,maxQ:0,minCoins:0,maxBytes:0,minis:0,mid:0,frames:0,lull:0};let sig='',since=S.now,waited=0;
  const info=()=>({mode:F.mode,phase:S.phase,left:S.left,now:Math.round(S.now),held:S.held,q:S.q.map(t=>t.k),carry:S.n.carry&&S.n.carry.k,
    items:S.items.map(i=>i.k),npc:S.npc.filter(p=>p.need).map(p=>p.who+':'+p.need),dirty:Object.values(S.st).filter(s=>s.dirty).map(s=>s.id),hour:S.m.hour&&S.m.hour.stage});
  for(;;){
    if(F.mode==='evening'||F.mode==='stopped'||F.S!==S)break;
    if(o.until&&(S.phase===o.until||S.now>=o.until))break;
    if(F.mode==='play'){for(let i=0;i<(o.batch||30)&&F.mode==='play'&&S.phase!=='over'&&!S.held;i++){B.tick();
        out.maxQ=Math.max(out.maxQ,S.q.length);out.minCoins=Math.min(out.minCoins,S.coins);if(o.until&&(S.phase===o.until||S.now>=o.until))break}}
    else if(o.keep)break;
    else if(F.mode==='mini'){if(++waited>3){const b=document.getElementById('bSkipMini');if(b){b.click();out.minis++;waited=0}}}
    else if(F.mode==='scene'){if(++waited>3){const b=document.getElementById('bSkip');if(b){b.click();out.mid++;waited=0}const c=document.getElementById('credits');if(c&&!b){for(const e of['pointerdown','pointerup','click'])c.dispatchEvent(new PointerEvent(e,{bubbles:true}))}}}
    if(F.mode==='stopped')break;
    const g=[S.left,S.stats.chores,S.phase,S.npc.filter(p=>p.asleep).length,S.pops.length,S.n.carry&&S.n.carry.k+S.n.carry.n,S.m.hour&&S.m.hour.stage+Math.round(S.m.hour.gone||0)].join();
    if(g!==sig){sig=g;out.lull=Math.max(out.lull,S.now-since);since=S.now}
    else if(S.now-since>40){out.stuck=Object.assign({why:'nothing for 40 s of the day'},info());break}
    if(S.now>1500||++out.frames>2500){out.stuck=Object.assign({why:'does not end'},info());break}
    out.maxBytes=Math.max(out.maxBytes,SN.test.bytes?+SN.test.bytes()||0:0);
    await __frame()}
  out.mode=F.mode;out.t=Math.round(S.t);out.phase=S.phase;out.left=S.left;return out};
/* DOM boxes: what is outside the screen, what sticks out of its paper, what lies on top of something else */
window.__check=()=>{for(const a of document.getAnimations())try{a.finish()}catch(e){try{a.cancel()}catch(_){}}
  const bad=[],st=document.getElementById('stage').getBoundingClientRect(),id=s=>document.getElementById(s);
  let roots=[id('credits')||id('scene')||id('mini')].filter(Boolean);
  if(!roots.length){const s=[...document.querySelectorAll('.scr:not(.out)')].pop();roots=[s,...document.querySelectorAll('#top:not([hidden]),#bottom:not([hidden]),#gauge:not([hidden]),#note,#over .fly:not([hidden])')].filter(Boolean)}
  const name=e=>(e.id?'#'+e.id:e.tagName.toLowerCase()+(e.className?'.'+String(e.className).split(' ')[0]:''))+' "'+e.textContent.trim().slice(0,28)+'"';
  const faded=e=>{for(;e&&e!==document.body;e=e.parentElement){const c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<.05)return true}return false};
  const clip=(e,r)=>{let l=r.left,t=r.top,a=r.right,b=r.bottom,roll=false;for(let p=e.parentElement;p&&p!==id('stage');p=p.parentElement){const c=getComputedStyle(p);if(c.overflowY==='visible'&&c.overflowX==='visible')continue;const q=p.getBoundingClientRect();
      if(/auto|scroll/.test(c.overflowY)&&p.scrollHeight>p.clientHeight+1)roll=true;l=Math.max(l,q.left);t=Math.max(t,q.top);a=Math.min(a,q.right);b=Math.min(b,q.bottom)}return{l,t,r:a,b,roll}};
  const items=[];
  for(const root of roots)for(const e of[root,...root.querySelectorAll('*')]){if(e.tagName==='CANVAS'||faded(e))continue;
    const add=(r,kind)=>{if(r.width<1||r.height<1)return;const c=clip(e,r);
      if(r.left<st.left-1||r.right>st.right+1)bad.push('outside, sideways: '+name(e));
      if(!c.roll&&(r.top<st.top-1||r.bottom>st.bottom+1))bad.push('outside, up or down: '+name(e));
      if(c.r>c.l&&c.b>c.t)items.push({e,kind,l:c.l,t:c.t,r:c.r,b:c.b})};
    if(e.tagName==='BUTTON'&&!e.classList.contains('win'))add(e.getBoundingClientRect(),'button');
    for(const n of e.childNodes)if(n.nodeType===3&&n.textContent.trim()){const g=document.createRange();g.selectNodeContents(n);for(const r of g.getClientRects())add(r,'text');
      const box=e.closest('button,.sheet,.item,.card3,.news,.marks,.pin,.clip,.ph,.set,.tag,.purse,#note,.drawer,.foot2,.slip');
      if(box){const b=box.getBoundingClientRect(),t=g.getBoundingClientRect();if(t.left<b.left-1||t.right>b.right+1||(!e.closest('.tips')&&(t.bottom>b.bottom+2||t.top<b.top-2)))bad.push('sticks out of '+(box.id||box.className)+': '+name(e))}}}
  for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){const a=items[i],b=items[j];if(a.e===b.e||a.e.contains(b.e)||b.e.contains(a.e)||a.e.closest('.logo')&&b.e.closest('.logo'))continue;
    const w=Math.min(a.r,b.r)-Math.max(a.l,b.l),h=Math.min(a.b,b.b)-Math.max(a.t,b.t);if(w>3&&h>5)bad.push('overlap '+Math.round(w)+'x'+Math.round(h)+': '+name(a.e)+' / '+name(b.e))}
  const sc=id('scene');if(sc){const pic=sc.querySelector('canvas[role=img]');if(pic){const p=pic.getBoundingClientRect();for(const i of items)if(i.kind==='text'&&Math.min(i.b,p.bottom)-Math.max(i.t,p.top)>3&&Math.min(i.r,p.right)-Math.max(i.l,p.left)>3)bad.push('words on the picture: '+name(i.e))}}
  const miss=document.getElementById('stage').innerText.match(/<[a-z]+\.[\w.]+>|\{[a-z]+\}|undefined|NaN/g);if(miss)bad.push('raw text: '+[...new Set(miss)].join(' '));
  return[...new Set(bad)]};
})()'''

# ---------------------------------------------------------------- the browser
class Game:
    def __init__(self, b, url): self.b, self.url = b, url
    def page(self, tag, size=(390, 664), dpr=1, q='', init=None, save=None, lib=True, **kw):
        c = self.b.new_context(viewport={'width': size[0], 'height': size[1]}, device_scale_factor=dpr, has_touch=True, **kw)
        for s in ([init] if isinstance(init, str) else init or []): c.add_init_script(s)
        pg = c.new_page(); pg.set_default_timeout(20000); watch(pg, tag)
        pg.goto(self.url + q); ready(pg, lib=False)
        if save is not None:
            pg.evaluate('s=>{localStorage.clear();for(const k in s)localStorage[k]=s[k]}', save); pg.reload(); ready(pg, lib=False)
        if lib: pg.evaluate(LIB)
        return c, pg

def watch(pg, tag):
    pg.on('pageerror', lambda e: bad(f'{tag}: page error: {e}'))
    # two notes of the browser itself in a locked frame, not faults: no wake lock there, and no fonts for an origin 'null'
    known = lambda t: 'frame' in tag and ('screen-wake-lock' in t or "from origin 'null'" in t and '/fonts/' in t or t == 'Failed to load resource: net::ERR_FAILED')
    pg.on('console', lambda m: bad(f'{tag}: console: {m.text}') if m.type == 'error' and not known(m.text) else None)
def ready(pg, lib=True):
    pg.wait_for_function('window.SN&&SN.test&&SN.flow', timeout=30000); pg.wait_for_timeout(150)
    if lib: pg.evaluate(LIB)
def errors(pg, tag):
    try:
        for e in pg.evaluate('SN.test.errors'): bad(f'{tag}: SN.test.errors: {e}')
    except Exception as e: bad(f'{tag}: the page is gone: {e}')
def done(c, pg, tag): errors(pg, tag); c.close()
def saved(pg): return pg.evaluate(f'JSON.parse(localStorage["{KEY}"]||"null")')
def click(pg, sel, tag=''):
    pg.wait_for_timeout(360)   # a new screen does not answer at once (screens.js)
    try: pg.tap(sel, timeout=8000); return True
    except Exception as e: bad(f'{tag}: cannot tap {sel}: {str(e).splitlines()[0]} [{pg.evaluate("SN.flow.mode+\'/\'+SN.screens.open")}]'); return False
def wait(pg, js, tag, ms=15000):
    try: pg.wait_for_function(js, timeout=ms); return True
    except Exception: bad(f'{tag}: waited in vain for {js} [{pg.evaluate("SN.flow.mode+\'/\'+SN.screens.open")}]'); return False

# ---------------------------------------------------------------- 1. every day
def go_day(pg, tag):
    if not click(pg, '#bGo', tag): return False
    return wait(pg, "SN.flow.mode==='play'", tag)

def days(g, only=None):
    c, pg = g.page('days', save={})
    ids = pg.evaluate("SN.days.filter(s=>/^d/.test(s.id)).map(s=>s.id)")
    runs = [(i, None, k) for k, i in enumerate(ids)] + [('tue', p, n) for p in ('mansion', 'yacht', 'villa', 'train', 'granny') for n in range(1, 7)]
    if only: runs = [r for r in runs if r[0] in only or (r[1] or '') in only]
    ended, slow, lull, frames, byte = 0, 0, 0, 0, 0; t0 = time.time()
    for n, (day, place, k) in enumerate(runs):
        tag = day if place is None else f'endless {place} {k}'
        size = SIZES[n % 5]; pg.set_viewport_size({'width': size[0], 'height': size[1]})
        relaxed = n % 9 == 8
        pg.evaluate('''([day,place,k,relaxed,lang])=>{const d=SN.save.d;__over=null;SN.lang=lang;d.lang=lang;
            SN.test.unlockAll(40);d.relaxed=relaxed;d.seen={room:1,map:6};d.home=k%2?{lamp:1,geran:1,mug:1,garland:1,catbed:1,radio:1,cuckoo:1}:{};
            const ch=place?6:SN.day.get(day).ch;d.tools=__bot.tools(__bot.LEVELS[ch]||0);d.done=place?40:day.endsWith('h')?+day.slice(1,-1):+day.slice(1)-1;d.coins=100;
            if(day.endsWith('h'))delete d.half[day];SN.save.write();
            if(place){d.best[place]=k-1;SN.save.write();SN.flow.tuesday()}else SN.flow.card(day)}''', [day, place, k, relaxed, 'ru' if n % 2 else 'en'])
        if place and not click(pg, f'#tue-{place}', tag): continue
        if not wait(pg, "SN.screens.open==='card'", tag): continue
        pre = saved(pg)
        if not go_day(pg, tag): continue
        r = pg.evaluate('o=>__drive(o)', {'seed': k + 1})
        lull = max(lull, r['lull']); frames += r['frames']; byte = max(byte, r['maxBytes'])
        if r.get('stuck'): bad(f'{tag} ({size[0]}x{size[1]}): stuck {json.dumps(r["stuck"])}'); pg.reload(); ready(pg); continue
        if r['mode'] != 'evening': bad(f'{tag}: ended in mode {r["mode"]}'); pg.reload(); ready(pg); continue
        o = pg.evaluate('__over&&{id:__over.S.id,r:__over.r,q:__over.q,left:__over.left,coins:__over.coins,relaxed:__over.S.relaxed}')
        post = saved(pg)
        if not o: bad(f'{tag}: no "over"'); continue
        ended += 1
        if o['q']: bad(f'{tag}: {o["q"]} jobs left in the queue')
        if o['left']: bad(f'{tag}: left = {o["left"]} at the end')
        if r['minCoins'] < 0 or o['coins'] < 0 or post['coins'] < 0: bad(f'{tag}: negative coins')
        if r['maxQ'] > 10: bad(f'{tag}: {r["maxQ"]} jobs in the queue')
        res, sid = o['r'], o['id']; half = sid.endswith('h'); end = sid.startswith('e')
        want = pre['coins'] + res['coins'] + res['bonus']
        if post['coins'] != want: bad(f'{tag}: save has {post["coins"]} coins, expected {want}')
        if end:
            if post['best'].get(place) != k: bad(f'{tag}: best[{place}] = {post["best"].get(place)}')
            if sid in post['days'] or post['done'] != 40: bad(f'{tag}: an endless day wrote into days/done')
        else:
            was, now = pre['days'].get(sid, {'n': 0}), post['days'].get(sid)
            if not now or now['n'] != was['n'] + 1: bad(f'{tag}: days[{sid}] = {now}, was {was}')
            if half and not post['half'].get(sid): bad(f'{tag}: half day not marked')
            if not half and post['done'] != max(pre['done'], int(sid[1:])): bad(f'{tag}: done = {post["done"]}')
        lost = pg.evaluate("(()=>{const a=SN.save.d,z=SN.save.check(a),s=o=>JSON.stringify(o,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort()):v);return Object.keys(a).filter(k=>s(a[k])!==s(z[k]))})()")
        if lost: bad(f'{tag}: lost when written: {lost}')
        if not wait(pg, "SN.screens.open==='evening'", tag): continue
        errors(pg, tag); pg.evaluate('SN.errors.length=0')
        if n % 10 == 9: print(f'  {n+1}/{len(runs)} days, {time.time()-t0:.0f} s', flush=True)
    c.close()
    row('days played on the real page', f'{ended}/{len(runs)} to the evening paper (42 story + 30 endless), 5 sizes, 2 languages; longest pause {lull:.0f} s of the day; {frames} real frames; sprites up to {byte/1e6:.0f} MB')

# ---------------------------------------------------------------- 2. the whole story by taps
STATE = '''(()=>{const S=SN.flow.S;return{mode:SN.flow.mode,open:SN.screens.open||null,scene:document.getElementById('scene')?SN.scene.id:null,panel:SN.scene.panel,
  credits:!!document.getElementById('credits'),mini:document.getElementById('mini')?SN.mini.id:null,id:S&&S.id,done:SN.save.d.done,side:!!document.getElementById('bSide'),half:Object.keys(SN.save.d.half)}})()'''
def story(g, patch=None, langs=('ru', 'en')):
    for lang in langs:
        c, pg = g.page(f'story {lang}', save={}, q='?lang=' + lang, lib=False)
        if patch: pg.route('**/js/main.js*', patch); pg.reload(); ready(pg, lib=False)
        pg.evaluate(LIB)
        W, H = 390, 664
        order, played, minis, last, same, t0 = [], [], {}, None, 0, time.time()
        for step in range(9000):
            s = pg.evaluate(STATE)
            key = json.dumps(s, sort_keys=True); same = same + 1 if key == last else 0; last = key
            if same > (900 if s['mini'] else 120): bad(f'story {lang}: nothing moves: {s}'); break
            if s['scene']:
                if not order or order[-1] != ('scene', s['scene']): order.append(('scene', s['scene']))
                pg.touchscreen.tap(W / 2, H * .4); pg.wait_for_timeout(330)
            elif s['credits']:
                if not order or order[-1] != ('credits',): order.append(('credits',))
                pg.touchscreen.tap(W / 2, H * .4); pg.wait_for_timeout(450)
            elif s['mini']:
                minis[s['mini']] = minis.get(s['mini'], 0); h = pg.evaluate('SN.mini.hint()')
                if lang == 'ru':
                    if h: pg.touchscreen.tap(*h); minis[s['mini']] += 1
                    pg.wait_for_timeout(90)
                else:
                    pg.wait_for_timeout(900);
                    if pg.evaluate("!!document.getElementById('bSkipMini')&&!!SN.mini.id"): click(pg, '#bSkipMini', f'story {lang}')
                    pg.wait_for_timeout(400)
            elif s['open'] == 'title': click(pg, '#bPlay', f'story {lang}')
            elif s['open'] == 'clock': click(pg, '#bClock-on', f'story {lang}')
            elif s['open'] == 'card': go_day(pg, f'story {lang} {s["id"]}')
            elif s['mode'] == 'play':
                pg.evaluate('o=>__drive(o)', {'keep': True, 'seed': 1})
                if pg.evaluate("SN.flow.mode==='play'"): bad(f'story {lang}: {s["id"]} stuck'); break
            elif s['open'] == 'evening':
                order.append(('paper', s['id'])); played.append(s['id'])
                wait(pg, "!!document.getElementById('bNext')", f'story {lang}')
                pg.wait_for_timeout(250); click(pg, '#bNext', f'story {lang} {s["id"]}'); pg.wait_for_timeout(450)
            elif s['open'] == 'room':
                pg.wait_for_timeout(250)
                if s['done'] >= 40 and 'd40' in played: break
                click(pg, '#bSide' if s['side'] else '#bGoDay', f'story {lang}'); pg.wait_for_timeout(200)
            else: pg.wait_for_timeout(200)
        shown = set(pg.evaluate('__shown'))
        want = {f's{i:02d}' for i in range(1, 28)}
        shown |= set(pg.evaluate('__shown'))   # those in the middle of a day are turned by the player of the days
        if want - shown: bad(f'story {lang}: scenes never shown: {sorted(want - shown)}')
        if len(played) != 42: bad(f'story {lang}: {len(played)} days played: {played}')
        if ('credits',) not in order: bad(f'story {lang}: no credits')
        d = saved(pg)
        if d['done'] != 40 or not d['flags'].get('end'): bad(f'story {lang}: save done={d["done"]} flags={d["flags"]}')
        at = lambda x: order.index(x) if x in order else -1
        if at(('paper', 'd40')) >= 0 and at(('paper', 'd40')) < at(('credits',)): bad(f'story {lang}: the day 40 evening paper ("Tea: hot") comes before s27 and the credits')
        # after the end: an ordinary Tuesday is open
        click(pg, '#bGoDay', f'story {lang}'); wait(pg, "SN.screens.open==='tuesday'", f'story {lang}')
        done(c, pg, f'story {lang}')
        row(f'story by taps, {lang}', f'{len(shown & want)}/27 scenes, {len(played)}/42 days, credits {"yes" if ("credits",) in order else "NO"}, small games {dict(minis)}, coins {d["coins"]}, {time.time()-t0:.0f} s')

# ---------------------------------------------------------------- 3. layout
NOANIM = '*,*::before,*::after{animation-duration:.01ms!important;animation-delay:0s!important;transition:none!important}'
SCREENS = [('title', {}), ('clock', {}), ('old', {}), ('ded', {}), ('pause', {}), ('settings', {}), ('tips', {}), ('room', {}), ('map', {}), ('shop', {'tab': 'tools'}), ('shop', {'tab': 'home'}), ('shop', {'tab': 'kerchiefs'}), ('album', {'tab': 'photos'}), ('album', {'tab': 'finds'}), ('album', {'tab': 'papers'}), ('album', {'tab': 'masks'}), ('look', {}), ('tuesday', {})]
SETUP = 'SN.test.unlockAll(40);SN.save.d.relaxed=false;SN.save.d.home={sewing:1,radio:1};SN.save.d.ded="Для той, кто всё это читает вслух по вечерам, даже когда чай остыл";SN.save.d.flags.end=1;0'
CARDS = r'''async()=>{const out=[],B=SN.screens,d=SN.save.d,n=f=>new Promise(r=>requestAnimationFrame(()=>r()));
  const key=(k,alt)=>SN.has(k)?k:alt;let cards=0;
  SN.test.still('d5',{t:5,lang:SN.lang});
  const list=SN.days.filter(s=>/^d/.test(s.id));const R=SN.rng(1);for(const p of['mansion','yacht','villa','train','granny'])for(let k=1;k<=3;k++)list.push(SN.day.endless(p,k,SN.rng(p+k)));
  for(const s of list){const id=s.id,end=/^e/.test(id);
    for(const relaxed of[false,true]){d.relaxed=relaxed;B.day(s,{go(){},back(){},clock(){}});cards++;for(const e of __check())out.push('card '+id+': '+e)}
    d.relaxed=false;
    const c=!end&&SN.words.complaint[id]||(id==='d5'?52:0);
    for(const bad of end?[0,1]:[0]){
      B.evening(s,{star:1,moon:0,heart:1,time:599,coins:157,bonus:145,find:s.find||(end?null:'sock2'),disguise:s.disguise||'palm'},{snap:null,photo:!!s.photo,news:bad?'news.bad3':key(end?'news.tue'+(1+SN.hash(id+s.place)%5):'news.'+id,'news.d1'),elbow:key(end?'elbow.tue':'elbow.'+id.slice(1),'elbow.1'),tea:key(end?'tea.tue'+(1+s.n%3):'tea.'+id,'tea.d1'),complaint:c&&'complaint.'+c,next(){}});
      cards++;await n();for(const e of __check()){out.push('paper '+id+': '+e)}
      const x=document.querySelector('.scr:not(.out) .eve'),nx=document.getElementById('bNext');if(x&&nx){const r=nx.getBoundingClientRect(),st=document.getElementById('stage').getBoundingClientRect();if(r.bottom>st.bottom+1)out.push('scroll '+id+': Next is below the screen')}}
  }
  return{out,cards}}'''
def layout(g, sizes=None, langs=('ru', 'en')):
    counts = {'screens': 0, 'cards': 0, 'panels': 0, 'minis': 0, 'bars': 0}; found = {}
    def add(where, what): found.setdefault(what, []).append(where)
    for size in sizes or SIZES:
        for lang in langs:
            tag = f'{size[0]}x{size[1]} {lang}'; t0 = time.time()
            c, pg = g.page(tag, size, q='?lang=' + lang, save={})
            pg.add_style_tag(content=NOANIM)
            pg.evaluate("Promise.all(['900 12px Rubik','700 12px Rubik','500 12px Rubik','400 30px Lobster','600 20px Caveat'].map(f=>document.fonts.load(f,'Да1a'))).then(()=>0)")
            for name, a in SCREENS:
                pg.evaluate(SETUP); pg.evaluate('([n,a])=>{SN.test.screen(n,a)}', [name, {**a, 'lang': lang}]); pg.wait_for_timeout(350 if name in ('map', 'tuesday') else 120); counts['screens'] += 1
                for e in pg.evaluate('__check()'): add(f'{tag} {name} {a.get("tab", "")}', e)
            pg.evaluate(SETUP); r = pg.evaluate(CARDS); counts['cards'] += r['cards']
            for e in r['out']: add(f'{tag} ' + e.split(': ')[0], e.split(': ', 1)[1])
            # panels
            ids = pg.evaluate("Object.keys(SN.scenes).sort().map(k=>[k,SN.scenes[k].length])")
            pg.evaluate('SN.screens.hide()')
            for sid, n in ids:
                for k in range(1, n + 1):
                    res = pg.evaluate('([i,k])=>{SN.test.scene(i,k);return __check()}', [sid, k]); counts['panels'] += 1
                    for e in res: add(f'{tag} {sid}.{k}', e)
                errors(pg, f'{tag} {sid}'); pg.evaluate('SN.errors.length=0')
            pg.evaluate('SN.scene.stop()')
            for k in range(0, 15):
                pg.evaluate('k=>{SN.scene.credits(()=>{},{at:k})}', k); pg.wait_for_timeout(60); counts['panels'] += 1
                for e in pg.evaluate('__check()'): add(f'{tag} credits {k}', e)
            pg.evaluate('SN.scene.stop()'); pg.wait_for_timeout(500)
            # small games, with every line they can say
            says = pg.evaluate('''()=>{const l=[];for(const k in SN.dict)if(/^mini\\./.test(k)&&k!=='mini.skip')for(const s of SN.lines(k,{n:2}))l.push(s.text);return l}''')
            for m in ('flip', 'lullaby', 'seek', 'photo'):
                pg.evaluate('m=>{SN.test.mini(m)}', m); pg.wait_for_timeout(500); counts['minis'] += 1
                for e in pg.evaluate('__check()'): add(f'{tag} mini {m}', e)
                if m == 'flip':
                    for e in pg.evaluate("l=>{const out=[],e=document.querySelector('#mini [aria-live] span');for(const t of l){e.textContent=t;out.push(...__check())}return[...new Set(out)]}", says): add(f'{tag} mini line', e)
                pg.evaluate('SN.mini.close()'); pg.wait_for_timeout(300)
            # bars, slips, bubbles
            res = pg.evaluate('''async l=>{const out=[],n=()=>new Promise(r=>requestAnimationFrame(()=>r()));let count=0;SN.screens.hide();
              const go=id=>{SN.test.still(id,{t:35,seed:2,lang:l,hud:1});const S=SN.flow.S;while(S.q.length<10&&S.items.some(i=>!S.q.includes(i)))S.q.push(S.items.find(i=>!S.q.includes(i)));S.coins=2480;S.left=88;S.n.carry={k:'clothes',n:8,list:[]};SN.hud.update(S,0);return S};
              for(const s of SN.days.filter(s=>/^d/.test(s.id))){const S=go(s.id);count++;for(const e of __check())out.push(s.id+' bars: '+e)}
              const S=go('d5');for(const k in SN.dict){if(!/^(help|faint)\\./.test(k))continue;SN.hud.reset(S);SN.hud.update(S,0);SN.hud.note({icon:'broom',text:SN.t(k),now:1});count++;for(const e of __check())if(!/overlap.*(chain|ticket|#h)/.test(e))out.push(k+': '+e)}
              SN.hud.reset(S);for(const b of document.querySelectorAll('#note'))b.remove();return{out,count}}''', lang)
            counts['bars'] += res['count']
            for e in res['out']: add(f'{tag} ' + e.split(': ')[0], e.split(': ', 1)[1])
            done(c, pg, tag)
            print(f'  {tag}: {time.time()-t0:.0f} s, {len(found)} kinds of complaint so far', flush=True)
    for what, where in found.items(): bad(f'layout: {what} ({len(where)}x, e.g. {"; ".join(where[:3])})')
    row('layout, DOM boxes', f'{len(sizes or SIZES)} sizes x {len(langs)} languages: {counts["screens"]} screens, {counts["cards"]} day cards and papers, {counts["panels"]} scene panels and credit pages, {counts["minis"]} small games, {counts["bars"]} states of the bars and slips; {len(found)} kinds of fault')

# ---------------------------------------------------------------- 4. saves
def corpus():
    full = {'v': 2, 'done': 23, 'half': {'d8h': 1}, 'days': {f'd{i}': {'s': 1, 'm': 0, 'h': i % 2, 't': 100, 'n': 1} for i in range(1, 24)}, 'coins': 700,
            'tools': {'shoes': 2, 'mop': 1, 'wash': 1, 'cook': 1, 'arms': 1, 'beans': 0}, 'home': {'lamp': 1, 'sewing': 1}, 'kerchief': 'dots', 'kerchiefs': {}, 'finds': {'button': 1, 'sock1': 1},
            'photos': {'1': 2, '2': 1}, 'tricks': {'palm': 1}, 'papers': ['d1', 'd2', 'c3'], 'mem': {}, 'vase': 1, 'best': {}, 'seen': {'room': 1, 's01': 1}, 'relaxed': False, 'music': 1, 'fx': 1, 'lang': 'ru', 'ded': '', 'flags': {}}
    v1 = 'starlight-nanny'
    l = [('empty', {}), ('v1 day 1', {v1: '{"lv":1,"st":{},"coins":160,"up":{"shoes":1},"snd":1,"ru":0}'}),
         ('v1 all', {v1: '{"lv":14,"st":{"0":1,"3":1,"11":1},"coins":900,"up":{"shoes":3,"mop":3,"wash":3,"cook":3,"arms":3,"beans":3},"snd":0,"ru":1}'}),
         ('v1 broken', {v1: '{oops'}), ('v2 broken', {KEY: '{oops'}), ('v2 broken, good copy', {KEY: '{oops', KEY + 'b': json.dumps(full)}), ('v2 mid-story', {KEY: json.dumps(full)})]
    R = random.Random(7)
    junk = [None, True, -1, 0, 1, 1e99, 'x', '', 'd999', '<img src=x onerror=alert(1)>', [], {}, [1, 2], {'a': {'b': 1}}, 40, 41, 3.7, '__proto__', 'constructor', 'я' * 500]
    def mutate(o, depth=0):
        for k in list(o):
            x = R.random()
            if x < .18: o[k] = R.choice(junk)
            elif x < .22: del o[k]
            elif isinstance(o[k], dict) and depth < 2: mutate(o[k], depth + 1)
        if R.random() < .2: o[R.choice(['__proto__', 'constructor', 'zzz', 'd40', 'kerchief', 'toString'])] = R.choice(junk)
        return o
    for i in range(60):
        s = json.dumps(mutate(json.loads(json.dumps(full))))
        if i % 10 == 9: s = s[:R.randrange(1, len(s))]
        l.append((f'damaged {i}', {KEY: s}))
    return l

def saves(g):
    c, pg = g.page('saves', lib=False); l = corpus(); visited = 0
    for name, store in l:
        tag = 'save ' + name
        # written by a page that will not write anything itself, then read by a fresh one
        pg.evaluate('s=>{localStorage.clear();for(const k in s)localStorage[k]=s[k]}', store); pg.reload(); ready(pg)
        try:
            if not wait(pg, "SN.screens.open==='title'", tag): continue
            click(pg, '#bPlay', tag); pg.wait_for_timeout(350)
            for _ in range(8):
                s = pg.evaluate(STATE)
                if s['scene']: click(pg, '#bSkip', tag)
                elif s['open'] == 'old': click(pg, '#bOn', tag)
                elif s['open'] == 'clock': click(pg, '#bClock-on', tag)
                elif s['open'] == 'card': go_day(pg, tag); pg.wait_for_timeout(500); break
                elif s['open'] == 'room':
                    for b, back in (('#b-map', 'map'), ('#b-shop', 'shop'), ('#b-album', 'album')):
                        if click(pg, b, tag):
                            wait(pg, f"SN.screens.open==='{back}'", tag); pg.wait_for_timeout(200)
                            if back == 'album':
                                for t in ('finds', 'papers', 'masks', 'photos'): click(pg, f'#tab-{t}', tag); pg.wait_for_timeout(120)
                            click(pg, '#bBack', tag); wait(pg, "SN.screens.open==='room'", tag); pg.wait_for_timeout(150)
                    click(pg, '#bGoDay', tag); pg.wait_for_timeout(350)
                    continue
                pg.wait_for_timeout(350)
            raw = pg.evaluate("document.getElementById('stage').innerText.match(/<[a-z]+\\.[\\w.]+>|undefined|NaN|\\[object/g)")
            if raw: bad(f'{tag}: raw text on screen {raw}')
            if 'starlight-nanny' in store and pg.evaluate('localStorage["starlight-nanny"]') != store['starlight-nanny']: bad(f'{tag}: version 1 save changed')
            visited += 1
        finally:
            errors(pg, tag)
    c.close()
    row('saves through the real page', f'{visited}/{len(l)} (empty, 3 of version 1, broken, copy, 60 damaged): title, play, map, shop, album, a day')

# ---------------------------------------------------------------- 5. events
HIDE = "Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))"
SHOW = "delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))"
def open_day(pg, day, tag, extra=''):
    pg.evaluate("day=>{const d=SN.save.d;SN.test.unlockAll(40);d.relaxed=false;d.seen={room:1,map:6};d.done=+day.replace(/\\D/g,'')-1;d.tools=__bot.tools(__bot.LEVELS[SN.day.get(day).ch]||0);SN.save.write();" + extra + "SN.flow.card(day)}", day)
    return wait(pg, "SN.screens.open==='card'", tag) and go_day(pg, tag)

def reloads(g):
    c, pg = g.page('reload', save={}); n = 0
    def again(tag):
        before = saved(pg); pg.reload(); ready(pg)
        if not wait(pg, "SN.screens.open==='title'", tag): return None
        if saved(pg) != before: bad(f'{tag}: the save changed by reloading')
        return before
    for day, until in (('d5', 30), ('d13', 60), ('d34', 'bed'), ('d40', 20), ('d27', 'evening')):
        tag = f'reload in {day} at {until}'
        if not open_day(pg, day, tag): continue
        pg.evaluate('o=>__drive(o)', {'until': until}); s = again(tag); n += 1
        if s is None: continue
        if s['done'] != int(day[1:]) - 1: bad(f'{tag}: done = {s["done"]}')
        # the scene after an earlier day, if it was never seen, comes first; then the room. (Nothing may lie open when the next day begins)
        click(pg, '#bPlay', tag); wait(pg, "SN.screens.open==='room'||SN.scene.id", tag)
        if pg.evaluate('SN.scene.id'):
            if not pg.evaluate("SN.days.some(s=>s.scene&&s.scene.post===SN.scene.id&&Math.floor(s.n)<=SN.save.d.done)"): bad(f'{tag}: {pg.evaluate("SN.scene.id")} is not owed')
            click(pg, '#bSkip', tag); wait(pg, "SN.screens.open==='room'&&!document.getElementById('scene')", tag)
    # in a scene before a day: shown again
    pg.evaluate("SN.test.unlockAll(40);const d=SN.save.d;d.done=10;d.relaxed=false;d.seen={room:1};SN.save.write();SN.flow.begin('d11')"); pg.wait_for_timeout(900); n += 1
    pg.touchscreen.tap(195, 260); pg.wait_for_timeout(700)
    if again('reload in scene s05') is not None:
        pg.evaluate("SN.flow.begin('d11')"); pg.wait_for_timeout(500)
        if pg.evaluate("SN.scene.id") != 's05': bad('reload in scene s05: the scene is not shown again')
        pg.evaluate('SN.scene.stop()')
    # in a scene after a day (the finale is the one that matters)
    for day, sid, num in (('d3', 's02', 3), ('d40', 's27', 40)):
        tag = f'reload in {sid}, after day {num}'; pg.reload(); ready(pg)
        if not open_day(pg, day, tag): continue
        if num == 40: pg.evaluate("async()=>{await __drive({until:5});SN.emit('over',{S:SN.flow.S,result:SN.sim.result(SN.flow.S)})}")   # the finale comes before the paper, and __drive would skip it
        else: pg.evaluate('o=>__drive(o)', {}); wait(pg, "!!document.getElementById('bNext')", tag); pg.wait_for_timeout(300); click(pg, '#bNext', tag)
        if not wait(pg, f"SN.scene.id==='{sid}'", tag): continue
        pg.wait_for_timeout(600); n += 1
        if again(tag) is None: continue
        click(pg, '#bPlay', tag); pg.wait_for_timeout(1200)
        if pg.evaluate("SN.scene.id") != sid:
            bad(f'{tag}: {sid} is never shown again (only by playing day {num} once more)')
        pg.evaluate('SN.scene.stop()'); pg.reload(); ready(pg)
    # in each small game
    for day, mini, until in (('d8', 'lullaby', None), ('d3', 'lullaby', None), ('d21', 'seek', None), ('d18', 'photo', None)):
        tag = f'reload in the {mini} of {day}'
        if not open_day(pg, day, tag): continue
        pg.evaluate('o=>__drive(o)', {'keep': True})
        if pg.evaluate("SN.flow.mode") != 'mini': continue
        pg.wait_for_timeout(800); n += 1
        s = again(tag)
        if s and s['done'] != int(day[1:]) - 1: bad(f'{tag}: done = {s["done"]}')
    done(c, pg, 'reload')
    row('reload in a day, a scene, a small game', f'{n} reloads')

def hidden(g):
    c, pg = g.page('hidden', save={}); cdp = c.new_cdp_session(pg)
    def away(secs):
        pg.evaluate(HIDE); cdp.send('Page.setWebLifecycleState', {'state': 'frozen'}); time.sleep(secs); cdp.send('Page.setWebLifecycleState', {'state': 'active'}); pg.evaluate(SHOW); pg.wait_for_timeout(500)
    t = 'SN.flow.S.t'
    if open_day(pg, 'd5', 'hidden'):
        pg.evaluate('o=>__drive(o)', {'until': 25}); a = pg.evaluate(t); away(60)
        if pg.evaluate('SN.flow.mode') != 'pause': bad('hidden in a day: not paused')
        if abs(pg.evaluate(t) - a) > .2: bad(f'hidden in a day: the clock ran {pg.evaluate(t)-a:.1f} s')
        click(pg, '#bResume', 'hidden'); pg.wait_for_timeout(600)
        if not pg.evaluate(f'SN.flow.mode==="play"&&{t}>{a}&&{t}<{a}+3'): bad(f'hidden in a day: after resume mode/clock wrong {pg.evaluate("SN.flow.mode")} {pg.evaluate(t)} from {a}')
    pg.evaluate("SN.test.unlockAll(40);SN.save.d.seen={room:1};SN.flow.begin('d11')"); pg.wait_for_timeout(600)
    if pg.evaluate('!!SN.scene.id'):
        p = pg.evaluate('SN.scene.panel'); away(5)
        if pg.evaluate('SN.scene.panel') != p: bad('hidden in a scene: pages turned by themselves')
        pg.evaluate('SN.scene.stop()'); pg.reload(); ready(pg)
    for day in ('d8', 'd21'):
        if not open_day(pg, day, 'hidden mini'): continue
        pg.evaluate('o=>__drive(o)', {'keep': True})
        if pg.evaluate("SN.flow.mode") != 'mini': continue
        pg.wait_for_timeout(1000); away(5)
        if not pg.evaluate('!!SN.mini.id'): bad(f'hidden in the small game of {day}: it was over when we came back')
        click(pg, '#bSkipMini', 'hidden mini'); wait(pg, "SN.flow.mode==='play'", 'hidden mini')
        r = pg.evaluate('o=>__drive(o)', {})
        if r.get('stuck'): bad(f'hidden mini {day}: stuck after {r["stuck"]}')
    done(c, pg, 'hidden')
    row('tab hidden', '60 s in a day (clock stood), 5 s in a scene and two small games')

CANVAS = "(()=>{const c=document.getElementById('g'),V=SN.view;return[c.width,c.height,Math.round(V.vw*V.dpr),Math.round(V.ch*V.dpr),V.vw,document.getElementById('stage').clientWidth,V.k]})()"
def rotation(g):
    c, pg = g.page('rotation', (390, 664), save={}, is_mobile=True); n = 0
    def turn(tag, check=True):
        nonlocal n; n += 1
        for w, h in ((664, 390), (390, 664)):
            pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(600)
            v = pg.evaluate(CANVAS)
            if v[4] != v[5] or (v[0], v[1]) != (v[2], v[3]) or not v[6] > 0: bad(f'rotation {tag} at {w}x{h}: canvas {v}')
        if check:
            for e in pg.evaluate('__check()'): bad(f'rotation {tag}: after turning back: {e}')
        errors(pg, 'rotation ' + tag); pg.evaluate('SN.errors.length=0')
    pg.add_style_tag(content=NOANIM)
    turn('title'); pg.evaluate("SN.test.unlockAll(40);SN.save.d.seen={room:1,map:6};SN.flow.room()"); pg.wait_for_timeout(700); turn('room')
    for b in ('map', 'shop', 'album'):
        click(pg, f'#b-{b}', 'rotation'); pg.wait_for_timeout(600); turn(b); click(pg, '#bBack', 'rotation'); pg.wait_for_timeout(400)
    if open_day(pg, 'd12', 'rotation'):
        pg.evaluate('o=>__drive(o)', {'until': 20}); turn('day', False)
        if pg.evaluate('SN.flow.mode') != 'pause': note('rotation: a phone turned in a day did not pause it (pointer media not matched here)')
        else: click(pg, '#bResume', 'rotation')
        wait(pg, "SN.flow.mode==='play'", 'rotation'); r = pg.evaluate('o=>__drive(o)', {})
        if r.get('stuck'): bad(f'rotation: day stuck afterwards {r["stuck"]}')
        else: wait(pg, "!!document.getElementById('bNext')", 'rotation'); pg.wait_for_timeout(1500); turn('paper')
    pg.evaluate("SN.flow.room();SN.scene.play('s04',()=>{})"); pg.wait_for_timeout(800); turn('scene')
    if pg.evaluate('SN.scene.id') != 's04': bad('rotation: the scene was lost')
    pg.evaluate('SN.scene.stop()')
    for m in ('flip', 'lullaby', 'seek', 'photo'):
        pg.evaluate("m=>{window.__res=null;SN.mini.open(m,{},r=>{window.__res=r})}", m); pg.wait_for_timeout(500); turn('mini ' + m, False); pg.wait_for_timeout(500)
        if pg.evaluate('!!SN.mini.id'): pg.evaluate('SN.mini.close()'); pg.wait_for_timeout(300)
        if not pg.evaluate('!!__res'): bad(f'rotation: the small game {m} never called done')
    # the moon on the title is a button laid over a painting: after the bar slides, is it still on it?
    pg.reload(); ready(pg); pg.set_viewport_size({'width': 390, 'height': 750}); pg.wait_for_timeout(600)
    off = pg.evaluate("(()=>{const m=document.getElementById('moon');if(!m)return null;const a=parseFloat(m.style.top),k=SN.view.vw/400,h=SN.view.vh/k,y=(SN.view.st||0)*400/SN.view.vw+(h<680?58:Math.min(232,Math.max(170,h*.262))-(SN.view.st?40:0));return Math.round(y*k-a)})()")
    if off and abs(off) > 12: bad(f'title: after the height changes by 86 px the moon button is {off} px off the painted moon (js/ui/screens.js title())')
    done(c, pg, 'rotation')
    row('rotation', f'{n} turns there and back: title, room, map, shop, album, day, paper, scene, 4 small games; moon offset after a height change {off} px')

def taps(g):
    c, pg = g.page('taps', save={}); cdp = c.new_cdp_session(pg); n = 0
    def touch(kind, pts): cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': x, 'y': y, 'id': i} for i, (x, y) in pts]})
    def mid(sel):
        b = pg.locator(sel).first.bounding_box(); return (b['x'] + b['width'] / 2, b['y'] + b['height'] / 2)
    def double(sel, gap, tag):
        nonlocal n; n += 1
        pg.wait_for_selector(sel); pg.wait_for_timeout(400); x, y = mid(sel)
        pg.touchscreen.tap(x, y); pg.wait_for_timeout(gap); pg.touchscreen.tap(x, y); pg.wait_for_timeout(900)
        return pg.evaluate(STATE)
    for gap in (60, 180, 320):
        pg.evaluate('localStorage.clear()'); pg.reload(); ready(pg)
        s = double('#bPlay', gap, 'play')
        if s['open'] not in ('clock',): note(f'double tap on Play, {gap} ms apart, lands on {s["open"]}')
        s = double('#bClock-on', gap, 'clock')
        if not (s['scene'] == 's01' or s['open'] == 'card'): bad(f'double tap on the clock choice ({gap} ms): {s}')
        if s['scene'] and pg.evaluate('SN.scene.panel') > 1: note(f'the second of two taps ({gap} ms) on the clock choice turns a page of the prologue')
        pg.evaluate('SN.scene.stop()')
        pg.evaluate("SN.flow.card('d1')"); s = double('#bGo', gap, 'go')
        if s['mode'] != 'play': bad(f'double tap on Go ({gap} ms): {s}')
        pg.evaluate('o=>__drive(o)', {}); pg.wait_for_selector('#bNext'); before = saved(pg)
        s = double('#bNext', gap, 'next')
        if saved(pg)['coins'] != before['coins'] or saved(pg)['done'] != before['done']: bad(f'double tap on Next ({gap} ms) counted the day twice')
        if s['open'] != 'room': note(f'double tap on Next ({gap} ms apart) goes past the room to {s["open"]}/{s["scene"]}')
        pg.evaluate("SN.test.unlockAll(40);const d=SN.save.d;d.done=5;d.seen={room:1,shop:1,map:6};d.tools.shoes=0;d.coins=900;SN.save.write();SN.flow.room()")
        s = double('#b-shop', gap, 'shop-open')
        if s['open'] != 'shop': note(f'double tap on Shop ({gap} ms) lands on {s["open"]}')
        else:
            double('#buy-shoes', gap, 'buy'); lv = pg.evaluate('SN.save.d.tools.shoes')
            if lv > 1: note(f'double tap on a price ({gap} ms apart) buys two levels of the shoes')
        pg.evaluate("SN.flow.room()")
    # two fingers in a day
    if open_day(pg, 'd2', 'two fingers'):
        pg.wait_for_timeout(600)
        pts = pg.evaluate("(()=>{const S=SN.flow.S,V=SN.view;return S.items.slice(0,6).map(i=>[V.ox+i.x*V.k,V.oy+(i.y-6)*V.k])})()")
        for k in range(30):
            a, z = pts[k % len(pts)], pts[(k + 3) % len(pts)]
            touch('touchStart', [(1, a)]); touch('touchStart', [(1, a), (2, z)])
            if k % 2: touch('touchMove', [(1, (a[0] + 40, a[1])), (2, (z[0] - 40, z[1] + 20))])
            if k % 3: touch('touchEnd', [(1, a)])
            touch('touchEnd', []); pg.wait_for_timeout(40); n += 1
        if pg.evaluate('SN.flow.S.q.length') > 10: bad('two fingers: queue longer than 10')
        pg.evaluate('SN.sim.clear(SN.flow.S)')
        # a finger taken away by the system
        touch('touchStart', [(1, pts[0])]); touch('touchCancel', []); pg.wait_for_timeout(100)
        a = pg.evaluate("(()=>{window.__heard=0;for(const e of['queue','refuse','unqueue'])SN.on(e,()=>__heard++);return 0})()"); pg.touchscreen.tap(*pg.evaluate("(()=>{const S=SN.flow.S,V=SN.view,i=S.items.find(i=>!S.q.includes(i));return[V.ox+i.x*V.k,V.oy+(i.y-6)*V.k]})()")); pg.wait_for_timeout(100)
        if pg.evaluate('__heard') <= a: bad('after a cancelled touch the next tap gets no answer')   # a full pair of hands may refuse the job
        r = pg.evaluate('o=>__drive(o)', {})
        if r.get('stuck'): bad(f'two fingers: day stuck {r["stuck"]}')
    # taps while one picture melts into the next, and while pages turn
    for k in range(8):
        pg.evaluate("SN.flow.card('d5')"); pg.wait_for_timeout(k * 60);
        try: pg.tap('#bGo', timeout=2000)
        except Exception: pass
        for _ in range(6): pg.touchscreen.tap(60 + 40 * _, 200 + 50 * _); pg.wait_for_timeout(30)
        pg.evaluate('SN.flow.room()'); pg.touchscreen.tap(195, 560); pg.wait_for_timeout(40); n += 1
    pg.evaluate("SN.flow.room();SN.scene.play('s01',()=>{window.__s=(window.__s||0)+1})")
    for _ in range(120):
        touch('touchStart', [(1, (100, 300))]); touch('touchStart', [(1, (100, 300)), (2, (300, 300))]); touch('touchEnd', []); pg.wait_for_timeout(60)
        if not pg.evaluate('!!SN.scene.id'): break
    # a browser makes no click of two fingers at once, so the scene may still be there: then single taps must lead out of it
    for _ in range(80):
        if not pg.evaluate('!!SN.scene.id'): break
        pg.touchscreen.tap(195, 300); pg.wait_for_timeout(250)
    pg.wait_for_timeout(800)
    if pg.evaluate('window.__s') != 1: bad(f'frantic taps through s01: done called {pg.evaluate("window.__s")} times')
    done(c, pg, 'taps')
    row('double taps, two fingers, taps in transitions', f'{n} sequences at gaps of 60, 180, 320 ms')

def pause(g):
    c, pg = g.page('pause', save={}); counts = {}
    for day in ('d1', 'd5', 'd10', 'd12', 'd23', 'd29', 'd34', 'd40'):
        tag = 'pause ' + day
        if not open_day(pg, day, tag): continue
        # at once, before the picture has melted in
        click(pg, '#bPause', tag); wait(pg, "SN.screens.open==='pause'", tag); click(pg, '#bResume', tag)
        r = pg.evaluate('''async()=>{const F=SN.flow,S=F.S,out={bad:[],n:{}};const f=__frame;let now=0;
          for(let k=0;k<400&&F.mode!=='evening';k++){const d=await __drive({batch:30,until:S.now+4+(k%5)});if(d.stuck){out.bad.push('stuck '+JSON.stringify(d.stuck));break}
            if(F.mode!=='play')continue;const was=[S.t,S.now,S.q.length,S.left,S.phase].join();F.pause();if(F.mode!=='pause'){out.bad.push('no pause in '+S.phase);break}
            out.n[S.phase]=(out.n[S.phase]||0)+1;await f();await f();await f();if([S.t,S.now,S.q.length,S.left,S.phase].join()!==was)out.bad.push('the day went on in pause, phase '+S.phase);
            const c=document.getElementById('g').getBoundingClientRect();const b=document.getElementById('bResume');if(!b){out.bad.push('no Resume');break}
            await new Promise(r=>setTimeout(r,400));b.click();if(F.mode!=='play'){out.bad.push('Resume did not resume, '+F.mode);break}}
          if(F.mode!=='evening')out.bad.push('day did not end: '+F.mode+' '+S.phase+' '+S.left);
          F.pause();if(F.mode==='pause')out.bad.push('paused on the paper');return out}''')
        for e in r['bad']: bad(f'{tag}: {e}')
        for k, v in r['n'].items(): counts[k] = counts.get(k, 0) + v
    # everything the pause offers, at the very first second of the first day and later
    for when in (0, 25):
        tag = f'pause menu at {when} s'
        pg.evaluate('localStorage.clear()'); pg.reload(); ready(pg); pg.evaluate("SN.save.d.relaxed=false;SN.flow.card('d1')"); go_day(pg, tag)
        if when: pg.evaluate('o=>__drive(o)', {'until': when})
        click(pg, '#bPause', tag); wait(pg, "SN.screens.open==='pause'", tag)
        for b in ('#set-music', '#set-fx', '#set-lang', '#set-clock', '#set-clock'):
            pg.wait_for_timeout(350); click(pg, b, tag)
        pg.wait_for_timeout(350); click(pg, '#bHelp', tag); wait(pg, "SN.screens.open==='tips'", tag); pg.wait_for_timeout(350); click(pg, '#bBack', tag); wait(pg, "SN.screens.open==='pause'", tag)
        pg.wait_for_timeout(350); click(pg, '#bResume', tag); wait(pg, "SN.flow.mode==='play'", tag)
        pg.wait_for_timeout(600)
        raw = pg.evaluate("document.getElementById('stage').innerText.match(/<[a-z]+\\.[\\w.]+>/g)")
        if raw: bad(f'{tag}: raw keys {raw}')
        # a real tap must still work and the day must still end
        q = pg.evaluate("(()=>{const S=SN.flow.S,V=SN.view,i=S.items.find(i=>!S.q.includes(i));return i?[V.ox+i.x*V.k,V.oy+(i.y-6)*V.k]:null})()")
        if q: pg.touchscreen.tap(*q); pg.wait_for_timeout(150)
        if q and not pg.evaluate('SN.flow.S.q.length||SN.flow.S.n.job?1:0'): bad(f'{tag}: a tap after resume does nothing')
        r = pg.evaluate('o=>__drive(o)', {})
        if r.get('stuck') or r['mode'] != 'evening': bad(f'{tag}: the day does not end {r.get("stuck") or r["mode"]}')
        click(pg, '#bNext', tag); pg.wait_for_timeout(500)
    # leave the day
    if open_day(pg, 'd5', 'leave'):
        click(pg, '#bPause', 'leave'); pg.wait_for_timeout(350); click(pg, '#bQuit', 'leave'); pg.wait_for_timeout(350); click(pg, '#bQuit', 'leave'); wait(pg, "SN.screens.open==='room'", 'leave')
    done(c, pg, 'pause')
    row('pause at every moment', f'{sum(counts.values())} pauses in 8 days {counts}, plus every button of the pause at 0 and 25 s')

def events(g):
    for f in (reloads, hidden, rotation, taps, pause):
        try: f(g)
        except Exception as e: bad(f'{f.__name__}: the test broke off: {str(e)[:600]}')

# ---------------------------------------------------------------- 6. the monkey
def monkey(g, secs):
    c, pg = g.page('monkey', save={}); cdp = c.new_cdp_session(pg); R = random.Random(11)
    days6 = ('d2', 'd12', 'd23', 'd27', 'd34', 'd40'); total = {'taps': 0, 'swipes': 0, 'two': 0, 'pauses': 0, 'reopened': 0}
    def touch(kind, pts): cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': x, 'y': y, 'id': i} for i, (x, y) in enumerate(pts)]})
    finished = 0
    for i, day in enumerate(days6):
        tag = 'monkey ' + day; size = SIZES[i % 5]; W, H = size
        pg.set_viewport_size({'width': W, 'height': H}); pg.reload(); ready(pg)
        if not open_day(pg, day, tag): continue
        end = time.time() + secs / len(days6); k = 0; away = 0
        xy = lambda: (R.uniform(1, W - 1), R.uniform(1, H - 1))
        while time.time() < end:
            k += 1; x = R.random()
            if x < .74: a = xy(); touch('touchStart', [a]); touch('touchEnd', []); total['taps'] += 1
            elif x < .86:
                a = xy(); touch('touchStart', [a])
                for _ in range(R.randrange(2, 7)): a = (a[0] + R.uniform(-90, 90), a[1] + R.uniform(-90, 90)); touch('touchMove', [a])
                if R.random() < .1: touch('touchCancel', [])
                else: touch('touchEnd', [])
                total['swipes'] += 1
            elif x < .93: a, b = xy(), xy(); touch('touchStart', [a]); touch('touchStart', [a, b]); touch('touchMove', [xy(), xy()]); touch('touchEnd', []); total['two'] += 1
            elif x < .97:
                for _ in range(8): touch('touchStart', [a := xy()]); touch('touchEnd', [])
                total['taps'] += 8
            else:
                pg.evaluate("(()=>{const b=document.getElementById('bPause');if(SN.flow.mode==='play')b.click()})()"); total['pauses'] += 1
            if k % 25 == 0:
                s = pg.evaluate('''(()=>{const S=SN.flow.S;return{mode:SN.flow.mode,open:SN.screens.open||null,same:S&&S.id,coins:S?S.coins:0,left:S?S.left:0,q:S?S.q.length:0,money:SN.save.d.coins,x:S&&S.n.x,y:S&&S.n.y}})()''')
                if s['coins'] < 0 or s['money'] < 0: bad(f'{tag}: negative coins {s}')
                if s['left'] < 0: bad(f'{tag}: left {s["left"]}')
                if s['q'] > 10: bad(f'{tag}: queue {s["q"]}')
                if s['x'] is not None and not (-50 < s['x'] < 450 and -100 < s['y'] < 720): bad(f'{tag}: she walked out of the house {s}')
                if s['mode'] == 'stopped': bad(f'{tag}: the game stopped {s}')
                if s['mode'] in ('play', 'mini', 'scene'):
                    away = 0
                    if s['mode'] == 'play' and k % 50 == 0: pg.evaluate('o=>__drive(o)', {'until': pg.evaluate('SN.flow.S.now+8'), 'keep': True})
                else:
                    away += 1
                    if away > 3:
                        away = 0; total['reopened'] += 1
                        pg.evaluate("d=>{SN.scene.stop();SN.flow.card(d)}", day); pg.wait_for_timeout(300)
                        try: pg.tap('#bGo', timeout=3000)
                        except Exception: pass
        # and after all that the day can still be finished
        for _ in range(30):
            s = pg.evaluate(STATE)
            if s['open'] == 'evening': break
            if s['scene']: pg.evaluate('SN.scene.stop()'); pg.evaluate("SN.flow.room()")
            elif s['open'] == 'pause': click(pg, '#bResume', tag)
            elif s['open'] == 'card': go_day(pg, tag)
            elif s['mode'] == 'play' or s['mini']:
                r = pg.evaluate('o=>__drive(o)', {})
                if r.get('stuck'): bad(f'{tag}: stuck after the monkey {json.dumps(r["stuck"])}'); break
            else: pg.evaluate("d=>{SN.flow.card(d)}", day)
            pg.wait_for_timeout(350)
        if pg.evaluate(STATE)['open'] == 'evening': finished += 1
        else: bad(f'{tag}: did not reach the paper afterwards: {pg.evaluate(STATE)}')
        errors(pg, tag); pg.evaluate('SN.errors.length=0')
    c.close()
    row('monkey', f'{secs} s on {", ".join(days6)}: {total["taps"]} taps, {total["swipes"]} swipes, {total["two"]} two-finger, {total["pauses"]} pauses, {total["reopened"]} times thrown out of the day; {finished}/6 days finished afterwards')

# ---------------------------------------------------------------- 7. surroundings
CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'"
def servers():
    class Game_(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def end_headers(self): self.send_header('Content-Security-Policy', CSP); super().end_headers()
    a = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Game_, directory=os.path.dirname(ROOT)))
    threading.Thread(target=a.serve_forever, daemon=True).start()
    inner = f'http://127.0.0.1:{a.server_port}/{os.path.basename(ROOT)}/index.html'
    class Parent(http.server.BaseHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            box = ' sandbox="allow-scripts"' if 'box' in self.path else ''
            body = f'<!DOCTYPE html><meta name=viewport content="width=device-width,initial-scale=1"><body style="margin:0"><iframe id=f src="{inner}"{box} style="border:0;width:100vw;height:100vh;display:block"></iframe>'.encode()
            if self.path == '/favicon.ico': self.send_response(204); self.end_headers(); return
            self.send_response(200); self.send_header('Content-Type', 'text/html'); self.send_header('Content-Length', str(len(body))); self.end_headers(); self.wfile.write(body)
    b = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Parent)
    threading.Thread(target=b.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{b.server_port}/', inner

def round_trip(pg, fr, tag):
    """title, the prologue, day 1, its paper, the room, the screens, a later day with a small game, a scene"""
    def tap(sel):
        pg.wait_for_timeout(360)
        try: fr.tap(sel, timeout=8000); return True
        except Exception as e: bad(f'{tag}: cannot tap {sel}: {str(e).splitlines()[0]}'); return False
    def until(js):
        try: fr.wait_for_function(js, timeout=20000); return True
        except Exception: bad(f'{tag}: waited for {js}: {fr.evaluate(STATE)}'); return False
    until("SN.screens.open==='title'"); tap('#bPlay'); pg.wait_for_timeout(400); tap('#bClock-on'); pg.wait_for_timeout(800)
    for _ in range(3): pg.touchscreen.tap(195, 260); pg.wait_for_timeout(450)
    if fr.evaluate("!!document.getElementById('bSkip')"): tap('#bSkip')
    until("SN.screens.open==='card'"); pg.wait_for_timeout(500); tap('#bGo'); until("SN.flow.mode==='play'")
    r = fr.evaluate('o=>__drive(o)', {})
    if r.get('stuck') or r['mode'] != 'evening': bad(f'{tag}: day 1 did not end: {r}')
    until("!!document.getElementById('bNext')"); pg.wait_for_timeout(1800); tap('#bNext'); until("SN.screens.open==='room'")
    for b in ('map', 'shop', 'album'):
        pg.wait_for_timeout(400); tap(f'#b-{b}'); until(f"SN.screens.open==='{b}'"); pg.wait_for_timeout(500); tap('#bBack'); until("SN.screens.open==='room'")
    fr.evaluate("SN.test.unlockAll(40);const d=SN.save.d;d.done=20;d.seen={room:1};SN.save.write();SN.flow.card('d21')"); until("SN.screens.open==='card'"); pg.wait_for_timeout(400); tap('#bGo')
    r = fr.evaluate('o=>__drive(o)', {})
    if r.get('stuck') or r['mode'] != 'evening': bad(f'{tag}: day 21 did not end: {r}')
    fr.evaluate("SN.flow.room();SN.scene.play('s27',()=>{window.__fin=1})")
    for _ in range(120):
        if fr.evaluate('window.__fin'): break
        pg.touchscreen.tap(195, 260); pg.wait_for_timeout(450)
    if not fr.evaluate('window.__fin'): bad(f'{tag}: the finale did not end')
    pg.wait_for_timeout(500)
    for e in fr.evaluate('SN.test.errors'): bad(f'{tag}: SN.test.errors: {e}')

def env(g):
    parent, inner = servers()
    def ctx(tag, init=None, **kw):
        c = g.b.new_context(viewport={'width': 390, 'height': 664}, device_scale_factor=1, has_touch=True, **kw)
        for s in init or []: c.add_init_script(s)
        pg = c.new_page(); watch(pg, tag); pg.on('response', lambda r: bad(f'{tag}: {r.status} {r.url}') if r.status >= 400 else None); return c, pg
    watch_csp = "window.__csp=[];document.addEventListener('securitypolicyviolation',e=>__csp.push(e.violatedDirective+' '+e.blockedURI+' '+e.sourceFile+':'+e.lineNumber))"
    # framed, strict policy
    for name, path in (('frame', ''), ('sandboxed frame', '?box')):
        c, pg = ctx(name, [watch_csp]); pg.goto(parent + path)
        fr = pg.frame_locator('#f').locator('body'); fr.wait_for()
        f = next(f for f in pg.frames if f.url.startswith(inner)); f.wait_for_function('window.SN&&SN.test&&SN.flow'); f.evaluate(LIB)
        try: round_trip(pg, f, name)
        except Exception as e: bad(f'{name}: broke off: {str(e)[:500]}')
        v = f.evaluate('__csp')
        for e in set(v): bad(f'{name}: policy violation: {e}')
        kept = f.evaluate(f'(()=>{{try{{return !!localStorage["{KEY}"]}}catch(e){{return "refused"}}}})()')
        fonts = f.evaluate("[...document.fonts].filter(f=>f.status==='loaded').length")
        c.close(); row(name + ' with the strict policy', f'title to paper, map, shop, album, day 21, finale and credits; {len(v)} violations; storage: {kept}; {fonts} fonts loaded')
    cases = [
        ('no localStorage', ["Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new DOMException('denied','SecurityError')}})"], {}),
        ('storage full', ["Storage.prototype.setItem=function(){throw new DOMException('full','QuotaExceededError')}"], {}),
        ('no sound: AudioContext refused', ["window.AudioContext=window.webkitAudioContext=function(){throw new DOMException('no','NotAllowedError')}"], {}),
        ('no sound: resume rejected', ["const P=(window.AudioContext||window.webkitAudioContext).prototype;P.resume=function(){return Promise.reject(new DOMException('no','NotAllowedError'))};Object.defineProperty(P,'state',{get(){return'suspended'}})"], {}),
        ('no sound: no AudioContext', ["delete window.AudioContext;delete window.webkitAudioContext;window.AudioContext=undefined;window.webkitAudioContext=undefined"], {}),
        ('less motion', [], {'reduced_motion': 'reduce'}),
        ('fonts blocked', [], {}),
    ]
    for name, init, kw in cases:
        c, pg = ctx(name, init, **kw)
        if name == 'fonts blocked': pg.on('console', lambda m: None); pg.route('**/*.woff2', lambda r: r.fulfill(status=200, body=b''))
        pg.goto(g.url); pg.wait_for_function('window.SN&&SN.test&&SN.flow'); pg.evaluate(LIB)
        try:
            round_trip(pg, pg, name)
            extra = ''
            if name == 'less motion': extra = f', SN.calm={pg.evaluate("SN.calm")}'
        except Exception as e: bad(f'{name}: broke off: {str(e)[:500]}'); extra = ''
        c.close(); row(name, 'title to paper, screens, day 21, finale and credits' + extra)

PARTS = ['days', 'story', 'layout', 'saves', 'events', 'monkey', 'env']
def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('parts', nargs='*'); a.add_argument('--secs', type=int, default=300); a.add_argument('--only', default='')
    a.add_argument('--lang', default=''); a.add_argument('--size', default='')
    o = a.parse_args()
    langs = (o.lang,) if o.lang else ('ru', 'en')
    sizes = [tuple(map(int, s.split('x'))) for s in o.size.split(',')] if o.size else None
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-background-networking', '--disable-component-update'])
        g = Game(b, shots.serve())
        for part in o.parts or PARTS:
            t0 = time.time(); print(f'-- {part}', flush=True)
            try:
                if part == 'days': days(g, o.only.split(',') if o.only else None)
                elif part == 'story': story(g, langs=langs)
                elif part == 'layout': layout(g, sizes, langs)
                elif part == 'monkey': monkey(g, o.secs)
                elif part in ('reloads', 'hidden', 'rotation', 'taps', 'pause'): globals()[part](g)
                else: {'saves': saves, 'events': events, 'env': env}[part](g)
            except Exception as e:
                import traceback; traceback.print_exc(); bad(f'{part}: the test broke off: {str(e)[:600]}')
            print(f'-- {part} took {time.time()-t0:.0f} s', flush=True)
        b.close()
    print('\n| check | numbers |\n|---|---|')
    for k, v in ROWS: print(f'| {k} | {v} |')
    if NOTES: print('notes:\n  ' + '\n  '.join(NOTES))
    if ERRS: sys.exit(f'soak: {len(ERRS)} FAILED\n  ' + '\n  '.join(ERRS))
    print('soak: ok')
if __name__ == '__main__': main()
