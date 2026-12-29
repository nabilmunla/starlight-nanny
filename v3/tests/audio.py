#!/usr/bin/env python3
"""Sound without ears: renders the music and every effect offline, measures them, reads the score by the rules of harmony,
emits every event, and listens to the real page.

flock /tmp/sn3.lock python3 v3/tests/audio.py          everything; report also to /tmp/sn3/audio/report.txt
    --wav   keep the renders in /tmp/sn3/audio         --sheet  only print the score
"""
import base64, functools, http.server, json, os, sys, threading
import numpy as np
from scipy import signal
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get('AUDIO_OUT', '/tmp/sn3/audio')
SR = 44100
fails, report = [], []
NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']


def say(*a):
    line = ' '.join(str(x) for x in a)
    report.append(line)
    print(line, flush=True)


def check(ok, what):
    if not ok:
        fails.append(what)
    return ok


def nn(m):
    return f'{NAMES[m % 12]}{m // 12 - 1}'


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


BANDS = [('<150', 0, 150), ('150-500', 150, 500), ('.5-2k', 500, 2000), ('2-5k', 2000, 5000), ('5-8k', 5000, 8000), ('>8k', 8000, SR)]


def spectrum(x):
    f, p = signal.welch(x.mean(axis=1), SR, nperseg=8192)
    t = p.sum() + 1e-20
    return [100 * p[(f >= a) & (f < b)].sum() / t for _, a, b in BANDS], (f * p).sum() / t


def quiet_gap(x):
    w = int(.05 * SR)
    m = x.mean(axis=1)
    e = np.sqrt(np.add.reduceat(m ** 2, np.arange(0, len(m), w)) / w)
    q, best = 0, 0
    for v in e[10:-4]:
        q = q + 1 if v < .0016 else 0
        best = max(best, q)
    return best * .05


# ---------- the score, read by rules ----------

def repeats(log):
    """shortest distance in seconds after which four bars come back note for note"""
    keys = [json.dumps([b['ch'][0][1], sorted(n[:5] for n in b['notes'])]) for b in log]
    seen, best = {}, None
    for i in range(len(keys) - 3):
        k = '|'.join(keys[i:i + 4])
        if k in seen:
            d = log[i]['t'] - log[seen[k]]['t']
            best = d if best is None else min(best, d)
        seen[k] = i
    return best


def chord_at(bar, beat):
    c = bar['ch'][0]
    for x in bar['ch']:
        if x[0] <= beat + .001:
            c = x
    return c


def harmony_check(name, log):
    """written notes only: ornaments (part orn) are not looked at"""
    tune = []  # (absolute beat, midi, beats, bar, beat in bar)
    t0 = 0
    for bar in log:
        for part, k, m, b, d, v, w in bar['notes']:
            if part == 'mel':
                tune.append((t0 + b, m, w, bar, b))
        t0 += bar['beats']
    tune.sort(key=lambda n: n[0])
    total, ct, passing, other, strong_all, strong_ct, steps = 0, 0, 0, [], 0, 0, []
    for i, (at, m, d, bar, b) in enumerate(tune):
        total += 1
        tone = m % 12 in chord_at(bar, b)[2]
        prev = tune[i - 1][1] if i else m
        nxt = tune[i + 1][1] if i + 1 < len(tune) else m
        if i and at - tune[i - 1][0] <= 2:
            steps.append(abs(m - prev))
        # what sounds on a strong beat
        for s in (0, 2):
            if b <= s < b + d and s < bar['beats']:
                strong_all += 1
                strong_ct += m % 12 in chord_at(bar, s)[2]
        if tone:
            ct += 1
        elif d <= 1 and (bar['beats'] != 4 or b not in (0, 2)) and abs(m - prev) <= 4 and abs(nxt - m) <= 2:
            passing += 1
        else:
            other.append(f"{bar['sec']}{bar['bar'] + 1} {chord_at(bar, b)[1]} {nn(m)} beat {b + 1:g}")
    return dict(total=total, tone=ct, passing=passing, other=other, strong=(strong_ct, strong_all),
                step=100 * sum(s <= 2 for s in steps) / max(1, len(steps)), lo=min(n[1] for n in tune), hi=max(n[1] for n in tune))


