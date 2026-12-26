#!/usr/bin/env python3
"""No flickering: every frame that reaches the screen is looked at.

  python3 tests/flicker.py             everything
  python3 tests/flicker.py steady day bar flow    parts

After each animation frame, once the browser has had its paint, all canvases of the page are laid into one small picture
(26 x 44 for the upper 664 px, in their places, with their opacity). It fails on
  empty   a canvas leaves the task that resized it with nothing on it, or a frame is (nearly) one flat dark colour
  blink   the brightness of the whole picture jumps in one frame (by 2.5 of 255) and is back in the next
  spot    the same for a piece of 1/24 of the picture, strongly: something large was missing or doubled for one frame (20 of 255).
          While a card swings in, a page turns or the picture glides to a new height, much moves: then 9 and 60
  python3 tests/flicker.py day --keep  also puts the frame before, the bad one and the one after into /tmp/starlight/flicker
Parts
  steady  nothing about the quality of the picture changes in play. With a clock of our own, 30 frames a second as in Low Power
          Mode are no slow phone; a phone that stutters is one, but the picture gets simpler on the pause card only. In
          whole minutes of days, looked at in steps of 1/20 s: no transparency that a canvas refuses (it keeps the last one, and a room is white for one
          frame), no light on people that is there in one frame and gone in the next
  day     60 s of the busiest day of two places (three seconds of the day in one of the clock), tapped by itself
  bar     while playing, on the title and in the room: the height slides 664 to 748 and back, as Safari's bar does,
          once as this browser does it (no 100svh to go by) and once as Safari does (100svh and 100lvh differ).
          There nothing may move at all, nor may the canvas be allotted more than twice
  flow    room, card, start of a day, pause and back, tips, evening, a scene opened, turned and closed, the postcards, shop, album"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shots
from playwright.sync_api import sync_playwright
WATCH = r'''()=>{const W=26,H=44,c=document.createElement('canvas');c.width=W;c.height=H;const TALL=664,x=c.getContext('2d',{willReadFrequently:true}),st=document.getElementById('stage'),F=window.__f={n:0,slow:0,sizes:0,bad:[],on:false,log:[],worst:[0,0],gap:0};
  const say=(kind,v,at)=>{if(F.bad.length<200)F.bad.push({kind,v:Math.round(v*10)/10,at:Math.round(at.t),frame:at.n,state:at.s})};
  const state=()=>{const S=SN.flow.S;return SN.flow.mode+'/'+(SN.screens.open||'-')+(SN.scene.id?'/'+SN.scene.id+'.'+SN.scene.panel:'')+(S&&SN.flow.mode==='play'?'/'+S.id+' t'+S.t.toFixed(1)+' '+S.phase:'')+' '+st.clientHeight};
  /* a canvas that is emptied has to be painted before its task ends */
  const D=Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,'width'),E=Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,'height'),p=document.createElement('canvas');p.width=p.height=8;const px=p.getContext('2d',{willReadFrequently:true}),due=new Set();
  const blank=e=>{px.clearRect(0,0,8,8);try{px.drawImage(e,0,0,8,8)}catch(_){return false}const d=px.getImageData(0,0,8,8).data;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]>12&&d[i+3]>6)return false;return true};
  const seen=e=>{if(!e.isConnected||!st.contains(e))return false;const r=e.getBoundingClientRect();return r.width>20&&r.height>20&&(!e.checkVisibility||e.checkVisibility())};
  const mark=e=>{if(!F.on)return;if(e.id==='g')F.sizes++;if(due.has(e))return;due.add(e);queueMicrotask(()=>{due.delete(e);if(e.width>4&&seen(e)&&!e.closest('.item,.nav,.drawer,button')&&blank(e))say('empty',0,{t:performance.now()-F.t0,n:F.n,s:'canvas '+(e.id||e.className||'?')+' after a resize, '+state()})})};
  for(const[k,d]of[['width',D],['height',E]])Object.defineProperty(HTMLCanvasElement.prototype,k,{configurable:true,get:d.get,set(v){d.set.call(this,v);mark(this)}});
  const alpha=e=>{let a=1;for(;e&&e!==st;e=e.parentElement){const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden')return 0;a*=+s.opacity}return a};
  function shot(){const R=st.getBoundingClientRect();x.globalAlpha=1;x.fillStyle='#3A1D3A';x.fillRect(0,0,W,H);
    const put=(e,r,o)=>{x.globalAlpha=o;x.drawImage(e,(r.left-R.left)/R.width*W,(r.top-R.top)/TALL*H,r.width/R.width*W,r.height/TALL*H)};
    for(const e of st.querySelectorAll('canvas,.scr.dim')){const r=e.getBoundingClientRect();if(e.tagName==='CANVAS'){if(e.width<9||r.width<30||r.height<30||e.closest('#bottom,#top,#over'))continue}const o=alpha(e);if(o<.01)continue;
      if(e.tagName==='CANVAS')put(e,r,o);else if(getComputedStyle(e).backgroundImage!=='none'){x.globalAlpha=o*.6;x.fillStyle='#2B1030';x.fillRect(0,0,W,H)}}
    const d=x.getImageData(0,0,W,H).data,a=new Float32Array(25);let lo=255,hi=0;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=(j*W+i)*4,v=d[k]*.3+d[k+1]*.59+d[k+2]*.11;lo=Math.min(lo,v);hi=Math.max(hi,v);a[24]+=v/(W*H);const q=Math.min(3,i*4/W|0)+Math.min(5,j*6/H|0)*4;a[q]+=v}
    for(let q=0;q<24;q++)a[q]/=W*H/24;a.flat=hi-lo;return a}
  /* a card swinging in, a page turning: a slow machine shows two or three frames of it, and what stood between them is no flicker */
  const moving=()=>document.getAnimations().some(a=>{const e=a.effect&&a.effect.target,t=a.effect&&a.effect.getComputedTiming();return e&&t.iterations===1&&a.playState==='running'&&t.duration>=150&&(e.closest('#scene')||e.matches('.scr,.sheet,.news,.eve,.drawer,#credits,#mini'))})||oy!==(oy=SN.view.oy);
  let oy=SN.view.oy;
  /* with --keep: the last three frames as they looked, larger */
  const K=[0,1,2].map(()=>{const k=document.createElement('canvas');k.width=195;k.height=332;return k});let kn=0;F.pics=[];
  const hold=()=>{const k=K[kn++%3],g=k.getContext('2d'),R=st.getBoundingClientRect();g.globalAlpha=1;g.fillStyle='#3A1D3A';g.fillRect(0,0,195,332);for(const e of st.querySelectorAll('canvas,.scr.dim')){const r=e.getBoundingClientRect();if(e.tagName==='CANVAS'&&e.width<9||r.width<20)continue;const o=alpha(e);if(o<.01)continue;g.globalAlpha=o;if(e.tagName==='CANVAS')g.drawImage(e,(r.left-R.left)/2,(r.top-R.top)/2,r.width/2,r.height/2);else if(getComputedStyle(e).backgroundImage!=='none'){g.globalAlpha=o*.6;g.fillStyle='#2B1030';g.fillRect(0,0,195,332)}}};
  const pics=()=>{if(F.keep&&F.pics.length<12){const o=document.createElement('canvas');o.width=600;o.height=332;const g=o.getContext('2d');for(let i=0;i<3;i++)g.drawImage(K[(kn+i)%3],i*200,0);F.pics.push(o.toDataURL())}};
  let A=null,B=null,ab=null,last=0,pg=0,calm=0;const ch=new MessageChannel();
  /* a message comes after the paint of the frame that asked for it: this is what was shown */
  ch.port1.onmessage=()=>{if(!F.on){A=B=null;return}const t=performance.now(),C=shot();if(F.keep)hold();const at={t:t-F.t0,n:F.n++,s:state()};const g=last?t-last:0;F.gap=Math.max(F.gap,g);last=t;if(moving())calm=2;else if(calm)calm--;const skip=calm&&g+pg>110;pg=g;
    if(C.flat<14)say('empty',C.flat,at);
    if(A&&B){const w=(i,m,kind)=>{const u=B[i]-A[i],v=C[i]-B[i],r=Math.min(Math.abs(u),Math.abs(v));if(u*v<0&&Math.abs(C[i]-A[i])<r*.35){const k=i===24?0:1;F.worst[k]=Math.max(F.worst[k],r);if(r>m){if(skip)F.slow++;else{say(kind,r,ab);if(F.last!==F.n){F.last=F.n;pics()}}}}};w(24,calm?9:2.5,'blink');for(let i=0;i<24;i++)w(i,calm?60:20,'spot')}
    A=B;B=C;ab=at};
  const tick=()=>{requestAnimationFrame(tick);if(F.auto)F.auto();ch.port2.postMessage(0)};requestAnimationFrame(tick);
  F.start=()=>{F.t0=performance.now();last=0;F.n=F.sizes=F.gap=F.slow=0;F.bad=[];F.pics=[];F.worst=[0,0];A=B=null;F.on=true};F.stop=()=>{F.on=false;return{n:F.n,sizes:F.sizes,bad:F.bad,pics:F.pics,worst:F.worst,gap:F.gap,slow:F.slow,sec:(performance.now()-F.t0)/1000}}}'''
# somebody quick plays: taps what the hint says; the day runs three times as fast
AUTO = r'''()=>{let w=0,l=performance.now();__f.auto=()=>{const n=performance.now(),d=Math.min(.1,(n-l)/1000);l=n;const F=SN.flow,S=F.S;if(!S||F.mode!=='play')return;for(let r=d*2;r>1e-6&&F.mode==='play';r-=.05)SN.sim.step(S,Math.min(.05,r));if(F.mode!=='play')return;
  if((w+=d)>.25&&S.q.length<3){w=0;const t=SN.sim.hint(S);if(t){const h=SN.sim.hit(S,t);SN.sim.tap(S,t.bubble?h.bx:h.x,t.bubble?h.by:h.y,8)}}}}'''

# a clock of our own: the page believes that so much time has passed between two frames, whatever this machine needs
CLOCK = r'''(()=>{let t=0;const q=[];performance.now=()=>t;window.requestAnimationFrame=f=>{q.push(f);return q.length};window.cancelAnimationFrame=()=>{};
  window.__run=(n,...ms)=>{for(let i=0;i<n;i++){t+=ms[i%ms.length];const l=q.splice(0);for(const f of l)f(t)}}})()'''
STEADY = r'''()=>{const g=document.getElementById('g'),out=[],R=SN.render,V=SN.view,look=()=>[R.low,g.width,V.q,V.k].join();const d=SN.save.d;d.relaxed=true;d.seen.s01=1;SN.flow.card('d1');SN.flow.play();__run(3,16.7);
  const play=(n,...ms)=>{const was=look();for(let i=0;i<n;i++){__run(60,...ms);if(SN.flow.mode!=='play'){out.push('the day has ended');return}if(look()!==was){out.push('in play '+was+' became '+look()+' at '+ms+' ms');return}}},pause=()=>{SN.flow.pause();__run(30,16.7);const l=look();document.getElementById('bResume').click();__run(3,16.7);if(look()!==l)out.push('changed after the pause card');return l};
  const a=look();play(20,16.7);play(20,33.3);if(pause()!==a)out.push('30 a second is taken for a slow phone: '+look());play(6,...Array(24).fill(33.3),60);if(pause()!==a)out.push('30 a second with a hitch is taken for a slow phone: '+look());
  play(12,16.7,33.3);const b=pause();if(b===a)out.push('a phone that stutters gets no simpler picture');play(12,16.7,33.3);const c=pause();if(g.width>=+a.split(',')[1])out.push('a phone that goes on stuttering keeps the finest canvas');play(20,16.7,33.3);return out}'''
WHOLE = r'''day=>{const P=CanvasRenderingContext2D.prototype,A=Object.getOwnPropertyDescriptor(P,'globalAlpha'),dr=P.drawImage,C=SN.cast,N=SN.animals,cd=C.draw,nd=N.draw,V=SN.view,out={},say=(k,v)=>{if(!out[k])out[k]=v};SN.test.still(day,{t:0,seed:2});const S=SN.flow.S,s=V.k*V.dpr/3,g=document.createElement('canvas');g.width=V.vw*V.dpr/3;g.height=V.vh*V.dpr/3;const x=g.getContext('2d');let c=0,w=0,who='',now={},was={};const up=S.P.art.lift,how=p=>p.anim+!!p.hidden+(p.bed||'')+p.asleep+(up&&(up(p)||{k:1}).k<.3?S.t:'');C.draw=function(y,n){if(y===x)who=n;return cd.apply(this,arguments)};N.draw=function(y,n){if(y===x)who=n;return nd.apply(this,arguments)};
  Object.defineProperty(P,'globalAlpha',{configurable:true,get:A.get,set(v){if(!(v>=0&&v<=1))say('globalAlpha '+v+new Error().stack.split('\n')[2].replace(/.*\/js/,' js').replace(/\?[^:]*/,''),day+' t'+S.t.toFixed(2));A.set.call(this,v)}});
  /* the lit edges are kept half as fine as where they go: so they are known */
  P.drawImage=function(...a){if(this===x&&a.length===9&&a[3]===a[7])who=S.who;else if(this===x&&a.length===9&&now[who]&&Math.abs(a[3]*2-a[7])<.01&&Math.abs(a[4]*2-a[8])<.01)now[who][0]=this.globalAlpha;return dr.apply(this,a)};
  try{while(S.phase!=='over'&&S.t<70){SN.sim.step(S,.05);c+=.05;SN.fx.step(.05);if((w+=.05)>.7&&S.q.length<2){w=0;const t=SN.sim.hint(S);if(t){const h=SN.sim.hit(S,t);SN.sim.tap(S,h.x,h.y,8)}}
    now={};for(const p of S.npc)if(p.who!==S.who)now[p.who]=[0,how(p)];now[S.who]=[0,S.n.anim];x.setTransform(s,0,0,s,V.ox*V.dpr/3,V.oy*V.dpr/3);SN.render.frame(x,S,c);for(const n in now)if(was[n]&&was[n][1]===now[n][1]&&Math.abs(now[n][0]-was[n][0])>.28)say('the light on '+n+' jumps',day+' t'+S.t.toFixed(2)+' '+was[n][0].toFixed(2)+' > '+now[n][0].toFixed(2)+' '+now[n][1]);was=now}
  }finally{Object.defineProperty(P,'globalAlpha',A);P.drawImage=dr;C.draw=cd;N.draw=nd}return Object.entries(out).map(e=>e.join(' ')).slice(0,12)}'''
SHINE = r'''()=>{SN.test.still('d2',{t:3,seed:1});const S=SN.flow.S,g=document.getElementById('g'),x=g.getContext('2d'),V=SN.view,r=S.P.rooms[0],s=V.k*V.dpr,c=document.createElement('canvas');c.width=c.height=1;const y=c.getContext('2d',{willReadFrequently:true});
  const at=(now,since)=>{S.now=now;S.rooms[r.id].shineAt=since;x.setTransform(s,0,0,s,V.ox*V.dpr,V.oy*V.dpr);SN.render.frame(x,S,9);y.drawImage(g,V.ox*V.dpr+r.x*s,V.oy*V.dpr+r.y*s,r.w*s,r.h*s,0,0,1,1);const d=y.getImageData(0,0,1,1).data;return d[0]+d[1]+d[2]};return[at(9,-99),at(1.6,0)]}'''

def main():
    keep = '--keep' in sys.argv; want = [a for a in sys.argv[1:] if a[0] != '-'] or ['steady', 'day', 'bar', 'flow']; errs = []; total = 0
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-background-networking', '--disable-component-update'])
        url = shots.serve()
        def page(dpr=2, prep=None):
            c = b.new_context(viewport={'width': 390, 'height': 664}, device_scale_factor=dpr, has_touch=True, locale='ru-RU'); pg = c.new_page()
            pg.on('pageerror', lambda e: errs.append(f'page: {e}')); pg.route('**/fonts.g*/**', lambda r: r.abort())
            if prep: pg.add_init_script(prep)
            pg.goto(url); pg.wait_for_function('window.SN&&SN.test&&SN.screens.open'); pg.wait_for_timeout(700); pg.evaluate(WATCH); pg.evaluate('k=>{__f.keep=k}', keep)
            pg.evaluate("SN.test.unlockAll(40);SN.save.d.relaxed=false;for(const k in SN.scenes)SN.save.d.seen[k]=1;for(const k in SN.dict)if(/^help/.test(k))SN.save.d.seen['h-'+k.slice(5)]=1;0"); return c, pg
        def report(pg, name, most=None):
            nonlocal total
            r = pg.evaluate('__f.stop()'); total += r['n']
            if keep:
                import base64; os.makedirs('/tmp/starlight/flicker', exist_ok=True)
                for i, q in enumerate(r['pics']): open(f"/tmp/starlight/flicker/{name.replace(' ', '-')}-{i}.png", 'wb').write(base64.b64decode(q[22:]))
            print(f"flicker {name}: {r['n']} frames in {r['sec']:.0f} s, canvas allotted {r['sizes']} times, longest gap {r['gap']:.0f} ms, largest one-frame jump {r['worst'][0]:.1f} of 255 (whole), {r['worst'][1]:.1f} (piece); {len(r['bad'])} bad, {r['slow']} put down to a slow machine in a movement")
            for q in r['bad'][:25]: errs.append(f"{name}: {q['kind']} {q['v']} at {q['at']} ms, frame {q['frame']}, {q['state']}")
            if most is not None and r['sizes'] > most: errs.append(f"{name}: the canvas was allotted {r['sizes']} times")
            errs.extend(f'{name}: {e}' for e in pg.evaluate('SN.test.errors'))
        def begin(pg, day):
            pg.evaluate('d=>{SN.flow.card(d)}', day); pg.wait_for_timeout(1200); pg.wait_for_function("SN.flow.mode==='card'"); pg.evaluate('SN.flow.play()'); pg.wait_for_function("SN.flow.mode==='play'")
        # first the watcher itself: version 1's fault (a canvas emptied after its frame) and one frame without light must be noticed
        c, pg = page(1.5); begin(pg, 'd1'); pg.wait_for_timeout(1500)
        for name, js, kind in ('an emptied canvas', "setTimeout(()=>{const g=document.getElementById('g');g.width=g.width},0)", 'empty'), ('a dark frame', "{const x=document.getElementById('g').getContext('2d');x.setTransform(1,0,0,1,0,0);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(0,0,2000,3000)}", 'blink'):
            pg.evaluate("js=>{__f.start();let n=0;__f.auto=()=>{if(++n===20)eval(js)}}", js); pg.wait_for_timeout(1500)
            if kind not in [q['kind'] for q in pg.evaluate('__f.stop()')['bad']]: errs.append(f'the watcher does not see {name}')
        c.close()
        if 'steady' in want:
            c = b.new_context(viewport={'width': 390, 'height': 664}, device_scale_factor=3, has_touch=True); pg = c.new_page(); pg.route('**/fonts.g*/**', lambda r: r.abort()); pg.add_init_script(CLOCK); pg.goto(url); pg.wait_for_function('window.SN&&SN.test')
            r = pg.evaluate(STEADY); errs.extend('steady: ' + q for q in r); c.close(); print(f'flicker steady: 30 a second, a stutter, two pauses; {len(r)} bad')
            c, pg = page(1); q = pg.evaluate(SHINE)
            if abs(q[0] - q[1]) > 6: errs.append(f'steady: the last moment of a shining room is a flash, {q}')
            for day in 'd9', 'd13', 'd23', 'd34':
                r = pg.evaluate(WHOLE, day); errs.extend('steady: ' + q for q in r); print(f'flicker steady {day}: 70 s, {len(r)} bad')
            c.close()
        if 'day' in want:
            for day in 'd9', 'd24':
                c, pg = page(1.5); begin(pg, day); pg.evaluate(AUTO); pg.wait_for_timeout(1500); pg.evaluate('__f.start()')
                for _ in range(60):
                    pg.wait_for_timeout(1000)
                    if pg.evaluate("SN.flow.mode==='evening'"): report(pg, f'day {day}'); pg.evaluate('__f.auto=null'); begin(pg, day); pg.evaluate(AUTO); pg.wait_for_timeout(1500); pg.evaluate('__f.start()')
                report(pg, f'day {day}'); c.close()
        if 'bar' in want:
            heights = list(range(664, 749, 7)) + [748] * 30 + list(range(748, 663, -7)) + [664] * 30
            for how in 'plain', 'safari':
                for what in 'play', 'title', 'room':
                    c, pg = page()
                    if what == 'play': begin(pg, 'd4'); pg.wait_for_timeout(1500)
                    elif what == 'room': pg.evaluate('SN.flow.room()'); pg.wait_for_timeout(1500)
                    else: pg.evaluate('SN.flow.title()'); pg.wait_for_timeout(1500)
                    if how == 'safari':   # the window as Safari measures it: the two rulers of main.js say 664 and 748
                        pg.evaluate("()=>{const l=[...document.querySelectorAll('#stage>div')].filter(e=>/s?l?vh$/.test(e.style.height));l.find(e=>e.style.height==='100svh').style.height='664px';l.find(e=>e.style.height==='100lvh').style.height='748px'}")
                        pg.set_viewport_size({'width': 390, 'height': 665}); pg.wait_for_timeout(500); pg.set_viewport_size({'width': 390, 'height': 664}); pg.wait_for_timeout(700)
                    was = pg.evaluate('[SN.view.k,SN.view.oy]'); pg.evaluate('__f.start()'); moved = 0
                    for _ in range(2):
                        for h in heights:
                            pg.set_viewport_size({'width': 390, 'height': h}); pg.wait_for_timeout(16)
                            if how == 'safari' and pg.evaluate('[SN.view.k,SN.view.oy]') != was: moved += 1
                    if moved: errs.append(f'bar {how} {what}: the picture moved')
                    # nothing stretched: the canvas has its own size, and covers the stage
                    q = pg.evaluate("(()=>{const g=document.getElementById('g').getBoundingClientRect(),s=document.getElementById('stage').getBoundingClientRect(),c=document.getElementById('g');return[g.width/c.width-g.height/c.height,g.bottom-s.bottom,g.top-s.top]})()")
                    if abs(q[0]) > .002 or q[1] < -1 or abs(q[2]) > .5: errs.append(f'bar {how} {what}: canvas {q}')
                    report(pg, f'bar {how} {what}', 0 if how == 'safari' else 16); c.close()
        if 'flow' in want:
            c, pg = page(); pg.evaluate("()=>{delete SN.save.d.seen.s02;SN.save.d.done=2;SN.flow.title()}"); pg.wait_for_timeout(900); pg.evaluate('__f.start()'); go = lambda js, ms=900: (pg.evaluate('()=>{' + js + '}'), pg.wait_for_timeout(ms))
            tap = lambda s, ms=900: (pg.tap(s), pg.wait_for_timeout(ms))
            tap('#bPlay', 1500); tap('#bSet'); tap('#bHelp'); tap('#bBack'); tap('#bMove'); tap('#bBack'); tap('#bOk')
            tap('#b-shop'); tap('#tab-home'); tap('#bBack'); tap('#b-map', 1500); tap('#bBack'); tap('#b-album')
            for t in 'finds', 'papers', 'masks', 'photos': tap('#tab-' + t, 600)
            tap('#bBack'); tap('#bGoDay', 2500); tap('#bClock', 1200); tap('#bClock', 1200); tap('#bGo', 1800); pg.evaluate(AUTO); pg.wait_for_timeout(3000); pg.evaluate('__f.auto=null')
            for _ in range(2): tap('#bPause'); tap('#bHelp', 600); tap('#bBack', 600); tap('#bResume', 1000)
            go("const S=SN.flow.S;SN.emit('over',{S,result:Object.assign(SN.sim.result(S),{star:1,heart:1,coins:40,bonus:40,time:80})})", 3500); tap('#bNext', 2500)
            say = pg.evaluate('SN.scene.id')
            if say != 's02': errs.append(f'flow: scene s02 expected, {say} came')
            for _ in range(2): pg.touchscreen.tap(195, 300); pg.wait_for_timeout(1000); pg.touchscreen.tap(195, 300); pg.wait_for_timeout(1500)
            if pg.evaluate("!!document.getElementById('bSkip')"): tap('#bSkip', 1800)
            report(pg, 'flow'); c.close()
        b.close()
    print(f'flicker: {total} frames looked at')
    if errs: sys.exit('flicker: FAILED\n  ' + '\n  '.join(dict.fromkeys(errs)))
    print('flicker: ok')
if __name__ == '__main__': main()
