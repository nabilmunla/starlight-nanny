#!/usr/bin/env python3
"""Sound without ears: renders every piece and effect offline, measures them, draws them.

python3 tests/audio.py                everything, table and verdict, pictures to /tmp/starlight/audio
python3 tests/audio.py mansion yacht  only these pieces (no effects)
python3 tests/audio.py --fx           only the effects and the live page
"""
import base64, functools, http.server, json, os, sys, threading
import numpy as np
from scipy import signal
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get('AUDIO_OUT', '/tmp/starlight/audio')
SR = 44100
SEC = 60
PLACES = ['mansion', 'yacht', 'villa', 'train', 'granny', 'winter']
QUIET = {'none', 'hush'}
LULLABY = ('A4:1 D5:1 E5:1 F5:2 E5:1 D5:2 Bb4:1 A4:3 G4:1 Bb4:1 D5:1 C5:2 Bb4:1 A4:2 F4:1 A4:3 '
           'C5:1 F5:1 G5:1 A5:2 G5:1 F5:2 D5:1 C5:3 Bb4:1 D5:1 F5:1 E5:2 C5:1 D5:1 C5:1 G4:1 F4:3')
MOODS = {'villa': {'cosy': .8}, 'finale': {'layers': 0}}
fails = []


def check(ok, what):
    if not ok:
        fails.append(what)
    return ok


def pcm(r):
    return np.frombuffer(base64.b64decode(r['pcm']), dtype='<i2').reshape(-1, 2) / 32767


def loudness(x):
    """BS.1770 integrated loudness with gates, LUFS."""
    b1, a1 = [1.5308412300, -2.6509799952, 1.1690790799], [1, -1.6636551133, .7125954281]
    b2, a2 = [1, -2, 1], [1, -1.9891696737, .9891990358]
    y = signal.lfilter(b2, a2, signal.lfilter(b1, a1, x, axis=0), axis=0)
    n, h = int(.4 * SR), int(.1 * SR)
    p = np.array([np.sum(np.mean(y[i:i + n] ** 2, axis=0)) for i in range(0, max(1, len(y) - n), h)]) + 1e-12
    l = -.691 + 10 * np.log10(p)
    g = p[l > -70]
    if not len(g):
        return -99.
    rel = -.691 + 10 * np.log10(g.mean()) - 10
    return -.691 + 10 * np.log10(p[(l > -70) & (l > rel)].mean())


