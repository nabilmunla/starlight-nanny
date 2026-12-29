#!/usr/bin/env python3
"""No flickering (ARCHITECTURE 8). Two watchers look at every frame.

  flock /tmp/sn3.lock python3 v3/tests/flicker.py [part ...] [--keep]      parts: self play cards house turn bar (none: all)

  canvas  inside the page: after every animation frame, once the browser has had its paint, the canvas of the game is read
          (and the pictures on a card). Fails on a frame that is empty, black, white or one flat colour, on a canvas that leaves the
          task that resized it with nothing on it, and on a brightness jump that is there in one frame and gone in the next:
          2.5 of 255 for the whole picture, 20 for one of 24 pieces.
  screen  the whole page as the compositor sends it out (DevTools screencast, so cards, bar and plates are in it): no empty, black or
          white picture, and no picture that is shorter than 100 ms and darker or lighter than both its neighbours.
  self    first the watchers themselves: an emptied canvas, a dark frame and a black card must be noticed.
--keep puts the bad pictures of the screen watcher into /tmp/sn3/flicker."""
import base64, io, os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
import shots
from playwright.sync_api import sync_playwright

KEEP = '--keep' in sys.argv
ARGS = shots.ARGS + ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']
errs = []

WATCH = r'''()=>{const W=192,H=288,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true}),g=document.getElementById('g'),
  F=window.__f={n:0,sizes:0,bad:[],on:false,worst:[0,0]};
  const say=(kind,v,at)=>{if(F.bad.length<100)F.bad.push(kind+' '+Math.round(v*10)/10+' at frame '+at.n+' ('+at.s+')')};
  const state=()=>{const S=SN.flow.S;return SN.flow.mode+'/'+(SN.screens.open||'-')+(S&&SN.flow.mode==='play'?' '+S.id+' t'+S.t.toFixed(1):'')+' '+innerWidth+'x'+innerHeight};
  const p=document.createElement('canvas');p.width=p.height=8;const px=p.getContext('2d',{willReadFrequently:true});
  const blank=e=>{px.clearRect(0,0,8,8);px.drawImage(e,0,0,8,8);const d=px.getImageData(0,0,8,8).data;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]>12&&d[i+3]>6)return false;return true};
  /* a canvas that is emptied has to be painted before its task ends */
  const due=new Set();for(const k of['width','height']){const d=Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,k);Object.defineProperty(HTMLCanvasElement.prototype,k,{configurable:true,get:d.get,set(v){d.set.call(this,v);
    if(this!==g||!F.on)return;F.sizes++;if(due.has(this))return;due.add(this);queueMicrotask(()=>{due.delete(this);if(blank(this))say('emptied canvas',0,{n:F.n,s:state()})})}})}
  /* every pixel counts towards its piece: a picture made small in one go only samples, and a moving palm would look like a flash */
  x.imageSmoothingQuality='high';
  function shot(){x.drawImage(g,0,0,W,H);const d=x.getImageData(0,0,W,H).data,a=new Float32Array(25);let lo=255,hi=0;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=(j*W+i)*4,v=d[k]*.3+d[k+1]*.59+d[k+2]*.11;
      lo=Math.min(lo,v);hi=Math.max(hi,v);a[24]+=v/(W*H);a[Math.min(3,i*4/W|0)+Math.min(5,j*6/H|0)*4]+=v}for(let q=0;q<24;q++)a[q]/=W*H/24;a.flat=hi-lo;a.size=g.width+'x'+g.height;return a}
  /* with --keep: the frame before, the bad one and the one after, side by side */
  const K=[0,1,2].map(()=>document.createElement('canvas'));let kn=0;F.pics=[];
  const hold=()=>{const k=K[kn++%3],w=Math.round(g.width/3),h=Math.round(g.height/3);if(k.width!==w||k.height!==h){k.width=w;k.height=h}k.getContext('2d').drawImage(g,0,0,w,h)};
  const pic=()=>{if(!F.keep||F.pics.length>=8||F.last===F.n)return;F.last=F.n;const o=document.createElement('canvas'),w=K[0].width,h=K[0].height;o.width=w*3+8;o.height=h;const y=o.getContext('2d');for(let i=0;i<3;i++)y.drawImage(K[(kn+i)%3],i*(w+4),0);F.pics.push(o.toDataURL('image/jpeg',.8).slice(23))};
  let A=null,B=null,ab=null;const ch=new MessageChannel();
  ch.port1.onmessage=()=>{if(!F.on){A=B=null;return}const C=shot(),at={n:F.n++,s:state()};if(F.keep)hold();
    if(C.flat<14)say('flat picture',C.flat,at);if(C[24]<14||C[24]>242)say('black or white picture',C[24],at);
    for(const e of document.querySelectorAll('#screen canvas.art'))if(e.width>8&&e.clientWidth>8&&!e.classList.contains('star')&&blank(e))say('empty picture on a card',0,at);
    if(A&&B&&A.size===C.size){for(let i=0;i<25;i++){const u=B[i]-A[i],v=C[i]-B[i],r=Math.min(Math.abs(u),Math.abs(v));if(u*v<0&&Math.abs(C[i]-A[i])<r*.35){const k=i===24?0:1;F.worst[k]=Math.max(F.worst[k],r);if(r>(k?20:2.5))say(k?'one-frame spot':'one-frame blink',r,ab);pic()}}}
    A=B;B=C;ab=at};
  const tick=()=>{requestAnimationFrame(tick);if(F.auto)F.auto();ch.port2.postMessage(0)};requestAnimationFrame(tick);
  F.start=()=>{F.n=F.sizes=0;F.bad=[];F.pics=[];F.worst=[0,0];A=B=null;F.on=true};F.stop=()=>{F.on=false;F.auto=null;return{n:F.n,sizes:F.sizes,bad:F.bad,worst:F.worst,pics:F.pics}}}'''

