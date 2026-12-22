"""사용설명 동영상 만들기: 앱을 실제로 조작하며 한 프레임씩 찍고, 음성과 자막을 붙인다.
쓰는 법: python make.py uz          → 유공압실습_사용설명_uz.mp4
필요: playwright(설치된 Chrome), edge-tts(인터넷), Pillow, ffmpeg. build/ 는 지워도 된다.
"""
import asyncio, importlib, io, json, pathlib, shutil, subprocess, sys, tempfile
import edge_tts
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

LANG = sys.argv[1] if len(sys.argv) > 1 else 'uz'
PART = int(sys.argv[2][5:]) if len(sys.argv) > 2 and sys.argv[2].startswith('part:') else None   # 나눠 찍을 때 내부에서 쓴다
ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 and PART is None else None          # 일부 장면만 시험할 때
T = importlib.import_module('script_' + LANG)
HERE = pathlib.Path(__file__).parent; B = HERE / 'build' / LANG; B.mkdir(parents=True, exist_ok=True)
FPS, W, H = 20, 1920, 1080
VW, VH, K = 1280, 664, 2                                             # 앱 화면 크기와 촬영 배율
AX, AY, AW, AH = 160, 92, 1600, 830                                   # 동영상 안에서 앱이 놓일 자리
INK, FG, SUB, AMBER, BAR = (22, 36, 46), (246, 248, 249), (169, 184, 194), (242, 169, 0), (44, 62, 74)
font = lambda size, bold=False: ImageFont.truetype('C:/Windows/Fonts/' + ('segoeuib.ttf' if bold else 'segoeui.ttf'), size)
run = lambda cmd: subprocess.run(cmd, check=True, capture_output=True)

# ---- 음성 ----
def voices():
    async def go():
        for sid, _, lines in T.SCENES:
            for i, (sub, say) in enumerate(lines):
                f, text = B / f'{sid}_{i}.mp3', say or sub; tag = B / f'{sid}_{i}.txt'
                if f.exists() and tag.exists() and tag.read_text('utf8') == text + T.VOICE + T.RATE: continue
                await edge_tts.Communicate(text, T.VOICE, rate=T.RATE).save(str(f)); tag.write_text(text + T.VOICE + T.RATE, 'utf8')
    asyncio.run(go()); dur = {}
    sil = 'silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.05'
    for sid, _, lines in T.SCENES:
        for i in range(len(lines)):
            w = B / f'{sid}_{i}.wav'; run(['ffmpeg', '-y', '-i', str(w.with_suffix('.mp3')), '-af', f'{sil},areverse,{sil},areverse', '-ar', '48000', '-ac', '2', str(w)])
            dur[sid, i] = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(w)], capture_output=True, text=True, check=True).stdout)
    return dur

# ---- 화면 합치기 ----
def wrap(d, text, f, maxw):
    out, cur = [], ''
    for w in text.split(' '):
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) <= maxw: cur = t
        else: out.append(cur); cur = w
    return out + [cur]
def subtitle(d, text):
    f = font(34, True); ls = wrap(d, text, f, 1600); y = AY + AH + (H - AY - AH - 46 * len(ls)) / 2 - 8
    for i, l in enumerate(ls): d.text(((W - d.textlength(l, font=f)) / 2, y + i * 46), l, font=f, fill=FG)
def progress(d, t): d.rectangle([0, H - 6, W, H], fill=BAR); d.rectangle([0, H - 6, int(W * t), H], fill=AMBER)
def card(sid, text, thumb, t):
    im = Image.new('RGB', (W, H), INK); d = ImageDraw.Draw(im); f = font(66, True); y = 190
    for l in wrap(d, T.TITLE, f, 760): d.text((130, y), l, font=f, fill=FG); y += 84
    if sid == 'intro': d.text((130, y + 14), T.SUBTITLE, font=font(38), fill=AMBER)
    d.text((130, y + 110), T.URL, font=font(36, True), fill=FG); d.line([130, y + 162, 130 + d.textlength(T.URL, font=font(36, True)), y + 162], fill=AMBER, width=4)
    d.text((130, 800), T.CREDIT, font=font(24), fill=SUB)
    if thumb: th = thumb.resize((840, int(840 * thumb.height / thumb.width)), Image.LANCZOS); im.paste(th, (950, 210)); d.rectangle([949, 209, 1790, 210 + th.height], outline=BAR, width=2)
    subtitle(d, text); progress(d, t); return im