def measure(x):
    m = x.mean(axis=1)
    f, p = signal.welch(m, SR, nperseg=8192)
    w = int(.05 * SR)
    e = np.sqrt(np.convolve(m ** 2, np.ones(w) / w, 'same'))[::w // 2]
    q, best = 0, 0
    for v in e:
        q = q + 1 if v < .0016 else 0
        best = max(best, q)
    d = np.abs(np.diff(x, axis=0)).max()
    return dict(lufs=loudness(x), hi=100 * p[f > 8000].sum() / p.sum(), mid=100 * p[f > 3000].sum() / p.sum(),
                low=100 * p[f < 150].sum() / p.sum(), quiet=best * w / 2 / SR, jump=d)


def repeats(log):
    """first time at which a stretch of 4 bars comes back exactly (written notes, not the human touch)"""
    seen, keys, t = {}, [json.dumps([b['ch'][0][1], sorted(b['notes'])]) for b in log], [b['t'] for b in log]
    for i in range(len(keys) - 3):
        k = '|'.join(keys[i:i + 4])
        if k in seen and t[i] - t[seen[k]] < 100:
            return t[i] - t[seen[k]], t[i]
        seen.setdefault(k, i)
    return None


COL = dict(mel='#d6336c', cnt='#2f7ed8', bass='#6b4a2b', comp='#9aa0a6', fill='#e8890c', dbl='#f0a3c0', orn='#7b2cbf')


def picture(name, x, log, sec):
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    fig, ax = plt.subplots(3, 1, figsize=(17, 11), gridspec_kw=dict(height_ratios=[3, 2.2, .8]), sharex=True)
    m = x.mean(axis=1)
    for b in log or []:
        if b['t'] >= sec:
            break
        spb = 60 / b['bpm']
        ax[0].axvline(b['t'], color='#e6ddd0', lw=.7 if b['bar'] % 4 else 1.8, zorder=0)
        if b['bpm'] * 0 == 0:
            ax[0].text(b['t'] + .05, 99, b['ch'][0][1], fontsize=6)
        if b['bar'] == 0:
            ax[0].text(b['t'] + .05, 95, b['sec'] + str(b['pass']), fontsize=9, weight='bold')
        for part, k, mi, bt, d, v, gl in b['notes']:
            if part in ('perc', 'wheels', 'hens', 'bells', 'tick'):
                ax[0].plot(b['t'] + bt * spb, 26, '|', color='#777', ms=4 + 6 * v)
            else:
                ax[0].plot([b['t'] + bt * spb, b['t'] + (bt + d) * spb], [mi + b['tr'] * 0] * 2, color=COL.get(part, '#333'), lw=1.2 + 4 * v, alpha=.85, solid_capstyle='butt')
    ax[0].set_ylim(24, 102)
    ax[0].set_yticks(range(24, 100, 12), [f'C{i}' for i in range(1, 8)][:len(range(24, 100, 12))])
    ax[0].set_title(name + '   melody pink, counter blue, bass brown, chords grey, fill orange, ornament violet')
    f, t, s = signal.spectrogram(m, SR, nperseg=4096, noverlap=2048)
    ax[1].pcolormesh(t, f, 10 * np.log10(s + 1e-12), vmin=-105, vmax=-35, shading='auto', cmap='magma', rasterized=True)
    ax[1].set_yscale('log')
    ax[1].set_ylim(40, 16000)
    w = SR // 20
    e = np.sqrt(np.add.reduceat(m ** 2, np.arange(0, len(m), w)) / w)
    ax[2].plot(np.arange(len(e)) * w / SR, 20 * np.log10(e + 1e-5), lw=.8, color='#43304a')
    ax[2].set_ylim(-60, 0)
    ax[2].set_xlim(0, sec)
    fig.tight_layout()
    fig.savefig(f'{OUT}/{name}.png', dpi=70)
    plt.close(fig)


def sheet(items):
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    for part in range(0, len(items), 48):
        g = items[part:part + 48]
        fig, ax = plt.subplots(6, 8, figsize=(22, 14))
        for a in ax.flat:
            a.axis('off')
        for a, (n, x) in zip(ax.flat, g):
            m = x.mean(axis=1)
            on = np.where(np.abs(m) > .002)[0]
            m = m[:max(4096, min(len(m), (on[-1] if len(on) else 0) + 2000))]
            f, t, s = signal.spectrogram(m, SR, nperseg=1024, noverlap=768)
            a.pcolormesh(t, f, 10 * np.log10(s + 1e-12), vmin=-100, vmax=-35, shading='auto', cmap='magma', rasterized=True)
            a.set_ylim(0, 9000)
            a.set_title(f'{n} {len(m) / SR:.1f}s', fontsize=10)
        fig.tight_layout()
        fig.savefig(f'{OUT}/fx{part // 48 + 1}.png', dpi=62)
        plt.close(fig)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def main():
    os.makedirs(OUT, exist_ok=True)
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    only_fx = '--fx' in sys.argv
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{srv.server_port}/tests/audio.html'
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = b.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: m.type == 'error' and 'favicon' not in m.text and '404' not in m.text and errs.append(m.text))
        pg.goto(url)
        names = args or (['--'] if only_fx else [n for n in pg.evaluate('SN.score.names') if n != 'none'])
        if not args:
            got = ' '.join(f'{n}:{d}' for n, d in pg.evaluate('SN.LULLABY'))
            check(got == LULLABY, 'the lullaby is not the one in DESIGN 11.1')
            ms, wall = paint_time(pg)
            check(20 < ms < 400, f'instruments painted in {ms:.0f} ms of processor time')
            worst = max(pg.evaluate('loopSeams()'), key=lambda r: r[2])
            check(worst[2] < .12, f'loop seam {worst}')
            back = {f'{n} {json.dumps(md)}': pg.evaluate('([n,m])=>comesBack(n,m)', [n, md])
                    for n in PLACES for md in ([dict(cosy=c / 5) for c in range(1, 6)] if n == 'villa' else [{}, dict(tod=.8)])}
            for k, v in back.items():
                check(v is None or v >= 100, f'{k}: four bars come back after {v} s')
            print('soonest exact return of four bars in seven minutes:', min(f'{v:06.1f} s {k}' for k, v in back.items() if v))
            print(f'lullaby 33 notes ok: {got == LULLABY}   instruments painted in {ms:.0f} ms of processor time ({wall:.0f} on the clock)   worst loop seam {worst[2]:.3f} ({worst[0]})')
        if names != ['--']:
            print(f"{'piece':9} {'LUFS':>6} {'peak':>5} {'>8k %':>6} {'>3k %':>6} {'<150 %':>6} {'quiet s':>7} {'voices':>6} {'drop':>4} {'notes':>5}  repeats")
        lufs = {}
        for n in names:
            if n == '--':
                continue
            long = 100 if n in PLACES else SEC
            r = pg.evaluate('([n,s,m])=>renderTrack(n,s,m)', [n, long, MOODS.get(n, {})])
            x = pcm(r)
            m = measure(x[:SEC * SR])
            rep = repeats(r['log'])
            lufs[n] = m['lufs']
            print(f"{n:9} {m['lufs']:6.1f} {r['peak']:5.2f} {m['hi']:6.2f} {m['mid']:6.1f} {m['low']:6.1f} {m['quiet']:7.2f} {r['voices']:6d} {r['dropped']:4d} {r['notes']:5d}  {'after %.0f s' % rep[0] if rep else '-'}")
            check(r['peak'] <= .95 and not r['bad'], f"{n}: peak {r['peak']:.2f}")
            check(n in QUIET or m['quiet'] <= 2.5, f"{n}: silent for {m['quiet']:.1f} s")
            check(m['hi'] < 4, f"{n}: {m['hi']:.1f}% above 8 kHz")
            check(r['voices'] <= 28, f"{n}: {r['voices']} voices")
            check(n not in PLACES or not rep, f"{n}: repeats after {rep and rep[0]:.0f} s" if rep else n)
            picture(n, x[:SEC * SR], r['log'], SEC)
            if '--wav' in sys.argv:
                import scipy.io.wavfile
                scipy.io.wavfile.write(f'{OUT}/{n}.wav', SR, (x * 32767).astype('<i2'))
        loud = [v for k, v in lufs.items() if k not in QUIET]
        if len(loud) > 2:
            check(max(loud) - min(loud) <= 3, f'loudness spread {max(loud) - min(loud):.1f} dB')
            print(f'loudness spread {max(loud) - min(loud):.1f} dB')
        if not args and not only_fx:
            extra(pg)
        if not args:
            fxs = pg.evaluate("Object.keys(K.X).concat(Object.keys(SN.score.M),['chime'],Object.keys(K.V).map(k=>'say:'+k))")
            items, rows = [], []
            for n in fxs:
                r = pg.evaluate('n=>renderFx(n)', n)
                x = pcm(r)
                items.append((n, x))
                m = x.mean(axis=1)
                f, q = signal.welch(m, SR, nperseg=4096)
                w = int(.05 * SR)
                top = np.sqrt(np.max(np.convolve(m ** 2, np.ones(w) / w, 'valid')))
                hi, c = 100 * q[f > 8000].sum() / q.sum(), (f * q).sum() / q.sum()
                rows.append((n, 20 * np.log10(top + 1e-9), r['peak'], hi, c))
                check(r['peak'] <= .95 and not r['bad'] and top > .001, f'fx {n}: peak {r["peak"]:.2f}, level {top:.4f}')
                check(hi < 8, f'fx {n}: {hi:.1f}% above 8 kHz')
            sheet(items)
            print('effects: name, loudest 50 ms dB, peak, % over 8 kHz, centre Hz')
            for i in range(0, len(rows), 4):
                print('  '.join(f'{n[:13]:13}{a:6.1f}{pk:5.2f}{h:5.1f}{c:6.0f}' for n, a, pk, h, c in rows[i:i + 4]))
            for n in pg.evaluate("Object.keys(K.X).filter(k=>K.X[k].loop)"):
                s = pg.evaluate('n=>seamOf(n)', n)
                check(s <= 1.01, f'loop {n}: seam {s:.2f}')
        if not args:
            live(b, url)
            signals(b, url)
            after_a_call(b, url)
        check(not errs, f'page errors {errs[:3]}')
        b.close()
    srv.shutdown()
    print('\n'.join(['FAILED'] + fails) if fails else 'audio ok')
    sys.exit(1 if fails else 0)


