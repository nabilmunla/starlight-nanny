#!/usr/bin/env python3
"""Speed and memory (ARCHITECTURE 8), 390x664 at 3 px to the px: level 3, the fullest level of each house, and the one in the rain.
And the way from house to house.

  flock /tmp/sn3.lock python3 v3/tests/perf.py [l3 l9 l10 l20 l26 l30 l38 l40 l43 l45 l50]

  script   a step of the rules, the effects, the bar and the drawing calls of one frame      at most 5 ms
  drawn    the same with the picture really finished (no graphics card here)                 at most 34 ms
  prepare  world picture, sprites and red glows from nothing                                 at most 1.5 s
  move     from a house to the other one: files, freeing, painting, until the button leads on           at most 2.5 s;
           after there and back twice the pictures take no more than after the first time
  30       a phone that saves power draws 30 pictures a second and keeps all details; at 25 it is slow and loses them
  memory   world picture and the small copy 36 MB, sprites, glows and the pictures of resting people 45 MB, with the canvas of the page 90 MB
The machine is shared: each time is the best of several short rounds. Beside it stands what a fixed piece of drawing takes at
that moment; the limits are not stretched by it."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shots
from playwright.sync_api import sync_playwright

ARGS = shots.ARGS + ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']
LIMIT = {'script': 5.0, 'drawn': 34.0, 'prepare': 1500, 'world': 36, 'sprites': 45, 'all': 90}

JS = r'''async level=>{
  await SN.test.still(level,{t:45,seed:3});
  const S=SN.flow.S,V=SN.cam,g=document.getElementById('g'),x=g.getContext('2d'),small=document.createElement('canvas');small.width=small.height=4;const y=small.getContext('2d',{willReadFrequently:true});
  /* the picture is finished only when somebody reads from it */
  const flush=()=>{y.drawImage(g,0,0,4,4);y.getImageData(0,0,1,1)};
  /* eight to be drawn: the nanny, the family, the baby, and visitors who look like the family */
  const extra=()=>{let i=0;while(S.ppl.length<6){const p=S.ppl[i++%4],c=Object.assign({},p,{x:S.n.x+(S.ppl.length-3)*1.3,y:S.n.y+1.4,path:[],plan:{k:'stand'},dust:null,seat:null,hop:null,fight:0,wait:1e9});S.ppl.push(c)}};extra();
  let clock=50,frames=0,script=1e9,drawn=1e9,worst=0,ref=1e9;
  const w=document.createElement('canvas');w.width=g.width;w.height=g.height;const z=w.getContext('2d',{alpha:false});
  const one=()=>{const t0=performance.now();SN.sim.step(S,1/60);SN.fx.step(1/60);clock+=1/60;SN.render.camera(S,1/60,9);SN.hud.update(S,1/60);SN.render.frame(x,S,clock);const t1=performance.now();flush();return[t1-t0,performance.now()-t0]};
  SN.sim.tap(S,SN.sim.hint(S));for(let i=0;i<10;i++)one();
  for(let r=0;r<8;r++){const a=[],b=[];for(let f=0;f<20;f++){if(!S.q.length&&!S.n.job){const h=SN.sim.hint(S);if(h)SN.sim.tap(S,h)}S.phase='play';const[s,d]=one();a.push(s);b.push(d);frames++}
    a.sort((p,q)=>p-q);b.sort((p,q)=>p-q);script=Math.min(script,a[10]);drawn=Math.min(drawn,b[10]);worst=Math.max(worst,a[18]);
    const t=performance.now();z.drawImage(g,0,0);z.fillStyle='rgba(9,58,82,.4)';z.fillRect(0,0,w.width,w.height);y.drawImage(w,0,0,4,4);y.getImageData(0,0,1,1);ref=Math.min(ref,performance.now()-t);
    await new Promise(r=>setTimeout(r,120))}
  const people=S.ppl.length+2,sprites=(SN.spr.bytes()+SN.render.resting())/1048576,pictures=SN.render.bytes()/1048576-sprites,canvas=g.width*g.height*4/1048576;
  /* from nothing: a hair finer than now, so that everything counts as new */
  let prepare=1e9;const dpr=V.dpr;for(let r=0;r<3;r++){V.dpr=dpr*(1.001+r*.001);const t=performance.now();await SN.render.prepare();prepare=Math.min(prepare,performance.now()-t)}V.dpr=dpr;
  return{script,drawn,script90:worst,prepare,world:pictures,sprites,canvas,all:pictures+sprites+canvas,people,ref,frames,size:g.width+'x'+g.height,left:S.left,errors:SN.errors.slice()}}'''

# the game as it runs by itself: how many frames a second while it is played
LIVE = r'''async level=>{await SN.test.level(level,{seed:4});const S=SN.flow.S;for(let t=0;t<40;t+=.05){SN.sim.step(S,.05);if(!S.q.length&&!S.n.job){const h=SN.sim.hint(S);if(h)SN.sim.tap(S,h)}}
  let n=0,last=performance.now(),long=0;const t0=last;await new Promise(ok=>{const go=now=>{n++;if(now-last>50)long++;last=now;if(!S.q.length){const h=SN.sim.hint(S);if(h)SN.sim.tap(S,h)}if(now-t0<6000)requestAnimationFrame(go);else ok()};requestAnimationFrame(go)});
  return{fps:n/(performance.now()-t0)*1000,long}}'''

# there and back twice, as the travel card does it
MOVE = r'''async()=>{const mb=()=>SN.render.bytes()/1048576,start=mb(),ms=[],size=[];for(const id of['penthouse','chalet','court','steamer','villa','penthouse','chalet','court','steamer','villa']){await new Promise(ok=>setTimeout(ok,300));const t=performance.now();if(!await SN.test.house(id))throw Error(id+' does not come');ms.push(performance.now()-t);size.push(mb())}return{ms,size,start}}'''

# the clock of the pictures by hand: ms between two of them
SAVER = "()=>{let t=0,l=[];window.gap=33.4;window.requestAnimationFrame=f=>{if(l.push(f)===1)setTimeout(()=>{const go=l;l=[];t+=window.gap;for(const f of go)f(t)},0)}}"
PACE = r'''async()=>{const wait=n=>new Promise(ok=>{const go=()=>--n?requestAnimationFrame(go):ok();requestAnimationFrame(go)});
  SN.test.level('l1',{seed:4});await wait(300);const saver=SN.render.low;window.gap=40;await wait(170);const slow=SN.render.low;return{saver,slow,errors:SN.errors.slice()}}'''

def main():
    errs = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
        try:
            t = b.new_context(viewport={'width': 390, 'height': 664}, device_scale_factor=3, has_touch=True)
            rows = []; url = shots.serve()
            for level in sys.argv[1:] or ('l3', 'l9', 'l10', 'l20', 'l26', 'l30', 'l38', 'l40', 'l43', 'l45', 'l50'):   # each on a page of its own: the measuring leaves another density behind
                pg = t.new_page(); pg.on('pageerror', lambda e: errs.append('page: ' + str(e)))
                pg.goto(url); pg.wait_for_function('window.SN&&SN.test&&SN.test.ready', timeout=20000)
                load = pg.evaluate('async()=>{SN.test.calmly=true;await SN.test.ready;return performance.now()}')
                rows.append((level, pg.evaluate(JS, level))); live = pg.evaluate(LIVE, level); errs += pg.evaluate('SN.test.errors'); pg.close()
            pg = t.new_page(); pg.goto(url); pg.wait_for_function('window.SN&&SN.test&&SN.test.ready', timeout=20000); pg.evaluate('SN.test.ready'); move = pg.evaluate(MOVE); errs += pg.evaluate('SN.test.errors'); pg.close()
            pg = t.new_page(); pg.add_init_script('(' + SAVER + ')()'); pg.goto(url); pg.wait_for_function('window.SN&&SN.test&&SN.test.ready', timeout=20000); pg.evaluate('SN.test.ready'); pace = pg.evaluate(PACE); errs += pace['errors']
        finally: b.close()
    over = []
    for l, r in rows:
        print(f"perf {l}, {r['people']} people, canvas {r['size']}: script {r['script']:.1f} ms (nine of ten under {r['script90']:.1f}), drawn {r['drawn']:.1f} ms, prepare {r['prepare']:.0f} ms")
        over += [f'{l}: {k} {r[k]:.1f} over {v}' for k, v in LIMIT.items() if r[k] > v]
    print(f"      world {r['world']:.1f} MB, sprites and glows {r['sprites']:.1f} MB, canvas {r['canvas']:.1f} MB, together {r['all']:.1f} MB; "
          f"a copy of one canvas takes {r['ref']:.1f} ms here; the last one by itself {live['fps']:.0f} frames a second, {live['long']} over 50 ms in 6 s; page ready {load:.0f} ms after it was asked for")
    print(f"      at 30 pictures a second details {'gone' if pace['saver'] else 'kept'}, at 25 {'gone' if pace['slow'] else 'kept'}")
    print(f"      from house to house {', '.join('%.0f' % m for m in move['ms'])} ms; pictures at the start {move['start']:.0f} MB, then {', '.join('%.0f' % m for m in move['size'])} MB")
    if max(move['ms']) > 2500: over.append(f"a change of house takes {max(move['ms']):.0f} ms")
    if any(b > a + 3 for a, b in zip(move['size'], move['size'][5:])): over.append(f"the memory grows with every change of house: {move['size']}")
    if pace['saver'] or not pace['slow']: over.append(f'the pace of the pictures is misjudged: {pace}')
    if errs or over: sys.exit('perf: FAILED\n  ' + '\n  '.join(over + list(dict.fromkeys(errs))))
    print('perf: ok')

if __name__ == '__main__': main()