CUR = [(0, 0), (0, 30), (7, 24), (12, 35), (17, 33), (12, 22), (21, 22)]

class Film:
    """앱 화면을 시간에 맞춰 움직이며 찍는다. 좌표는 앱 화면(CSS px) 기준"""
    def __init__(self, pg, out, total):
        self.pg, self.out, self.total, self.n = pg, out, total, 0
        self.x, self.y, self.view, self.goal, self.hl, self.rip, self.title, self.text, self.keep = 640, 500, (0, 0, VW, VH), (0, 0, VW, VH), [], None, '', '', None
    def frame(self):
        self.pg.clock.run_for(1000 // FPS); im = Image.open(io.BytesIO(self.pg.screenshot(type='jpeg', quality=92))).convert('RGB')
        self.view = tuple(a + (b - a) * 0.16 for a, b in zip(self.view, self.goal)); vx, vy, vw, vh = self.view; s = AW / vw
        app = im.resize((AW, AH), Image.BICUBIC, box=(vx * K, vy * K, (vx + vw) * K, (vy + vh) * K)); d = ImageDraw.Draw(app, 'RGBA'); P = lambda x, y: ((x - vx) * s, (y - vy) * s)
        for a, b, c, e in self.hl: p, q = P(a - 5, b - 5), P(c + 5, e + 5); d.rounded_rectangle([*p, *q], 10, outline=(*AMBER, 255), width=6)
        cx, cy = P(self.x, self.y)
        if self.rip is not None:
            r = 12 + self.rip * 7; d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(*AMBER, max(0, 255 - self.rip * 40)), width=6); self.rip = self.rip + 1 if self.rip < 5 else None
        c = [(cx + a * 1.25, cy + b * 1.25) for a, b in CUR]; d.polygon(c, fill=(255, 255, 255, 255)); d.line(c + [c[0]], fill=(*INK, 255), width=3, joint='curve')
        full = Image.new('RGB', (W, H), INK); full.paste(app, (AX, AY)); d = ImageDraw.Draw(full)
        step, name = self.title; d.ellipse([AX, 20, AX + 52, 72], fill=AMBER); f = font(30, True); d.text((AX + 26 - d.textlength(step, font=f) / 2, 24), step, font=f, fill=INK); d.text((AX + 72, 18), name, font=font(38, True), fill=FG)
        subtitle(d, self.text); self.emit(full)
    def emit(self, im): progress(ImageDraw.Draw(im), min(1, self.n / FPS / self.total)); self.out.write(im.tobytes()); self.n += 1; self.last = im
    # 동작
    def wait(self, t):
        for _ in range(round(t * FPS)): self.frame()
    def at(self, q):
        if isinstance(q, tuple): return q
        b = (self.pg.locator(q).first if isinstance(q, str) else q).bounding_box(); return b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
    def move(self, q, t=0.8):
        x0, y0 = self.x, self.y; x1, y1 = self.at(q); n = max(1, round(t * FPS))
        for i in range(1, n + 1): e = i / n; e = e * e * (3 - 2 * e); self.x, self.y = x0 + (x1 - x0) * e, y0 + (y1 - y0) * e; self.pg.mouse.move(self.x, self.y); self.frame()
    def click(self, q, t=0.8): self.move(q, t); self.down(); self.frame(); self.up(); self.wait(0.2)
    def down(self): self.pg.mouse.down(); self.rip = 0
    def up(self): self.pg.mouse.up()
    def reveal(self, loc):                        # 목록을 부드럽게 굴려 항목이 보이게
        d = loc.evaluate('''e=>{let p=e.parentElement;while(p&&!/auto|scroll/.test(getComputedStyle(p).overflowY))p=p.parentElement;const a=e.getBoundingClientRect(),b=p.getBoundingClientRect();window.__sc=p;return a.bottom>b.bottom-8?a.bottom-b.bottom+60:a.top<b.top+8?a.top-b.top-60:0}''')
        if d:
            for _ in range(10): self.pg.evaluate('d=>{__sc.scrollTop+=d}', d / 10); self.frame()
        return loc
    def box(self, *qs):
        self.hl = []
        for q in qs: b = (self.pg.locator(q).first if isinstance(q, str) else q).bounding_box(); self.hl.append((b['x'], b['y'], b['x'] + b['width'], b['y'] + b['height']))
    def zoom(self, x=None, y=None, w=None):       # 가운데 좌표와 폭
        if x is None: self.goal = (0, 0, VW, VH); return
        h = w * VH / VW; self.goal = (min(max(0, x - w / 2), VW - w), min(max(0, y - h / 2), VH - h), w, h)