def clashes(log):
    """held notes a second or a minor ninth apart: tune against chord, bass and second voice"""
    out = set()
    for bar in log:
        # written lengths: a struck or plucked note may ring into the next one of its own line
        notes = [n[:4] + [n[6]] for n in bar['notes'] if n[1] not in ('shaker', 'block') and n[0] != 'orn']
        lead = [n for n in notes if n[0] in ('mel', 'cnt', 'fill', 'dbl')]
        for a in lead:
            for o in notes:
                if o is a or o[0] == a[0]:
                    continue
                both = min(a[3] + a[4], o[3] + o[4]) - max(a[3], o[3])
                if a[4] >= 1 and both >= .75 and abs(a[2] - o[2]) in (1, 2, 13):
                    out.add(f"{bar['sec']}{bar['bar'] + 1} {nn(a[2])} {a[0]} on {nn(o[2])} {o[0]}")
    return sorted(out)


def bass_check(log):
    bad, n = [], 0
    for bar in log:
        for part, k, m, b, d, v, w in bar['notes']:
            if part != 'bass':
                continue
            c = chord_at(bar, b)
            root = c[2][0]
            n += 1
            if m % 12 not in (root, c[2][2]):
                bad.append(f"{bar['sec']}{bar['bar'] + 1} {c[1]} {nn(m)}")
    return n, bad


def guitar_check(log):
    """how far each finger of the guitar moves from one chord shape to the next, and parallel fifths or octaves"""
    shapes, last = [], None
    for bar in log:
        by = {}
        for part, k, m, b, d, v, w in bar['notes']:
            if part == 'comp' and k == 'guitar':
                by.setdefault(b, []).append(m)
        for b in sorted(by):
            s = tuple(sorted(by[b]))
            if len(s) == 3 and s != last:
                shapes.append(s)
                last = s
    move = [abs(x - y) for a, b in zip(shapes, shapes[1:]) for x, y in zip(a, b)]
    par = 0
    for a, b in zip(shapes, shapes[1:]):
        for i in range(3):
            for j in range(i + 1, 3):
                p, q = (a[j] - a[i]) % 12, (b[j] - b[i]) % 12
                if p == q and p in (0, 7) and a[i] != b[i] and a[j] != b[j]:
                    par += 1
    return dict(shapes=len(shapes), mean=float(np.mean(move)), most=max(move), parallel=par,
                lo=nn(min(min(s) for s in shapes)), hi=nn(max(max(s) for s in shapes)))


def print_score(pg, name):
    s = pg.evaluate('n=>sheet(n)', name)
    say(f"\n=== {name}: {s['bpm']} bpm, form {' '.join(s['form'])} ===")
    label = dict(cnt='counter', ans='answer', ans2='answer 2', two='pizz', alt='pizz 2')
    for sec, bars in s['parts'].items():
        say(f'-- {sec}')
        for i, b in enumerate(bars):
            tune = b.get('mel') or b.get('two') or ''
            extra = ['   %s: %s' % (label[k], b[k]) for k in ('cnt', 'ans', 'ans2', 'alt') if k in b and b[k].strip('-:1234567890.')]
            say(f"  {i + 1} [{b['ch']:8}] {tune}" + ''.join(extra))


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def main():
    os.makedirs(OUT, exist_ok=True)
    size = {f: os.path.getsize(os.path.join(ROOT, 'js/audio', f)) for f in ('synth.js', 'score.js', 'sfx.js')}
    say('sizes', size, f'total {sum(size.values()) / 1024:.1f} KB')
    check(sum(size.values()) < 75 * 1024, 'over 75 KB')
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{srv.server_port}'
    url = base + '/tests/audio.html'
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=user-gesture-required'])
        errs = []
        pg = b.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.goto(url)
        print_score(pg, 'sunny')
        if '--sheet' not in sys.argv:
            print_score(pg, 'title')
            print_score(pg, 'tender')
            music(pg)
            effects(pg)
            events(b, url, errs)
            game(b, base + '/index.html', errs)
            after_a_call(b, url, errs)
            broken(b, url, errs)
        check(not errs, f'page errors {errs[:4]}')
        b.close()
    srv.shutdown()
    say('\n'.join(['FAILED'] + fails) if fails else 'audio ok')
    if '--sheet' not in sys.argv:
        open(f'{OUT}/report.txt', 'w').write('\n'.join(report) + '\n')
    sys.exit(1 if fails else 0)


