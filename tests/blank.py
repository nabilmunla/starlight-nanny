"""When the browser bar moves, the picture must never be painted blank. Looks at the canvas after every size
observer has run, which is what the phone shows. Version 1 failed 29 of 30; it is kept here as the proof."""
import os,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bad=0
from playwright.sync_api import sync_playwright
J="""()=>{const cv=document.getElementById('g'),t=document.createElement('canvas');t.width=t.height=16;const c=t.getContext('2d',{willReadFrequently:true});window.__bad=0;window.__n=0;
const look=()=>{c.clearRect(0,0,16,16);c.drawImage(cv,0,0,16,16);const d=c.getImageData(0,0,16,16).data;let blank=0;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]<12)blank++;__n++;if(blank>128)__bad++};
new ResizeObserver(look).observe(document.getElementById('stage'))}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for f in ('docs/v1/index.html','index.html'):
        pg=b.new_page(viewport={'width':390,'height':664},has_touch=True);pg.route('**/fonts.g*',lambda r:r.abort())
        pg.goto('file://'+ROOT+'/'+f);pg.wait_for_timeout(1500)
        if 'v1' in f: pg.click('#bPlay');pg.click('#xGo')
        else: pg.evaluate("SN.test.still&&0")
        pg.wait_for_timeout(500);pg.evaluate(J)
        for h in list(range(664,750,6))+list(range(750,664,-6)): pg.set_viewport_size({'width':390,'height':h});pg.wait_for_timeout(40)
        
        if 'v1' not in f:bad+=pg.evaluate('__bad')
        print(f,'size changes seen',pg.evaluate('__n'),'shown blank',pg.evaluate('__bad'));pg.close()
    b.close()
print('blank:','ok' if not bad else 'FAILED');sys.exit(bad>0)