# somebody quick plays: the hint is tapped, and the rules run `speed` times as fast as the clock
AUTO = r'''speed=>{let w=0,l=performance.now();__f.auto=()=>{const n=performance.now(),d=Math.min(.1,(n-l)/1000);l=n;const S=SN.flow.S;if(!S||SN.flow.mode!=='play')return;
  for(let r=d*(speed-1);r>1e-6&&S.phase==='play';r-=.05){SN.sim.step(S,Math.min(.05,r));SN.fx.step(Math.min(.05,r))}
  if((w+=d)>.12&&S.q.length<2&&S.phase==='play'){w=0;const h=SN.sim.hint(S);if(h)SN.sim.tap(S,h)}}}'''


class Screen:
    """every picture the compositor sends"""
    def __init__(s, ctx, pg):
        s.cdp = ctx.new_cdp_session(pg); s.frames = []; s.on = False; s.pg = pg
        s.cdp.on('Page.screencastFrame', s.got)
    def got(s, e):
        if s.on: s.frames.append((e['metadata']['timestamp'], e['data']))
        try: s.cdp.send('Page.screencastFrameAck', {'sessionId': e['sessionId']})
        except Exception: pass
    def start(s):
        s.frames = []; s.on = True; s.cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 60, 'maxWidth': 480, 'maxHeight': 480, 'everyNthFrame': 1})
    def stop(s, name):
        s.pg.wait_for_timeout(300); s.cdp.send('Page.stopScreencast'); s.on = False
        look = []
        for t, d in s.frames:
            im = Image.open(io.BytesIO(base64.b64decode(d))).convert('L'); a = np.asarray(im.resize((24, 36), Image.BOX), np.float32)
            look.append((t, im.size, float(a.mean()), float(a.std()), a.reshape(6, 6, 4, 6).mean((1, 3)), d))
        bad, worst = [], 0.0
        def keep(i, why):
            bad.append(f'{why} (picture {i} of {len(look)}, {look[i][1][0]}x{look[i][1][1]})')
            if KEEP:
                os.makedirs('/tmp/sn3/flicker', exist_ok=True)
                for j in (i - 1, i, i + 1):
                    if 0 <= j < len(look): open(f'/tmp/sn3/flicker/{name}-{i}-{j - i + 1}.jpg', 'wb').write(base64.b64decode(look[j][5]))
        for i, (t, size, mean, std, tiles, _) in enumerate(look):
            if std < 6 or mean < 12 or mean > 243: keep(i, f'empty, black or white: brightness {mean:.0f}, spread {std:.0f}')
            if 0 < i < len(look) - 1 and look[i - 1][1] == size == look[i + 1][1] and look[i + 1][0] - t < .1:
                u, v = mean - look[i - 1][2], look[i + 1][2] - mean
                if u * v < 0: worst = max(worst, min(abs(u), abs(v)))
                if u * v < 0 and min(abs(u), abs(v)) > 8 and abs(u + v) < .5 * min(abs(u), abs(v)): keep(i, f'one short picture {u:+.0f} of 255')
                du, dv = tiles - look[i - 1][4], look[i + 1][4] - tiles
                spot = np.where((du * dv < 0) & (np.abs(du + dv) < .35 * np.minimum(np.abs(du), np.abs(dv))), np.minimum(np.abs(du), np.abs(dv)), 0)
                if spot.max() > 45: keep(i, f'one short piece of the picture, {spot.max():.0f} of 255')
        return len(look), bad, worst