def music(pg):
    ms = pg.evaluate('paintTime()')
    say(f'\ninstruments painted in {ms:.0f} ms')
    say(f"{'render':12} {'sec':>3} {'LUFS':>6} {'peak':>5} " + ' '.join(f'{n:>7}' for n, _, _ in BANDS) + f" {'centre':>6} {'gap s':>5} {'voices':>6} {'drop':>4}   (bands: % of power)")
    lufs = {}
    for label, name, busy, sec in [('sunny', 'sunny', 0, 90), ('sunny busy', 'sunny', 1, 90), ('title', 'title', 0, 90), ('city', 'city', 0, 90), ('city busy', 'city', 1, 90), ('city title', 'city', -1, 90), ('snow', 'snow', 0, 90), ('snow busy', 'snow', 1, 90), ('snow title', 'snow', -1, 90), ('court', 'court', 0, 90), ('court busy', 'court', 1, 90), ('court title', 'court', -1, 90), ('river', 'river', 0, 90), ('river busy', 'river', 1, 90), ('river title', 'river', -1, 90), ('tender', 'tender', 0, 62)]:
        r = pg.evaluate('([n,s,b])=>renderTrack(n,s,b)', [name, sec, busy])
        x = pcm(r)
        bands, centre = spectrum(x)
        lufs[label] = loudness(x)
        gap = quiet_gap(x)
        say(f"{label:12} {sec:3d} {lufs[label]:6.1f} {r['peak']:5.2f} " + ' '.join(f'{v:7.2f}' for v in bands) + f" {centre:6.0f} {gap:5.2f} {r['voices']:6d} {r['dropped']:4d}")
        check(r['peak'] < .95 and not r['bad'], f"{label}: peak {r['peak']:.2f}")
        check(bands[5] < 1.5, f'{label}: {bands[5]:.1f}% above 8 kHz')
        check(gap < 2.5, f'{label}: silent for {gap:.1f} s')
        check(r['dropped'] == 0, f"{label}: {r['dropped']} voices stolen")
        if '--wav' in sys.argv:
            import scipy.io.wavfile
            scipy.io.wavfile.write(f"{OUT}/{label.replace(' ', '-')}.wav", SR, (x * 32767).astype('<i2'))
    three = [lufs[k] for k in ('sunny', 'sunny busy', 'title', 'city', 'city busy', 'city title', 'snow', 'snow busy', 'snow title', 'court', 'court busy', 'court title', 'river', 'river busy', 'river title')]
    say(f'loudness spread of the pieces, busy and behind the title {max(three) - min(three):.1f} dB (limit 1.5); tender {lufs["tender"]:.1f}')
    check(max(three) - min(three) <= 1.5, f'loudness spread {max(three) - min(three):.1f} dB')

    say('\nby the rules, over three passes of each piece')
    for name, busy in [('sunny', 0), ('sunny', 1), ('title', 0), ('city', 0), ('city', 1), ('snow', 0), ('snow', 1), ('court', 0), ('court', 1), ('river', 0), ('river', 1), ('tender', 0)]:
        log = pg.evaluate('([n,b,s])=>written(n,b,s)', [name, busy, 420])
        rep = repeats(log)
        label = name + (' busy' if busy else '')
        check(rep is None or rep >= 70, f'{label}: four bars come back after {rep} s')
        h = harmony_check(name, log)
        cl = clashes(log)
        say(f"{label:11} first exact return of 4 bars {'none' if rep is None else f'{rep:.0f} s'}; tune {nn(h['lo'])}..{nn(h['hi'])}: {h['total']} notes, "
            f"{h['tone']} chord tones, {h['passing']} passing, {len(h['other'])} other; strong beats {h['strong'][0]}/{h['strong'][1]} chord tones; {h['step']:.0f}% of moves by step or repeat; clashes {len(cl)}")
        check(not h['other'] or name == 'tender', f"{label}: notes neither chord nor passing {sorted(set(h['other']))[:6]}")
        check(h['strong'][0] == h['strong'][1] or name == 'tender', f"{label}: strong beats {h['strong']}")
        check(not cl or name == 'tender', f'{label}: clashes {cl[:6]}')
        if cl:
            say('   ', '; '.join(cl[:6]))
        if name == 'tender':
            say("            (tender is version 2's piece, unchanged: added ninths and suspensions are its own, not judged)")
        if name == 'sunny':
            n, bad = bass_check(log)
            g = guitar_check(log)
            check(not bad, f'{label}: bass off root and fifth {bad[:5]}')
            say(f"            bass {n} notes, {n - len(bad)} on root or fifth; guitar {g['shapes']} chord changes in {g['lo']}..{g['hi']}, a finger moves {g['mean']:.1f} semitones on average (most {g['most']}), parallel 5ths/8ves {g['parallel']}")
            check(g['mean'] < 2.6 and g['parallel'] <= g['shapes'] * .03, f'{label}: guitar leading {g}')
            swing = [b['notes'] for b in log if b['sec'] == 'V']
            check(all(n[1] in ('bass', 'block', 'pizz') for bar in swing for n in bar), f'{label}: V has more than bass, block and pizzicato')