def port(F, k): return F.at(f'#host2d [data-port="{k}"] .porthit')
def board(F, x, y): return tuple(F.pg.evaluate('([x,y])=>{const s=__lab.ui.v2.svg,p=new DOMPoint(x,y).matrixTransform(s.getScreenCTM());return [p.x,p.y]}', [x, y]))
def drop(F, name, x, y):
    F.move(F.reveal(F.pg.locator('#palette .item', has_text=name).first), 0.55); F.down(); F.frame(); F.move(board(F, x, y), 0.7); F.up(); F.frame()
def wire(F, a, b, t=0.5): F.click(port(F, a), t); F.click(port(F, b), t)

# ---- 장면별 동작: 문장마다 하나 ----
def s_lang(F):
    yield; F.zoom(1060, 120, 560); F.box('#lang'); F.wait(1.2); F.click(f'#lang button[lang={T.APP}]', 1.0); F.wait(0.8); F.hl = []; F.zoom()
def s_modes(F):
    for i in (1, 2, 3): yield; c = F.pg.locator(f'.modes a:nth-child({i})'); F.box(c); F.move(c, 0.9)
def s_lab(F):
    yield; F.click('nav a[href="#lab"]'); F.box('#labList'); F.wait(1.0); F.click(F.pg.locator('#labList .item', has_text=T.UI['lever'])); F.wait(0.4)
    yield; F.box('#part3d'); F.move('#part3d', 0.7); F.down(); F.move((F.x + 24, F.y - 6), 0.8); F.up(); F.box('#cut'); F.move('#cut', 0.6); F.wait(0.6); F.box('#labStage'); F.move('#labStage', 0.6)
    yield; F.hl = []; F.box('#labOps button'); F.click('#labOps button', 0.8); F.wait(2.0); F.click('#labOps button', 0.3); F.wait(1.2)
    yield; F.zoom(1000, 250, 760); F.box('#labTasks'); F.move('#labTasks', 0.8)
def s_curve(F):
    yield; F.move('#labList', 0.5); F.click(F.reveal(F.pg.locator('#labList .item', has_text=T.UI['relief']))); F.wait(0.5)
    yield; sl = F.pg.locator('#labSide input[type=range]').first; b = sl.bounding_box(); F.zoom(960, 300, 860); F.box(sl); F.move((b['x'] + b['width'] * .53, b['y'] + b['height'] / 2), 0.7); F.down(); F.move((b['x'] + b['width'] * .85, b['y'] + b['height'] / 2), 1.0); F.move((b['x'] + b['width'] * .4, b['y'] + b['height'] / 2), 1.0); F.up()
    yield; F.hl = []; F.zoom(1000, 400, 800); F.click('#curveBox button', 0.7); F.pg.locator('#labSide').evaluate('e=>e.scrollTop=9999'); F.wait(0.3); F.box('#curveBox canvas')
def s_build(F):
    yield; F.click('nav a[href="#2d"]'); F.pg.evaluate('()=>{const v=__lab.ui.v2;v.vb=[0,0,780,430];v.applyBox()}'); F.box('#task select'); F.move('#task select', 0.9); F.rip = 0; F.pg.select_option('#task select', 'e1'); F.wait(0.8); F.hl = []
    yield; F.box('#palette'); F.wait(0.4); F.hl = []
    for a in [(T.UI['air'], 150, 360), (T.UI['service'], 290, 310), (T.UI['push'], 450, 230), (T.UI['single'], 520, 80)]: drop(F, *a)
    yield; F.zoom(560, 260, 860); wire(F, 'p1.1', 'p2.in', 0.9)
    yield; wire(F, 'p2.out', 'p3.1', 0.7); wire(F, 'p3.2', 'p4.A', 0.7); F.wait(0.6); F.zoom()
