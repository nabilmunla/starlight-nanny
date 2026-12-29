#!/usr/bin/env python3
"""Makes v3/icon-180.png, the picture on the Home Screen: Karina's portrait of the game itself on the turquoise of the bar, 180x180,
full to the corners (the phone rounds them) and without transparency.  flock /tmp/sn3.lock python3 v3/tests/icon.py"""
import base64, io, os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shots
from PIL import Image
from playwright.sync_api import sync_playwright

JS = r'''()=>{const N=720,c=document.createElement('canvas'),p=document.createElement('canvas');c.width=c.height=p.width=p.height=N;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,N);
  g.addColorStop(0,'#7FE0EA');g.addColorStop(.45,'#2BC0D2');g.addColorStop(1,'#0E7F99');x.fillStyle=g;x.fillRect(0,0,N,N);
  SN.people.portrait(p,'dasha','smile');x.drawImage(p,-N*.03,N*.0,N*1.06,N*1.06);return c.toDataURL().slice(22)}'''

def main():
    out = os.path.join(shots.ROOT, 'icon-180.png')
    with sync_playwright() as p:
        b = shots.launch(p)
        try: png = shots.open_page(b, '390x664', 1).evaluate(JS)
        finally: b.close()
    Image.open(io.BytesIO(base64.b64decode(png))).convert('RGB').resize((180, 180), Image.LANCZOS).save(out, optimize=True)
    print(out, os.path.getsize(out), 'bytes')

if __name__ == '__main__': main()