def effects(pg):
    say(f"\n{'effect':12} {'peak':>5} {'loud dB':>7} {'>5k %':>6} {'>8k %':>6} {'centre':>6}   (loud: strongest 50 ms)")
    for n in pg.evaluate('SN.audio.names()'):
        r = pg.evaluate('n=>renderFx(n)', n)
        x = pcm(r)
        bands, centre = spectrum(x)
        m = x.mean(axis=1)
        w = int(.05 * SR)
        top = np.sqrt(np.max(np.convolve(m ** 2, np.ones(w) / w, 'valid')))
        db = 20 * np.log10(top + 1e-9)
        say(f"{n:12} {r['peak']:5.2f} {db:7.1f} {bands[4] + bands[5]:6.1f} {bands[5]:6.1f} {centre:6.0f}")
        check(r['peak'] <= .8 and not r['bad'] and top > .004, f'fx {n}: peak {r["peak"]:.2f}, level {db:.1f}')
        check(bands[5] < 6, f'fx {n}: {bands[5]:.1f}% above 8 kHz')
    for n in pg.evaluate('Object.keys(K.X).filter(k=>K.X[k].loop)'):
        s = pg.evaluate('n=>seamOf(n)', n)
        check(s <= 1.01, f'loop {n}: seam {s:.2f}')


def events(b, url, errs):
    pg = b.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url)
    check(pg.evaluate('SN.audio.stats().state') == 'locked', 'sound before the first tap')
    pg.click('#m button:last-child')
    pg.wait_for_timeout(2500)
    r = pg.evaluate('events()')
    rows = r['out']
    bad = [r for r in rows if r[1] != r[2]]
    say(f'\nevents: {len(rows) - len(bad)} of {len(rows)} make exactly their sound')
    if r['mute']:
        say(f"   jobs without a word about their sound (no house that is out has them): {' '.join(r['mute'])}")
    for r in bad:
        say(f'   {r[0]}: heard "{r[1]}", wanted "{r[2]}"')
    check(not bad, f'events {bad[:4]}')
    pg.close()


def game(b, url, errs):
    """the real page on a touch screen: title, a tap, a level, playing; hidden and back"""
    pg = b.new_page(viewport=dict(width=390, height=664), has_touch=True, is_mobile=True)
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url)
    pg.evaluate('SN.test.ready')
    pg.wait_for_timeout(500)
    s = pg.evaluate('SN.audio.stats()')
    check(s['state'] == 'locked' and s['voices'] == 0 and s['track'] == 'title', f'before the tap {s}')
    pg.tap('.btn.play')
    pg.wait_for_timeout(1500)
    s = pg.evaluate('SN.audio.stats()')
    say('\nreal page, level card:', s)
    check(s['state'] == 'running' and s['voices'] > 0 and s['track'] == 'title', f'card {s}')
    for _ in range(8):  # a first visit tells the story before the level card
        if pg.evaluate('SN.flow.mode') == 'play':
            break
        pg.locator('.btn.big').last.tap()
        pg.wait_for_timeout(600)
    pg.wait_for_function("SN.flow.mode==='play'", timeout=5000)
    pg.wait_for_timeout(600)
    pg.evaluate("""()=>{const l=[];window.heard=l;SN.audio._.hear(l);window.tapper=setInterval(()=>{const S=SN.flow.S,h=S&&SN.sim.hint(S);if(h&&S.q.length<3)SN.sim.tap(S,h)},400)}""")
    pg.wait_for_timeout(12000)
    s = pg.evaluate('SN.audio.stats()')
    kinds = pg.evaluate('[...new Set(heard)]')
    say('real page, playing:', s)
    say('heard in 12 s of play:', len(pg.evaluate('heard')), 'sounds:', ' '.join(kinds))
    check(s['track'] == 'sunny' and s['voices'] > 0 and s['late'] == 0 and s['peak'] <= 28, f'playing {s}')
    check(len(kinds) >= 3, f'only {kinds} heard in play')
    pg.evaluate('clearInterval(tapper);SN.flow.pause()')
    pg.wait_for_timeout(700)
    s = pg.evaluate('SN.audio.stats()')
    check(not s['loops'], f'loops go on in the pause {s}')
    pg.evaluate("SN.audio.set({music:0,fx:0});heard.length=0;SN.audio.fx('tap')")
    pg.wait_for_timeout(300)
    check(pg.evaluate('heard.length') == 0, 'effects with fx off')
    pg.close()