def paint_time(pg):
    """processor time of the page's own thread, so that other programs on the machine do not count"""
    c = pg.context.new_cdp_session(pg)
    c.send('Performance.enable', {'timeDomain': 'threadTicks'})
    now = lambda: {m['name']: m['value'] for m in c.send('Performance.getMetrics')['metrics']}['ThreadTime']
    best = (1e9, 1e9)
    for _ in range(5):
        a = now()
        wall = pg.evaluate('paintTime()')
        best = min(best, (1000 * (now() - a), wall))
    c.detach()
    return best


def extra(pg):
    """the piece changes with the game: every mood, every way into the night"""
    print('moods and crossings')
    for name, tr, sec, mood, script in [
        ('mansion-moods', 'mansion', 72, {}, [dict(t=12, mood=dict(busy=3)), dict(t=24, mood=dict(coffee=1)), dict(t=36, mood=dict(busy=0, coffee=0, tod=.8)), dict(t=48, mood=dict(dark=1)), dict(t=60, mood=dict(dark=0, idle=1))]),
        ('villa-cosy', 'villa', 96, dict(cosy=0), [dict(t=16 * i, mood=dict(cosy=i / 5)) for i in range(1, 6)]),
        ('yacht-night', 'yacht', 60, {}, [dict(t=14, track='night'), dict(t=30, mood=dict(asleep=1)), dict(t=40, mood=dict(asleep=2)), dict(t=50, mood=dict(asleep=3))]),
        ('train-night', 'train', 40, dict(tod=.8), [dict(t=14, track='night')]),
        ('mansion-comic-tender', 'mansion', 40, {}, [dict(t=12, track='comic'), dict(t=24, track='tender', fade=1.5)]),
        ('finale-layers', 'finale', 72, dict(layers=1), [dict(t=7 * i, mood=dict(layers=i + 1)) for i in range(1, 10)]),
        ('busy-coffee-winter', 'winter', 40, dict(busy=4, coffee=1), []), ('busy-granny', 'granny', 40, dict(busy=4, coffee=1), []), ('busy-yacht', 'yacht', 40, dict(busy=4, coffee=1), [])]:
        r = pg.evaluate('([n,s,m,c])=>renderTrack(n,s,m,c)', [tr, sec, mood, script])
        x = pcm(r)
        m = measure(x)
        ends = [0] + [s['t'] for s in script] + [sec]
        print(f"  {name:21} peak {r['peak']:.2f} voices {r['voices']:2d} dropped {r['dropped']:2d} quiet {m['quiet']:.2f} s   LUFS by part", ' '.join(f'{loudness(x[int(a * SR):int(c * SR)]):.1f}' for a, c in zip(ends, ends[1:])))
        check(r['peak'] <= .95 and r['voices'] <= 28 and m['quiet'] <= 2.5, f"{name}: peak {r['peak']:.2f} voices {r['voices']} quiet {m['quiet']:.1f}")
        picture(name, x, r['log'], sec)


