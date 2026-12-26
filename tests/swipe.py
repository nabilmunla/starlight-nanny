"""A finger that slides to the right must not send the browser back a page, and the lists must still scroll under a finger.
Chrome takes such a slide for "back" wherever the page allows sideways panning. Run: python3 tests/swipe.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shots, soak
from playwright.sync_api import sync_playwright

bad = []; done = 0
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-background-networking']); g = soak.Game(b, shots.serve())
    for W, H in ((390, 664), (375, 553), (1280, 800)):
        for where in ('title', 'map', 'shop', 'album', 'd34'):
            for fx, fy in ((.3, .57), (.2, .04), (.3, .97)):
                c, pg = g.page('swipe', save={}); pg.set_viewport_size({'width': W, 'height': H}); cdp = c.new_cdp_session(pg); gone = []
                if where == 'd34': soak.open_day(pg, 'd34', 'swipe')
                elif where != 'title': pg.evaluate("w=>{SN.test.unlockAll(40);SN.screens[w]({back(){},go(){},play(){}})}", where)
                pg.wait_for_timeout(500); pg.on('framenavigated', lambda f: gone.append(f.url))
                touch = lambda k, *q: cdp.send('Input.dispatchTouchEvent', {'type': k, 'touchPoints': [{'x': x, 'y': y} for x, y in q]})
                x, y = W * fx, H * fy; touch('touchStart', (x, y))
                for d in (.08, .16, .3, .45, .6): touch('touchMove', (x + W * d, y))
                # after the browser has left, this call never comes back; the page event tells first
                pg.wait_for_timeout(300)
                if not gone: touch('touchEnd')
                pg.wait_for_timeout(500); done += 1
                if gone: bad.append(f'{where} {W}x{H} from {fx},{fy}: the page left')
                elif where in ('shop', 'album') and fy == .57:
                    x, y = W * .5, H * .75; touch('touchStart', (x, y))
                    for d in (.05, .15, .3, .45): touch('touchMove', (x, y - H * d)); pg.wait_for_timeout(30)
                    touch('touchEnd'); pg.wait_for_timeout(300)
                    s = pg.evaluate("(()=>{const l=[...document.querySelectorAll('.scr:not(.out) .page')].filter(e=>e.scrollHeight>e.clientHeight+40);return l.length?Math.max(...l.map(e=>e.scrollTop)):null})()")
                    if s is not None and s < 20: bad.append(f'{where} {W}x{H}: the list does not scroll ({s})')
                    print(f'  {where} {W}x{H}: scrolled by {s}')
                c.close()
    b.close()
bad += soak.ERRS if hasattr(soak, 'ERRS') else []
print(f'swipe: {done} slides,', 'ok' if not bad else f'{len(bad)} FAILED'); [print('  ' + x) for x in bad]; sys.exit(bool(bad))
