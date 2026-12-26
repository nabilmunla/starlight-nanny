"""From one page to the next there is always one that covers the picture: the old page stays until the new one has fully appeared.
Counted frame by frame, at full speed and on a machine six times slower. Run: python3 tests/cover.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shots, soak
from playwright.sync_api import sync_playwright
WATCH = """()=>{window.__g=[];const f=()=>{const n=document.querySelector('.scr.full:not(.out)');
  if(n&&window.__from&&+getComputedStyle(n).opacity<.97&&!document.querySelector('.scr.out'))__g.push(window.__from+' > '+n.dataset.name+', '+(+getComputedStyle(n).opacity).toFixed(2));requestAnimationFrame(f)};requestAnimationFrame(f)}"""
fail = 0
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-background-networking']); g = soak.Game(b, shots.serve())
    for rate, ms in ((1, 1200), (6, 3500)):
        c, pg = g.page('cover', save={}); cdp = c.new_cdp_session(pg)
        pg.evaluate("()=>{SN.test.unlockAll(42);const d=SN.save.d;for(let i=1;i<=12;i++)d.photos[i]=1;d.flags.end=1}"); pg.evaluate(WATCH); cdp.send('Emulation.setCPUThrottlingRate', {'rate': rate}); old = ''
        for w in ('room', 'map', 'room', 'shop', 'room', 'album', 'room', 'album', 'map', 'shop', 'room', 'shop'):
            pg.evaluate("([w,p])=>{window.__from=p;SN.screens[w]({back(){},go(){},play(){},mem(){}})}", [w, old]); pg.wait_for_timeout(ms); old = w
        l = pg.evaluate('__g'); left = pg.evaluate("document.querySelectorAll('.scr').length"); fail += len(l) + (left != 1)
        print(f'cover: {rate} times slower, 12 changes, {len(l)} frames uncovered, {left} page left at the end', l[:5]); c.close()
    b.close()
print('cover:', 'FAILED' if fail or soak.ERRS else 'ok'); sys.exit(bool(fail or soak.ERRS))