def live(b, url):
    """the real page: silent and calm before the first tap, playing after it, no error without any sound at all"""
    pg = b.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url)
    every = "()=>{const A=SN.audio;A.track('title');A.mood({busy:2});A.fx('tap');A.loop('rain',true);A.loop('rain',false);A.chime(3);A.say('rex',12);A.set({music:1,fx:1});const S={P:{id:'mansion'},npc:[],n:{},spec:{n:1},phase:'day',t:0};SN.emit('begin',{S});for(const e of['queue','start','chore','chain','need','machine','over'])SN.emit(e,{S,thing:{k:'toys',x:9},n:8});return A.stats()}"
    s = pg.evaluate(every)
    check(s['state'] == 'locked' and s['voices'] == 0, f'before the tap {s}')
    pg.evaluate("SN.emit('begin',{S:null})")
    pg.click('#m button')
    pg.wait_for_timeout(2500)
    s = pg.evaluate("()=>{const A=SN.audio;A.track('mansion');for(let i=0;i<12;i++)A.chime(i);A.fx('sparkle');A.fx('chain33');A.say('gloria',30);A.loop('rain',true);return A.stats()}")
    pg.wait_for_timeout(5000)
    s = pg.evaluate('SN.audio.stats()')
    print('  live page after a tap', s)
    check(s['state'] == 'running' and s['voices'] > 0 and s['peak'] <= 28 and s['track'] == 'mansion', f'live {s}')
    pg.close()
    pg = b.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script("delete window.AudioContext;delete window.webkitAudioContext;")
    pg.goto(url)
    pg.evaluate('SN.audio.unlock()')
    pg.evaluate(every)
    pg.close()
    pg = b.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script("window.AudioContext=function(){throw new Error('NotAllowed')};window.webkitAudioContext=window.AudioContext;")
    pg.goto(url)
    pg.evaluate('SN.audio.unlock()')
    pg.evaluate(every)
    pg.close()
    check(not errs, f'live page errors {errs[:3]}')


