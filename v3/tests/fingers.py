#!/usr/bin/env python3
"""Real touches on a real page: drags and taps do not mix, inertia, pinch, wheel, slip, arrows, pause, turning the phone, a finger from the
edge, a phone on its side with its camera, what the camera of the house can reach, the way through the cards. flock /tmp/sn3.lock python3 v3/tests/fingers.py"""
import os, random, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shots
from playwright.sync_api import sync_playwright

bad, errs = [], []
def ok(c, text):
    print(('ok    ' if c else 'FAIL  ') + text)
    if not c: bad.append(text)

TAPS = r'''async house=>{await SN.test.house(house);const levels=SN.levels.order.filter(l=>SN.houses.of(l)===house);let seed=11;const R=()=>{seed=seed*16807%2147483647;return seed/2147483647},G=()=>Math.sqrt(-2*Math.log(R()+1e-9))*Math.cos(6.2832*R()),V=SN.cam,out={n:0,ok:0,bad:[]};
  const norm=(S,r)=>{if(!r)return'nothing';if(r.type==='f'){for(const p of S.ppl)if(p.dust&&p.dust.for.type==='f'&&p.dust.for.id===r.id)return'who '+p.who;for(const b of S.babies)if(b.crib===r.id)return'who '+b.id}if(r.type==='who'&&S.fight&&S.fight.pair.includes(r.id))return'who '+S.fight.who;return r.type+' '+r.id};
  for(let n=0;n<400&&out.n<100;n++){const l=levels[n%levels.length];await SN.test.still(l,{t:2+R()*60,seed:n+1,cam:[4+R()*20,3+R()*13]});const S=SN.render.S;if(S.phase!=='play')continue;const u=SN.sim.useful(S);
    for(let i=0;i<3&&out.n<100;i++){const r=u[R()*u.length|0],p=SN.render.at(S,r),o=SN.house.byId[r.id],m=r.type==='f'?o.kind==='door'?36:(o.h-(o.z||0))/2+4:r.type==='item'?9:S.babies.some(b=>b.id===r.id)?18:(SN.people.H[r.id]||SN.pets.H[r.id])/2+6,x=(p[0]-V.x)*V.k+V.ox,y=(p[1]+m-V.y)*V.k+V.oy;if(o&&o.kind==='bin'||x<12||x>V.vw-12||y<12||y>V.play-12||x<104&&y<60||x>V.vw-100&&y>V.play-34||SN.render.arrow(x,y))continue;
      const want=norm(S,r);if(want[0]!=='w'&&S.ppl.concat(S.fight||[]).some(q=>(q.dust||q===S.fight)&&Math.hypot(((q.x-q.y)*24-V.x)*V.k+V.ox-x,((q.x+q.y)*12-24-V.y)*V.k+V.oy-y)<34))continue;
      const g=norm(S,SN.render.pick(S,x+G()*5,y+G()*5));out.n++;if(g===want)out.ok++;else out.bad.push(l+': '+want+' gives '+g)}}
  return out}'''

# everything in the house can be brought clear of pill, gauge, broom and bar: each piece, its sign, each free cell. And how much of the view is house at the two ends
REACH = r'''async level=>{await SN.test.still(level,{t:20});const V=SN.cam,R=SN.render,H=SN.house,cams=new Map(),T=[],lost=[],l=V.left,r=V.vw-V.right,t=V.top,p=V.play;
  for(let X=-700;X<=900;X+=16)for(let Y=-300;Y<=800;Y+=16){R.center(...SN.G(X,Y));cams.set(Math.round(V.x)+','+Math.round(V.y),[V.x,V.y])}
  const clear=(x,y,m)=>x>=l+m&&x<=r-m&&y>=t+m&&y<=p-m&&!(x<l+100+m&&y<t+46+m)&&!(x>r-98-m&&y>p-26-m)&&!(x<l+58+m&&y>p-58-m);
  for(const o of H.f){const a=R.at(null,{type:'f',id:o.id});T.push([o.id+' sign',a[0],a[1],20,-22],[o.id,a[0],a[1]+o.h/2+4,8,0])}
  for(let x=0;x<H.W;x++)for(let y=0;y<H.D;y++)if(SN.nav.free(x,y))T.push(['cell '+x+','+y,(x-y)*24,(x+y+1)*12,12,0]);
  for(const q of T)if(![...cams.values()].some(c=>clear((q[1]-c[0])*V.k+V.ox,(q[2]-c[1])*V.k+V.oy+q[4],q[3])))lost.push(q[0]);
  const share=(gx,gy)=>{R.center(gx,gy);let n=0,a=0;for(let y=t;y<p;y+=4)for(let x=l;x<r;x+=4){const g=SN.G((x-V.ox)/V.k+V.x,(y-V.oy)/V.k+V.y);a++;if(g[0]>-3&&g[1]>-3&&g[0]<H.W&&g[1]<H.D)n++}return n/a};
  return{lost,n:T.length,ends:[share(0,21),share(28,0)]}}'''