def s_run(F):
    yield; F.box('#run'); F.click('#run', 0.9); F.wait(0.6)
    yield; F.hl = []; F.zoom(560, 260, 900); F.move('#host2d [data-part=p3] [data-op]', 0.8); F.down(); F.wait(2.0); F.up(); F.wait(1.5)
    yield; F.box('#host2d [data-part=p4]'); F.down(); F.wait(2.2); F.hl = []; F.zoom(); F.box('.graph'); F.wait(1.2); F.up(); F.wait(1)
def s_check(F):
    yield; F.zoom(960, 250, 860); b = F.pg.locator('#task .primary'); F.box(b); F.click(b, 0.9); F.hl = []; F.pg.locator('#task').evaluate('e=>e.scrollTop=60'); F.wait(0.8); F.box('#task .result')
    yield; b = F.pg.locator('#task button', has_text=T.UI['solution']); F.box(b); F.move(b, 0.8); F.wait(1.6); F.zoom(960, 200, 900); F.box('#undo'); F.move('#undo', 0.9)
def s_bench(F):
    yield; F.click('nav a[href="#3d"]'); F.wait(0.3); F.pg.evaluate('()=>__lab.ui.v3.fit()')
    yield; F.move((780, 330), 0.6); F.down(); F.move((700, 300), 1.2); F.move((770, 325), 1.0); F.up(); [(F.pg.mouse.wheel(0, -120), F.wait(0.15)) for _ in range(5)]
    yield
    if not F.pg.evaluate('__lab.bench.running'): F.click('#run', 0.8)
    F.box('#ops'); F.move('#ops button', 0.8); F.down(); F.wait(1.8); F.up(); F.wait(0.6)
def s_save(F):
    yield; F.zoom(1000, 120, 640); F.box('#save'); F.move('#save', 0.9); F.wait(1.4); F.box('#open'); F.move('#open', 0.4)
ACT = dict(lang=s_lang, modes=s_modes, lab=s_lab, curve=s_curve, build=s_build, run=s_run, check=s_check, bench=s_bench, save=s_save)

SPLIT = [s[0] for s in T.SCENES].index('build')                     # 여기서 둘로 나눠 동시에 찍는다
lead = lambda first: 0.6 if first else 0.3
def need(dur, sid, i, last, first): return round((lead(first) + dur[sid, i] + (2.0 if sid == 'end' and last else 0.45)) * FPS)