def after_a_call(b, url, errs):
    """iOS leaves the context suspended, interrupted or running with a clock that stands: touches bring it back"""
    pg = b.new_page(has_touch=True)
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script("window.ctxs=[];const AC=window.AudioContext;window.AudioContext=class extends AC{constructor(o){super(o);ctxs.push(this)}};")
    pg.goto(url)
    pg.tap('#m button:nth-child(2)')  # sunny
    pg.wait_for_timeout(1500)

    def touch(n):
        for _ in range(n):
            pg.tap('h2 >> nth=0')
            pg.wait_for_timeout(1300)
        return pg.evaluate("()=>{const s=SN.audio.stats(),c=ctxs[ctxs.length-1];return{made:ctxs.length,state:c.state,time:+c.currentTime.toFixed(2),voices:s.voices,track:s.track}}")

    good = lambda s: s['state'] == 'running' and s['voices'] > 0 and s['track'] == 'sunny'
    pg.evaluate('ctxs[0].suspend()')
    s = touch(1)
    ok = check(good(s) and s['made'] == 1, f'suspended, one touch: {s}')
    pg.evaluate("()=>{const c=ctxs[ctxs.length-1];c.suspend();Object.defineProperty(c,'state',{get:()=>'interrupted'});c.resume=()=>Promise.resolve()}")
    s = touch(2)
    ok &= check(good(s) and s['made'] == 2, f'interrupted for good: {s}')
    pg.evaluate("()=>{const c=ctxs[ctxs.length-1],t=c.currentTime;Object.defineProperty(c,'currentTime',{get:()=>t})}")
    pg.wait_for_timeout(1300)
    s = touch(2)
    ok &= check(good(s) and s['made'] == 3, f'running with a clock that stands: {s}')
    say(f'after a call (suspended, interrupted, stopped clock): {"wakes" if ok else "FAILS"}')
    pg.close()


def broken(b, url, errs):
    """no AudioContext, or one that refuses: silent, and no error"""
    for what, script in [('no AudioContext', 'delete window.AudioContext;delete window.webkitAudioContext;'),
                         ('a refusing one', "window.AudioContext=function(){throw new Error('NotAllowed')};window.webkitAudioContext=window.AudioContext;"),
                         ('one that fails later', "for(const k of['createBufferSource','createGain'])AudioContext.prototype[k]=(f=>{let n=0;return function(){if(++n>40)throw new Error('gone');return f.call(this)}})(AudioContext.prototype[k]);")]:
        mine = []
        pg = b.new_page()
        pg.on('pageerror', lambda e: mine.append(str(e)))
        pg.add_init_script(script)
        pg.goto(url)
        pg.click('#m button:first-child')
        pg.wait_for_timeout(800)
        pg.evaluate("""()=>{const A=SN.audio;A.unlock();A.track('sunny');A.mood({busy:1});A.fx('tap');A.fx('win');A.loop('dust',true);A.loop('dust',false);A.set({music:1,fx:1});A.stats();
            const S=SN.sim.begin('l3',{seed:1});for(const e of['queue','start','chain','machine','need','over'])SN.emit(e,{S,state:'ready',ref:{type:'f',id:'sofa'},kind:'mess'})}""")
        pg.wait_for_timeout(1500)
        errs_seen = pg.evaluate('SN.errors')
        check(not mine and not errs_seen, f'{what}: {mine[:2]} {errs_seen[:2]}')
        say(f'{what}: {"silent, no error" if not mine and not errs_seen else "ERRORS"}')
        pg.close()


if __name__ == '__main__':
    main()