# whatever calls has a sign or an arrow, wherever the camera stands: each place of the level's timetable calls once, seen from the level's own camera and from a grid of them
CALLS = r'''async level=>{await SN.test.still(level,{t:1});const S=SN.flow.S,V=SN.cam,I=SN.items,x=document.getElementById('g').getContext('2d'),mute=[];let n=0,shown=0;
  for(const[k,at]of[['badge',3],['arrow',4]]){const f=I[k];I[k]=(...a)=>{if(a[at]==='bolt')shown=1;return f(...a)}}
  const cams=[S.lv.cam];for(let a=2;a<28;a+=4)for(let b=2;b<20;b+=3)cams.push([a,b]);
  for(const id of new Set([...S.lv.calls,...S.lv.wishes||[],...S.lv.leaks.map(l=>[0,0,l[1]]),...(S.lv.hunt?S.lv.hunt.places:[]).map(p=>[0,0,p])].map(c=>c[2]).filter(id=>S.f[id]))){const f=S.f[id];f.ask='bolt';f.ring=.3;for(const c of cams){SN.render.center(...c);shown=0;SN.render.frame(x,S,50);n++;if(!shown)mute.push(id+' from '+c)}f.ask=null;f.ring=-1}
  /* people too: on their feet, on the floor in a tantrum, high up */const p=S.ppl[0];p.dust=null;p.ask='bolt';for(const as of[{anim:'stand',z:0},{anim:'tantrum',z:0},{anim:'stand',z:70}]){Object.assign(p,as);for(let a=2;a<28;a+=2)for(let b=2;b<20;b++){SN.render.center(a,b);shown=0;SN.render.frame(x,S,50);n++;if(!shown)mute.push(p.who+' '+as.anim+' '+as.z+' from '+[a,b])}}
  return{n,mute}}'''