def shoot(dur, scenes, raw, n0, app):
    total = sum(dur.values()) + 0.75 * len(dur) + 3
    enc = subprocess.Popen(['ffmpeg', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', str(raw)], stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)
    starts, subs = [], []
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel='chrome', headless=True, args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': VW, 'height': VH}, device_scale_factor=K); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.clock.install(); pg.goto((HERE.parent / 'index.html').as_uri() + (f'?lang={app}' if app else '') + '#home'); pg.clock.run_for(500); pg.add_style_tag(content='svg,canvas{outline:none!important}')
        thumb = Image.open(HERE / 'cover.png').convert('RGB'); F = Film(pg, enc.stdin, total); F.n = n0; step = 0
        for sid, title, lines in T.SCENES:
            if title: step += 1
            if sid not in scenes: continue
            if ONLY and sid not in ONLY and sid not in (('lang', 'build') if {'run', 'check', 'bench', 'save'} & set(ONLY) else ('lang',)): continue
            act = ACT[sid](F) if sid in ACT else None; F.title = (str(step), title); F.hl = []; F.zoom(); F.view = F.goal
            for i, (text, _) in enumerate(lines):
                F.text = text; t0 = F.n; starts.append((sid, i, F.n / FPS + lead(F.n == 0))); want = need(dur, sid, i, i == len(lines) - 1, F.n == 0)
                if act: next(act) if i == 0 else None; next(act, None); F.wait(max(0, want - (F.n - t0)) / FPS)
                else:
                    im = card(sid, text, thumb, 0)
                    for _ in range(want): F.emit(im)
                if F.n - t0 > want + 10: print('동작이 음성보다 김', sid, i, f'{(F.n - t0 - want) / FPS:.1f}s')
                subs.append((t0 / FPS, F.n / FPS, text)); F.last.save(B / f'end_{sid}_{i}.jpg', quality=85)
            print(sid, f'{F.n / FPS:.1f}s', flush=True)
        b.close(); print('오류', errs)
    enc.stdin.close(); enc.wait(); return starts, subs, F.n

def main():
    ids = [s[0] for s in T.SCENES]
    if PART is not None:                                   # 음성은 이미 준비돼 있다
        dur = {tuple(k): v for k, v in json.loads((B / 'dur.json').read_text('utf8'))}; n0 = sum(need(dur, sid, i, False, sid == ids[0] and i == 0) for sid, _, ls in T.SCENES[:SPLIT] for i in range(len(ls)))
        out = shoot(dur, ids[SPLIT:] if PART else ids[:SPLIT], B / f'part{PART}.mp4', n0 if PART else 0, T.APP if PART else ''); (B / f'part{PART}.json').write_text(json.dumps([*out, n0]), 'utf8'); return
    dur = voices(); print(f'음성 {sum(dur.values()):.0f}초'); raw = B / 'video.mp4'
    if ONLY: starts, subs, n = shoot(dur, ids, raw, 0, '')
    else:
        (B / 'dur.json').write_text(json.dumps([[k, v] for k, v in dur.items()]), 'utf8')
        ps = [subprocess.Popen([sys.executable, __file__, LANG, f'part:{k}']) for k in (0, 1)]; assert [p.wait() for p in ps] == [0, 0], '촬영 실패'
        a, b = (json.loads((B / f'part{k}.json').read_text('utf8')) for k in (0, 1)); assert a[2] == b[3], f'앞부분 길이가 예상과 다름 {a[2]} {b[3]}'
        (B / 'parts.txt').write_text("file 'part0.mp4'\nfile 'part1.mp4'\n"); run(['ffmpeg', '-y', '-f', 'concat', '-i', str(B / 'parts.txt'), '-c', 'copy', str(raw)]); starts, subs, n = a[0] + b[0], a[1] + b[1], b[2]
    end = n / FPS
    inp, flt = [], []
    for k, (sid, i, t) in enumerate(starts): inp += ['-i', str(B / f'{sid}_{i}.wav')]; flt.append(f'[{k + 1}:a]adelay={int(t * 1000)}:all=1[a{k}]')
    flt = ';'.join(flt) + ';' + ''.join(f'[a{k}]' for k in range(len(starts))) + f'amix=inputs={len(starts)}:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,apad,atrim=0:{end:.2f}[a]'
    out = HERE / (f'유공압실습_사용설명_{LANG}.mp4' if not ONLY else 'build/test.mp4')
    tmp = pathlib.Path(tempfile.mkdtemp()) / 'out.mp4'         # 동기화 폴더에서 바로 쓰면 파일이 깨질 수 있다
    run(['ffmpeg', '-y', '-i', str(raw), *inp, '-filter_complex', flt, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-movflags', '+faststart', str(tmp)])
    bad = lambda f: subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 'null', '-'], capture_output=True).stderr
    assert not bad(tmp), '영상이 깨졌습니다'; shutil.copyfile(tmp, out); assert not bad(out), '옮긴 영상이 깨졌습니다'; shutil.rmtree(tmp.parent)
    ts = lambda t: f'{int(t // 3600):02}:{int(t // 60 % 60):02}:{int(t % 60):02},{int(t % 1 * 1000):03}'
    if not ONLY: out.with_suffix('.srt').write_text('\n'.join(f'{k + 1}\n{ts(a)} --> {ts(b)}\n{x}\n' for k, (a, b, x) in enumerate(subs)), 'utf8')
    print('완성', out, f'{end:.1f}초')
main()