def tapped(b, url, errs):
    """the real page on a touch screen, after one tap, with every AudioContext it makes"""
    pg = b.new_page(has_touch=True)
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script("window.ctxs=[];const AC=window.AudioContext;window.AudioContext=class extends AC{constructor(o){super(o);ctxs.push(this)}};")
    pg.goto(url)
    pg.tap('#m button')
    pg.wait_for_timeout(1500)
    return pg


def signals(b, url):
    """what warns the player can be heard"""
    errs = []
    pg = tapped(b, url, errs)
    pg.evaluate("""()=>{const P=SN.synth.Engine.prototype,note=P.note,shot=P.shot;window.heard=[];
      P.note=function(d,n){heard.push(n.k);return note.call(this,d,n)};P.shot=function(d,o){heard.push('shot@'+o.t.toFixed(2));return shot.call(this,d,o)};
      SN.audio.track('none');window.S={P:{id:'mansion'},npc:[],n:{},spec:{n:1},phase:'day',t:0};SN.emit('begin',{S})}""")
    pg.wait_for_timeout(1500)
    for ev, least in [('whistle', 1), ('steps', 2), ('midnight', 40), ('soon', 4)]:
        got = pg.evaluate('e=>{heard.length=0;SN.emit(e,{S,ev:{}});return heard.slice()}', ev)
        check(len(got) >= least and (ev != 'steps' or len(set(got)) == 2), f'{ev}: {len(got)} sounds {got[:4]}')
        pg.wait_for_timeout(200)
    pg.close()
    check(not errs, f'signals: page errors {errs[:3]}')


def after_a_call(b, url):
    """iOS leaves the context suspended, interrupted or running with a clock that stands: touches bring it back"""
    errs = []
    pg = tapped(b, url, errs)
    pg.evaluate("()=>{SN.audio.track('mansion');SN.audio.loop('rain',true)}")
    pg.wait_for_timeout(800)

    def touch(n):
        for _ in range(n):
            pg.tap('h2')
            pg.wait_for_timeout(1300)
        return pg.evaluate("()=>{const s=SN.audio.stats(),c=ctxs[ctxs.length-1];return{made:ctxs.length,state:c.state,time:+c.currentTime.toFixed(2),voices:s.voices,track:s.track}}")

    good = lambda s: s['state'] == 'running' and s['voices'] > 0 and s['track'] == 'mansion'
    pg.evaluate('ctxs[0].suspend()')
    s = touch(1)
    check(good(s) and s['made'] == 1, f'suspended, one touch: {s}')
    pg.evaluate("()=>{const c=ctxs[ctxs.length-1];c.suspend();Object.defineProperty(c,'state',{get:()=>'interrupted'});c.resume=()=>Promise.resolve()}")
    s = touch(2)
    check(good(s) and s['made'] == 2, f'interrupted for good: {s}')
    pg.evaluate("()=>{const c=ctxs[ctxs.length-1],t=c.currentTime;Object.defineProperty(c,'currentTime',{get:()=>t})}")
    pg.wait_for_timeout(1300)
    s = touch(2)
    check(good(s) and s['made'] == 3 and s['time'] > .5, f'running with a clock that stands: {s}')
    pg.close()
    check(not errs, f'after a call: page errors {errs[:3]}')


if __name__ == '__main__':
    main()