def main():
    R = random.Random(4)
    with sync_playwright() as p:
        b = shots.launch(p)
        try:
            pg = shots.open_page(b, '390x664', 3, errs=errs); cdp = pg.context.new_cdp_session(pg); js = pg.evaluate
            def touch(kind, *pts): cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': q[0], 'y': q[1], 'id': i} for i, q in enumerate(pts)]})
            cam = lambda: js('[SN.cam.x,SN.cam.y,SN.cam.k]')
            js('''()=>{window.N={tap:0,queue:0};SN.test.level('l3',{seed:1});const t=SN.sim.tap;SN.sim.tap=(S,r)=>{N.tap++;return t(S,r)};const p=SN.render.pick;SN.render.pick=(...a)=>{N.pick=(N.pick||0)+1;return p(...a)};
                  SN.sim.step=()=>{};SN.on('queue',()=>N.queue++)}''')   # the world stands still, the page does not
            # 20 drags, 0 taps
            moved = 0
            for i in range(20):
                x, y = R.uniform(80, 300), R.uniform(120, 480); a = R.uniform(0, 6.28); l = R.uniform(14, 90); was = cam()
                import math
                touch('touchStart', (x, y))
                for j in range(1, 7): touch('touchMove', (x + math.cos(a) * l * j / 6, y + math.sin(a) * l * j / 6))
                touch('touchEnd'); pg.wait_for_timeout(60); moved += was != cam()
            ok(js('N.pick||0') == 0, f'20 drags give {js("N.pick||0")} taps'); ok(moved >= 15, f'{moved} of 20 drags moved the house')
            # 20 taps with 6 px of tremble
            pg.wait_for_timeout(1200)
            for i in range(20):
                x, y = R.uniform(80, 300), R.uniform(120, 480); was = cam(); touch('touchStart', (x, y))
                for j in range(3): touch('touchMove', (x + R.uniform(-4.2, 4.2), y + R.uniform(-4.2, 4.2)))
                touch('touchEnd'); pg.wait_for_timeout(20)
            ok(js('N.pick') + 0 >= 20 - js('N.arrow||0') and js('N.pick') <= 20, f'20 trembling taps give {js("N.pick")} taps')
            # each thing on the screen is hit in its middle
            js("()=>{const S=SN.flow.S;SN.sim.clear(S);SN.render.free();SN.render.center(14,9)}"); pg.wait_for_timeout(100)
            pts = js('''()=>{const S=SN.flow.S,V=SN.cam;return SN.sim.useful(S).map(r=>{const p=SN.render.at(S,r),o=SN.house.byId[r.id],h=o&&r.type==='f'?o.h/2+4:0;return{r,x:(p[0]-V.x)*V.k+V.ox,y:(p[1]+h+(r.type==='item'?9:0)-V.y)*V.k+V.oy}}).filter(q=>q.x>44&&q.x<V.vw-44&&q.y>60&&q.y<V.play-84)}''')
            hit = 0
            for q in pts:
                got = js('q=>{const r=SN.render.pick(SN.flow.S,q.x,q.y);return r&&r.type+r.id}', q); hit += got == q['r']['type'] + q['r']['id']
                if got != q['r']['type'] + q['r']['id']: print('      ', q['r'], 'gives', got)
            ok(len(pts) >= 8 and hit >= len(pts) - 1, f'{hit} of {len(pts)} things in view are hit in their middle')
            # one real tap: queued, again within .28 s: nothing, later: out
            q = pts[0]; n = lambda: js('SN.flow.S.q.length')
            js('()=>{SN.sim.clear(SN.flow.S);SN.flow.S.t+=1}'); pg.touchscreen.tap(q['x'], q['y']); a1 = n(); pg.touchscreen.tap(q['x'], q['y']); a2 = n(); js('()=>{SN.flow.S.t+=1}'); pg.touchscreen.tap(q['x'], q['y']); a3 = n()
            ok([a1, a2, a3] == [1, 1, 0], f'tap, slip, tap again: queue {a1}, {a2}, {a3}')
            # inertia
            js('SN.render.center(12,9)'); touch('touchStart', (300, 300))
            for j in range(8): touch('touchMove', (300 - j * 12, 300)); pg.wait_for_timeout(12)
            touch('touchEnd'); a = cam(); pg.wait_for_timeout(120); c = cam(); pg.wait_for_timeout(2500); d = cam(); pg.wait_for_timeout(200); e = cam()
            ok(c[0] > a[0] and d == e, f'the house glides on ({a[0]:.0f} -> {d[0]:.0f}) and stops')
            # she works far away, for 4 s nobody has touched anything, the camera sets out: a finger that lands now was aimed before
            r = js('''async()=>{const S=SN.flow.S,V=SN.cam,R=SN.render,cv=document.getElementById('g');SN.sim.clear(S);R.free();R.center(20,5);Object.assign(S.n,{x:3.5,y:15.5});S.q=[{type:'f',id:'basin'}];
              const p=R.at(S,{type:'f',id:'sofa'}),X=(p[0]-V.x)*V.k+V.ox,Y=(p[1]+20-V.y)*V.k+V.oy,x0=V.x;SN.test.last=null;let n=0;
              await new Promise(ok=>{const go=()=>{if(Math.abs(V.x-x0)*V.k>14||n++>900){for(const t of['pointerdown','pointerup'])cv.dispatchEvent(new PointerEvent(t,{pointerId:5,pointerType:'touch',isPrimary:true,clientX:X,clientY:Y}));ok()}else requestAnimationFrame(go)};go()});
              S.q=[];return[SN.test.last&&SN.test.last.id,Math.round((V.x-x0)*V.k)]}''')
            ok(r[0] == 'sofa' and abs(r[1]) > 14, f'the camera sets out ({r[1]} px) while a finger comes down: {r[0]}')
            # pinch
            js('()=>{N.pick=0}'); k = cam()[2]; touch('touchStart', (150, 300), (240, 300))
            for j in range(10): touch('touchMove', (150 - j * 8, 300), (240 + j * 8, 300))
            touch('touchEnd'); pg.wait_for_timeout(60); k2 = cam()[2]; ok(k2 > k * 1.2 and k2 <= 1.5 and js('N.pick') == 0, f'pinch: scale {k:.2f} -> {k2:.2f}, no tap')
            touch('touchStart', (40, 300), (340, 300))
            for j in range(12): touch('touchMove', (40 + j * 12, 300), (340 - j * 12, 300))
            touch('touchEnd'); pg.wait_for_timeout(60); k3 = cam()[2]; ok(.619 <= k3 < .7, f'and back to {k3:.2f}')
            js('()=>{SN.cam.z=1;SN.render.fit();SN.render.center(3,3)}'); pg.wait_for_timeout(100)
            # the arrow with her face
            js("()=>{const n=SN.flow.S.n;n.x=25.5;n.y=11.5}"); pg.wait_for_timeout(100)
            ar = js("()=>{for(let y=20;y<SN.cam.play;y+=6)for(let x=4;x<390;x+=6){const a=SN.render.arrow(x,y);if(a&&Math.abs(a[0]-25.5)<.1)return[x,y]}return null}")
            if ar: pg.touchscreen.tap(*ar); pg.wait_for_timeout(800)
            ok(bool(ar) and js('()=>{const n=SN.flow.S.n;return SN.render.inside((n.x-n.y)*24,(n.x+n.y)*12-35,1)}'), 'her arrow brings the camera to her')
            # the page does not move
            ok(js('scrollX===0&&scrollY===0&&visualViewport.scale===1'), 'the page itself stays where it is')
            # turned: pause, new pictures, no empty canvas
            pg.set_viewport_size({'width': 844, 'height': 340}); pg.wait_for_timeout(400)
            full = "()=>{const c=document.getElementById('g'),t=document.createElement('canvas');t.width=60;t.height=40;const y=t.getContext('2d');y.drawImage(c,0,0,60,40);const d=y.getImageData(0,0,60,40).data,s=new Set();for(let i=0;i<d.length;i+=4)s.add(d[i]>>4<<8|d[i+1]>>4<<4|d[i+2]>>4);return s.size}"
            ok(js(full) > 60 and js('SN.cam.vw') == 844, f'turned: {js(full)} colours on the canvas, mode {js("SN.flow.mode")}')
            pg.close(); pg = shots.open_page(b, '390x664', 2, errs=errs); js = pg.evaluate; js("()=>{SN.test.level('l1',{seed:1})}"); pg.wait_for_timeout(200)
            pg.set_viewport_size({'width': 820, 'height': 1100}); pg.wait_for_timeout(250); m = js('SN.flow.mode'); f = js(full); pg.wait_for_timeout(3500); ok(m == 'pause' and f > 60 and js(full) > 60, f'another density: {m}, never empty ({f} colours)')
            pg.close()
            # a slow phone gets coarser pictures with the next level, not in mid-play when the browser's bar changes the height
            pg = shots.open_page(b, '390x664', 3, errs=errs); js = pg.evaluate; js("()=>{SN.test.level('l1',{seed:1});SN.render.low=2}"); fine = js('SN.spr.q'); pg.wait_for_timeout(200)
            pg.set_viewport_size({'width': 390, 'height': 604}); pg.wait_for_timeout(900); m = [js('SN.flow.mode'), js('SN.cam.vh'), js('SN.spr.q') == fine]
            js("SN.flow.start('l2')"); pg.wait_for_timeout(2500); ok(m == ['play', 604, True] and js('SN.spr.q') == 2 and js('!SN.render.busy'), f'a slow phone, another height in play: {m}; density {fine:.2f}, at the next level {js("SN.spr.q"):.2f}'); pg.close()
            # the thumb: 100 things of all levels on the smallest phone, aimed at their middle with 5 px of tremble; what lies under a sign or in a cloud is not aimed at
            for house in 'villa', 'penthouse', 'chalet', 'court', 'steamer':
                pg = shots.open_page(b, '375x553', 2, errs=errs); r = pg.evaluate(TAPS, house)
                for m in r['bad']: print('      ', m)
                ok(r['n'] == 100 and r['ok'] >= 97, f'{house}: {r["ok"]} of {r["n"]} taps at 375x553 did what was meant'); pg.close()
            # where the camera of the house can go
            for size in ('390x664', '375x553', '844x340', '932x360'):
                for level in 'l3', 'l20', 'l30', 'l40', 'l50':
                    pg = shots.open_page(b, size, 1, errs=errs); r = pg.evaluate(REACH, level); pg.close(); w = min(r['ends'])
                    ok(not r['lost'] and (w >= .35 or size[0] in '89'), f'{size} {level}: {r["n"]} places can be brought clear, at the ends {w:.0%} of the view is house {r["lost"][:5]}')
            for size in '844x340', '390x664':
                for level in 'l7', 'l26', 'l36', 'l39', 'l45', 'l49', 'l50':
                    pg = shots.open_page(b, size, 1, errs=errs); r = pg.evaluate(CALLS, level); pg.close(); ok(r['n'] > 40 and not r['mute'], f'{size} {level}: whatever calls has a sign or an arrow, {r["n"]} looks, {len(r["mute"])} without {r["mute"][:4]}')
            # the pointer of a hint lies on the house: a drag that begins on it moves the house, a tap on it leads to the thing
            pg = shots.open_page(b, '390x664', 2, errs=errs); js = pg.evaluate; cdp = pg.context.new_cdp_session(pg)
            js("()=>{SN.save.d.seen={h2:1,h3:1,h4:1,h7:1};SN.test.level('l7',{seed:3});const S=SN.flow.S;while(S.t<24)SN.sim.step(S,.05);SN.render.center(3,10)}"); pg.wait_for_timeout(400)
            q = js("(r=>[r.left+r.width/2,r.top+r.height/2])(document.querySelector('.point').getBoundingClientRect())"); a = js('SN.cam.x'); touch('touchStart', q)
            for i in range(1, 9): touch('touchMove', (q[0] - 20 * i, q[1]))
            pg.wait_for_timeout(90); touch('touchEnd'); c = js('SN.cam.x'); ok(q[0] > 0 and c > a + 100, f'a drag that begins on the pointer of a hint moves the house ({a:.0f} -> {c:.0f})')
            js('SN.render.center(3,10)'); pg.wait_for_timeout(200); q = js("(r=>[r.left+r.width/2,r.top+r.height/2])(document.querySelector('.point').getBoundingClientRect())"); touch('touchStart', q); touch('touchEnd'); pg.wait_for_timeout(900)
            ok(js("(p=>Math.abs(p[0]-SN.cam.x)*SN.cam.k<SN.cam.vw/2)(SN.render.at(SN.flow.S,{type:'f',id:'win1'}))"), 'a tap on it brings the window into view'); pg.close()
            # a finger that slides in from the edge must not leave the game: the touch is cancelled, still drags, still taps, still wakes the sound
            pg = shots.open_page(b, '390x664', 2, errs=errs); js = pg.evaluate; cdp = pg.context.new_cdp_session(pg)
            js("()=>{window.N={stop:[],pick:0};addEventListener('touchstart',e=>N.stop.push(e.defaultPrevented));SN.test.level('l3',{seed:1});SN.sim.step=()=>{};const p=SN.render.pick;SN.render.pick=(...a)=>{N.pick++;return p(...a)}}")
            quiet = js('SN.audio.stats().state'); touch('touchStart', (4, 300)); touch('touchEnd'); pg.wait_for_timeout(500)
            ok(js('N.stop.join()') == 'true' and js('N.pick') == 1 and [quiet, js('SN.audio.stats().state')] == ['locked', 'running'], f'a tap at x 4: cancelled {js("N.stop")}, {js("N.pick")} tap, sound {quiet} -> {js("SN.audio.stats().state")}')
            js("SN.render.center(12,9)"); a = cam(); touch('touchStart', (4, 300))
            for j in range(1, 9): touch('touchMove', (4 + j * 14, 300))
            touch('touchEnd'); ok(cam()[0] < a[0] - 60 and js('N.pick') == 1, f'a drag from x 4 moves the house ({a[0]:.0f} -> {cam()[0]:.0f})')
            # nor one that slides away from a button of the game: Chrome goes back unless the first move is cancelled
            js("()=>{N.move=[];addEventListener('touchmove',e=>N.move.push(e.defaultPrevented))}"); touch('touchStart', (40, 26))
            for j in range(1, 5): touch('touchMove', (40 + j * 50, 26))
            touch('touchEnd'); ok(js("N.move.length>0&&N.move.every(v=>v)") and js('SN.flow.mode') == 'play', f'a drag that begins on the menu: cancelled {js("N.move")}, mode {js("SN.flow.mode")}')
            # a finger whose end the system swallowed: the next one drags, it does not pinch
            js("()=>{SN.render.free();SN.render.center(12,9);const e=t=>document.getElementById('g').dispatchEvent(new PointerEvent(t,{pointerId:77,pointerType:'touch',isPrimary:true,clientX:50,clientY:200}));e('pointerdown')}"); a = cam(); touch('touchStart', (200, 300))
            for j in range(1, 9): touch('touchMove', (200 + j * 10, 300))
            touch('touchEnd'); c = cam(); ok(c[2] == a[2] and c[0] < a[0] - 40, f'after a lost finger a drag is a drag (scale {a[2]:.2f} -> {c[2]:.2f})')
            # on a card: near the edge cancelled, on buttons and in the middle not, and a long card scrolls under the finger
            pg.close(); pg = shots.open_page(b, '390x520', 2, errs=errs); js = pg.evaluate; cdp = pg.context.new_cdp_session(pg)
            js("()=>{window.N={stop:[]};addEventListener('touchstart',e=>N.stop.push(e.defaultPrevented));SN.test.screen('settings')}"); pg.wait_for_timeout(300)
            for q in ((6, 260), (384, 260), (195, 60)): touch('touchStart', q); touch('touchEnd')
            long_ = js("()=>{const s=document.getElementById('screen');document.querySelector('.card').style.minHeight='900px';s.scrollTop=0;return s.scrollHeight>s.clientHeight+100}"); touch('touchStart', (195, 400))
            for j in range(1, 11): touch('touchMove', (195, 400 - j * 20)); pg.wait_for_timeout(16)
            touch('touchEnd'); pg.wait_for_timeout(200)
            ok(js('N.stop.join()') == 'true,true,false,false' and long_ and js("document.getElementById('screen').scrollTop") > 60, f'cards: cancelled {js("N.stop")}, scrolled by {js("document.getElementById(\"screen\").scrollTop"):.0f}')
            pg.close()
            # on its side the phone has a camera on the left or right: no sign and no arrow behind it
            pg = shots.open_page(b, '844x340', 2, errs=errs); js = pg.evaluate; cdp = pg.context.new_cdp_session(pg)
            cdp.send('Emulation.setSafeAreaInsetsOverride', {'insets': {'left': 59, 'leftMax': 59, 'right': 59, 'rightMax': 59, 'bottom': 21, 'bottomMax': 21}}); pg.wait_for_timeout(500)
            r = js('''async()=>{const V=SN.cam,I=SN.items,out={n:0,bad:[],icons:{},ins:[V.left,V.right,V.vh-V.play]};let on=false;for(const k of['badge','arrow']){const f=I[k];I[k]=(x,X,Y,...a)=>{if(on){const h=k==='badge'?20:16,name=k==='badge'?a[0]:a[1];out.n++;if(k==='arrow')out.icons[name]=1;
                if(X<59+h||X>V.vw-59-h||X<59+98+h&&Y<44+h)out.bad.push(k+' '+name+' '+Math.round(X)+','+Math.round(Y))}return f(x,X,Y,...a)}}
              for(let i=0;i<136;i++){on=false;await SN.test.still(['l3','l7','l9','l10','l12','l17','l18','l20','l22','l26','l29','l33','l36','l40','l45','l47','l49'][i>>3],{t:15+i%64*3,seed:i+1,think:1.5});on=true;for(const c of[[2,18],[26,3],[14,9],[6,4]]){SN.render.center(...c);SN.test.view(...c)}}return out}''')
            ok(r['ins'] == [59, 59, 67] and r['n'] > 300 and not r['bad'], f'on its side: {r["n"]} signs and arrows, {len(r["bad"])} behind the camera or the menu {r["bad"][:4]}')
            ok('coffee' not in r['icons'] and 'broom' not in r['icons'], f'arrows at the edge show {" ".join(sorted(r["icons"]))}'); pg.close()
            # the star beside the name, held: the line of the dedication; own words win, none: the ones that lie in the game, of which only the length is told here. The earlier game has none to give
            pg = shots.open_page(b, '390x664', 2, errs=errs); js = pg.evaluate; cdp = pg.context.new_cdp_session(pg)
            js("()=>localStorage.setItem('starlight-nanny-2','{\"ded\":\"Прежние слова\"}')"); pg.reload(); pg.wait_for_function('window.SN&&SN.test&&SN.test.ready'); js('async()=>{await SN.test.ready}')
            last = lambda: js('SN.save.last()')
            def hold(ms):
                q = js("()=>{const r=document.querySelector('.logo canvas').getBoundingClientRect();return[r.left+r.width*.085,r.top+r.height*.19]}")
                cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': q[0], 'y': q[1]}]}); pg.wait_for_timeout(ms); o = js('SN.screens.open'); cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); pg.wait_for_timeout(260); return o
            def write(t): pg.locator('input.hand').fill(t); pg.locator('#screen button.big').click(); pg.wait_for_timeout(200)
            before = last(); short = hold(1500); pg.wait_for_timeout(1800); still = js('SN.screens.open'); long_ = hold(3300)
            ok([short, still, long_] == ['title', 'title', 'write'], f'the star held for 1.5 s: {short}, {still}; for 3.3 s: {long_}')
            write('Для <b>пробы</b> ' + 'ю' * 80); own = last(); pg.reload(); pg.wait_for_function('window.SN&&SN.test&&SN.test.ready'); js('async()=>{await SN.test.ready}'); kept = last()
            hold(3300); write(''); after = last()
            ok(before == after and len(before) == 30 and own == kept and own.startswith('Для <b>пробы</b> ю') and len(own) == 60, f'last words: {len(before)} signs, by hand {own}, then {len(after)} again')
            ok(js("localStorage.getItem('starlight-nanny-2')") == '{"ded":"Прежние слова"}', 'the earlier save is as it was'); pg.close()
            # through the cards with real clicks
            for lang, size in (('ru', '390x664'), ('en', '844x340')):
                pg = shots.open_page(b, size, 2, lang, errs=errs); js = pg.evaluate; seen = []
                js('''()=>{window.boost=()=>{const S=SN.flow.S;if(SN.flow.mode==='play'){const r=SN.sim.hint(S);if(r&&S.q.length<3)SN.sim.tap(S,r);for(let i=0;i<300&&S.phase==='play';i++){SN.sim.step(S,.05);if(!S.q.length&&!S.n.job){const h=SN.sim.hint(S);if(h)SN.sim.tap(S,h)}}}}}''')
                for i in range(4800):
                    o = js('SN.screens.open')
                    if o and (not seen or seen[-1] != o): seen.append(o)
                    if o == 'title' and 'soon' in seen: break
                    if o: pg.locator('#screen button.big').first.click()
                    else: js('boost()')
                    pg.wait_for_timeout(30)
                n = js('SN.levels.order.length'); house = ['story', 'level', 'result', 'shop'] * 9 + ['story', 'level', 'result', 'story', 'gift']; feast = ['story', 'level', 'result', 'shop'] * 9 + ['story', 'level', 'result', 'gift', 'fin']; want = ['title'] + (house + ['invite', 'way']) * 3 + feast + ['invite', 'way'] + house + ['soon', 'map', 'title']
                ok(seen == want, f'{lang} {size}: through {n} levels to the finale' + ('' if seen == want else ': ' + ' > '.join(seen)))
                ok(js("Object.keys(SN.save.d.lv).length") == n and js("Object.keys(localStorage).sort().join()") == 'starlight-nanny-3,starlight-nanny-3b', 'all levels are saved, under one key and its copy')
                errs.extend('game: ' + e for e in js('SN.test.errors')); pg.close()
        finally: b.close()
    if errs: bad.append('errors'); print('\n'.join(dict.fromkeys(errs)))
    if bad: sys.exit('fingers: FAILED ' + '; '.join(bad))
    print('fingers: ok')

if __name__ == '__main__': main()