def main():
    want = [a for a in sys.argv[1:] if a[0] != '-'] or ['self', 'play', 'cards', 'house', 'turn', 'bar']; total = [0, 0]
    with sync_playwright() as p:
        url = shots.serve(); b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)

        def page(name, dpr=2, size=(390, 664)):
            c = b.new_context(viewport={'width': size[0], 'height': size[1]}, device_scale_factor=dpr, has_touch=True); pg = c.new_page()
            pg.on('pageerror', lambda e: errs.append(f'{name}: page: {e}'))
            pg.on('console', lambda m: errs.append(f'{name}: console: {m.text}') if m.type == 'error' else None)
            pg.goto(url + '?lang=ru'); pg.wait_for_function('window.SN&&SN.test&&SN.test.ready', timeout=20000); pg.evaluate('async()=>{SN.test.calmly=true;await SN.test.ready}')
            pg.evaluate(WATCH); pg.evaluate('k=>{__f.keep=k}', KEEP); pg.wait_for_timeout(600); return c, pg, Screen(c, pg)

        def begin(pg, scr): pg.evaluate('__f.start()'); scr.start()

        def report(name, pg, scr, quiet=False):
            n, bad, worst = scr.stop(name.replace(' ', '-')); r = pg.evaluate('__f.stop()')
            if KEEP and not quiet:
                os.makedirs('/tmp/sn3/flicker', exist_ok=True)
                for i, q in enumerate(r['pics']): open(f"/tmp/sn3/flicker/{name.replace(' ', '-')}-canvas{i}.jpg", 'wb').write(base64.b64decode(q))
            if not quiet:
                total[0] += r['n']; total[1] += n
                print(f"flicker {name}: canvas {r['n']} frames, allotted {r['sizes']} times, worst one-frame jump {r['worst'][0]:.1f} whole / {r['worst'][1]:.1f} piece, {len(r['bad'])} bad; screen {n} pictures, worst {worst:.1f}, {len(bad)} bad", flush=True)
                for q in (r['bad'][:8] + bad[:8]): errs.append(f'{name}: {q}')
                errs.extend(f'{name}: game: {e}' for e in pg.evaluate('SN.test.errors'))
                if not r['n'] or not n: errs.append(f'{name}: the watcher saw nothing')
            return r, bad

        def tap(pg, sel, ms=700):
            pg.wait_for_selector(sel, state='visible', timeout=8000); pg.wait_for_timeout(260); pg.locator(sel).first.tap(); pg.wait_for_timeout(ms)
        BIG = '#screen .foot button.big'
        cards = lambda pg, name: pg.wait_for_function(f"SN.screens.open==='{name}'", timeout=20000)

        if 'self' in want:
            c, pg, scr = page('self', 1)
            pg.evaluate("SN.test.level('l1',{seed:1})"); pg.wait_for_timeout(900)
            dark = "{const x=document.getElementById('g').getContext('2d');x.setTransform(1,0,0,1,0,0);x.fillStyle='rgba(0,0,0,.4)';x.fillRect(0,0,4000,4000)}"
            for what, js, kind in ('an emptied canvas', "setTimeout(()=>{const g=document.getElementById('g');g.width=g.width},0)", 'emptied'), ('a dark frame', dark, 'one-frame'):
                begin(pg, scr); pg.evaluate("js=>{let n=0;__f.auto=()=>{if(++n===20)eval(js)}}", js); pg.wait_for_timeout(1500); r, _ = report('self', pg, scr, True)
                if not any(kind in q for q in r['bad']): errs.append(f'self: the canvas watcher does not see {what}')
            begin(pg, scr); pg.wait_for_timeout(300)
            pg.evaluate("()=>{const d=document.createElement('div');d.id='black';d.style.cssText='position:fixed;inset:0;background:#000;z-index:99';document.body.append(d)}"); pg.wait_for_timeout(200)
            pg.evaluate("document.getElementById('black').remove()"); pg.wait_for_timeout(500); _, bad = report('self', pg, scr, True)
            if not any('black' in q for q in bad): errs.append('self: the screen watcher does not see a black card')
            print('flicker self: the watchers see an emptied canvas, a dark frame and a black page'); c.close()

        if 'play' in want:
            # every level in play, fast, to the win wave and the result card
            for level, speed in (('l1', 1), ('l9', 6), ('l10', 6), ('l20', 6), ('l26', 6), ('l30', 6), ('l33', 6), ('l40', 6), ('l43', 6), ('l45', 6), ('l47', 6)):
                c, pg, scr = page('play ' + level)
                pg.evaluate("l=>{SN.test.level(l,{seed:2})}", level); pg.wait_for_timeout(900); begin(pg, scr); pg.evaluate(AUTO, speed)
                try: pg.wait_for_function("SN.screens.open==='result'", timeout=90000)
                except Exception: errs.append(f'play {level}: no result after 90 s')
                pg.wait_for_timeout(1500); report('play ' + level, pg, scr); c.close()
            # a finger on the glass: drags, flings, a pinch
            c, pg, scr = page('drag'); pg.evaluate("SN.test.level('l3',{seed:3})"); pg.wait_for_timeout(900); cdp = scr.cdp; begin(pg, scr)
            def touch(kind, *pts): cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': q[0], 'y': q[1], 'id': i} for i, q in enumerate(pts)]})
            for i in range(10):
                a, z = [(300, 200), (80, 450), (80, 200), (300, 450)][i % 4], [(80, 450), (300, 200), (300, 450), (80, 200)][i % 4]
                touch('touchStart', a)
                for j in range(1, 9): touch('touchMove', (a[0] + (z[0] - a[0]) * j / 8, a[1] + (z[1] - a[1]) * j / 8)); pg.wait_for_timeout(16)
                touch('touchEnd'); pg.wait_for_timeout(250); pg.touchscreen.tap(195, 300)
            for out in (1, -1):
                touch('touchStart', (150, 300), (240, 300))
                for j in range(1, 11): touch('touchMove', (150 - out * j * 7, 300), (240 + out * j * 7, 300)); pg.wait_for_timeout(30)
                touch('touchEnd'); pg.wait_for_timeout(300)
            report('drag', pg, scr); c.close()

        if 'cards' in want:
            c, pg, scr = page('cards'); begin(pg, scr); pg.wait_for_timeout(800)
            tap(pg, '#screen .btn.play', 1200); tap(pg, BIG); tap(pg, BIG); tap(pg, BIG, 1200); cards(pg, 'level'); tap(pg, BIG, 1500)
            tap(pg, '.menu'); tap(pg, '#screen .foot .pair button:nth-child(1)'); tap(pg, BIG); tap(pg, BIG, 1000)
            tap(pg, '.menu'); tap(pg, '#screen .foot > button:not(.big)', 1200); tap(pg, BIG, 1200)
            pg.evaluate(AUTO, 6); cards(pg, 'result'); pg.wait_for_timeout(2000); pg.evaluate('__f.auto=null')
            tap(pg, BIG, 900); pg.wait_for_selector('.btn.price'); tap(pg, BIG, 1200); tap(pg, BIG, 1200); cards(pg, 'level'); tap(pg, BIG, 1500)
            pg.evaluate("()=>{SN.flow.S.clock=SN.flow.S.limit}"); cards(pg, 'over'); pg.wait_for_timeout(900); tap(pg, BIG, 1200); tap(pg, BIG, 1200)
            tap(pg, '.menu'); tap(pg, '#screen .foot .pair button:nth-child(2)', 1500); cards(pg, 'title'); tap(pg, '#screen .link[lang=en]', 1500); tap(pg, '#screen .link[lang=ru]', 1500)
            pg.evaluate("SN.flow.end()"); cards(pg, 'story'); tap(pg, BIG); tap(pg, BIG, 1500); cards(pg, 'ded'); pg.wait_for_timeout(2300); tap(pg, BIG, 1500); cards(pg, 'map')
            pg.evaluate("()=>{for(let i=1;i<11;i++)SN.save.d.lv['l'+i]=SN.save.d.lv['l'+i]||{t:900,star:0,n:1};SN.flow.closing('villa')}"); cards(pg, 'story'); tap(pg, BIG); tap(pg, BIG, 1200); cards(pg, 'gift'); tap(pg, BIG, 1200); cards(pg, 'invite'); tap(pg, '#screen .foot button:not(.big)', 1500); cards(pg, 'title')
            report('cards', pg, scr); c.close()

        if 'house' in want:
            # into the penthouse and back, into the chalet, a phone that is turned on the way, and the evening light
            c, pg, scr = page('house'); pg.evaluate("()=>{const d=SN.save.d;for(let i=1;i<48;i++)d.lv['l'+i]={t:900,star:0,n:1};d.seen['gift-villa']=d.seen['gift-penthouse']=d.seen['gift-chalet']=d.seen['gift-court']=d.seen.fin=d.seen.o3=d.seen.o5=1;SN.flow.title()}"); pg.wait_for_timeout(1000); begin(pg, scr)
            pg.evaluate("delete SN.save.d.lv.l11"); tap(pg, '#screen .btn.play', 1200); cards(pg, 'invite'); tap(pg, BIG, 100); pg.wait_for_selector('.c-way .big:not([disabled])'); pg.wait_for_timeout(700); tap(pg, BIG, 900)
            for _ in range(3): tap(pg, BIG, 600)
            cards(pg, 'level'); tap(pg, BIG, 1500); tap(pg, '.menu'); tap(pg, '#screen .foot .pair button:nth-child(2)', 1200); cards(pg, 'title')
            for level in 'l2', 'l20', 'l26', 'l47', 'l42':
                pg.evaluate("SN.save.d.lv.l11={t:900,star:0,n:1};SN.flow.map()"); pg.wait_for_timeout(500); pg.locator('.num').nth(int(level[1:]) - 1).tap()
                if level == 'l20': pg.wait_for_timeout(250); pg.set_viewport_size({'width': 664, 'height': 390}); pg.wait_for_timeout(1300); pg.set_viewport_size({'width': 390, 'height': 664}); pg.wait_for_timeout(900)
                pg.wait_for_function("SN.screens.open!=='way'&&SN.screens.open!=='map'", timeout=20000); pg.wait_for_timeout(900)
                if pg.evaluate("SN.screens.open==='story'"): tap(pg, BIG, 900)
                cards(pg, 'level'); tap(pg, BIG, 1500); tap(pg, '.menu'); tap(pg, '#screen .foot .pair button:nth-child(2)', 1200); cards(pg, 'title')
            report('house', pg, scr); c.close()

        if 'turn' in want:
            c, pg, scr = page('turn')
            for where, setup in (('in play', "SN.test.level('l3',{seed:2})"), ('on the title', 'SN.flow.title()'), ('on a card', "SN.flow.start('l2')")):
                pg.set_viewport_size({'width': 390, 'height': 664}); pg.evaluate(setup); pg.wait_for_timeout(1200); begin(pg, scr)
                for w, h in ((664, 390), (390, 664), (844, 340), (390, 664), (820, 1100), (390, 664)):
                    pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(1100)
                    if pg.evaluate("SN.flow.mode==='pause'"): pg.wait_for_timeout(900); tap(pg, BIG)
                report('turn ' + where, pg, scr)
            c.close()

        if 'bar' in want:
            heights = list(range(664, 749, 7)) + [748] * 20 + list(range(748, 663, -7)) + [664] * 20
            for how in 'plain', 'safari':
                for what, setup in (('play', "SN.test.level('l2',{seed:2})"), ('title', 'SN.flow.title()'), ('card', "SN.flow.start('l1')")):
                    name = f'bar {how} {what}'; c, pg, scr = page(name); pg.evaluate(setup); pg.wait_for_timeout(1000)
                    if how == 'safari':   # the window as Safari measures it: the two rulers of main.js say 664 and 748
                        pg.evaluate("()=>{const l=[...document.querySelectorAll('#stage>div')],a=l.find(e=>e.style.height==='100svh'),z=l.find(e=>e.style.height==='100lvh');a.style.height='664px';z.style.height='748px'}")
                        pg.set_viewport_size({'width': 390, 'height': 665}); pg.wait_for_timeout(500); pg.set_viewport_size({'width': 390, 'height': 664}); pg.wait_for_timeout(700)
                    if what == 'play': pg.evaluate(AUTO, 2)
                    was = pg.evaluate('SN.cam.k'); begin(pg, scr); scaled = 0
                    for h in heights * 2:
                        pg.set_viewport_size({'width': 390, 'height': h}); pg.wait_for_timeout(16)
                        if how == 'safari' and abs(pg.evaluate('SN.cam.k') - was) > 1e-9: scaled += 1
                    q = pg.evaluate("(()=>{const e=document.getElementById('g'),g=e.getBoundingClientRect(),s=document.getElementById('stage').getBoundingClientRect();return[g.width/e.width-g.height/e.height,g.bottom-s.bottom,g.top-s.top]})()")
                    r, _ = report(name, pg, scr)
                    if scaled: errs.append(f'{name}: the scale of the picture changed {scaled} times')
                    if abs(q[0]) > .002 or q[1] < -1 or abs(q[2]) > .5: errs.append(f'{name}: the canvas is stretched or does not cover the stage, {q}')
                    if how == 'safari' and r['sizes'] > 0: errs.append(f"{name}: the canvas was allotted {r['sizes']} times")
                    c.close()
        b.close()
    print(f'flicker: {total[0]} frames of the canvas and {total[1]} pictures of the page looked at')
    if errs: sys.exit('flicker: FAILED\n  ' + '\n  '.join(dict.fromkeys(errs)))
    print('flicker: ok')

if __name__ == '__main__': main()
