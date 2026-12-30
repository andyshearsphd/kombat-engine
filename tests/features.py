"""The things every game on the engine should do: version on the title, saved ladder climb, playing on after an error,
right speed on 60 and 120 Hz screens, sound that sleeps with the page, link-only switches, and the Playtest Lab."""
import asyncio, json, re
from pathlib import Path
from common import page, serve

COUNT = "window.__n=0; (()=>{const raf=requestAnimationFrame.bind(window); window.requestAnimationFrame=cb=>raf(t=>{window.__n++; cb(t);});})();"
WIN = "(()=>{ MK.startMatch(); MK.game.winner=MK.p1; MK.game.loser=MK.p2; MK.game.phase='matchend'; MK.game.pt=5; })()"
LOSE = "(()=>{ MK.startMatch(); MK.game.winner=MK.p2; MK.game.loser=MK.p1; MK.game.phase='matchend'; MK.game.pt=5; })()"
CLIMB = "({r:MK.ladder.rung, o:MK.ladder.opps.map(x=>x.id), s:MK.ladder.stages, m:JSON.stringify(MK.ladder.meta.map(m=>m.mirror?'M':m.pair?m.pair.id:0)), p:MK.ladder.pick, scr:MK.screen})"
# a screen of any speed, with whole-millisecond clocks like Safari's
SCREEN = """(()=>{ const P=1000/%d; let q=[], next=performance.now(); window.__f=0; window.__cpu=0;
  window.requestAnimationFrame=cb=>{q.push(cb); return q.length;};
  const ch=new MessageChannel(); ch.port1.onmessage=()=>{ const n=performance.now(); if(n>=next){ const at=next; next=Math.max(next+P,n-P); const c=q; q=[]; for(const f of c){ const t0=performance.now(); f(Math.floor(at)); window.__cpu+=performance.now()-t0; } window.__f++; } setTimeout(()=>ch.port2.postMessage(0),0); }; ch.port2.postMessage(0); })();"""


async def lettering(pg):
    """Every piece of text and every button on the canvas right now."""
    await pg.evaluate('window.MK_BOXES=[]'); await pg.wait_for_timeout(150)
    return await pg.evaluate("(()=>{const l=window.MK_BOXES; window.MK_BOXES=null; const c=document.getElementById('game'), r=c.getBoundingClientRect(); return l.map(b=>({k:b.k, s:b.s, x:r.left+(b.x0+b.x1)/2/c.width*r.width, y:r.top+(b.y0+b.y1)/2/c.height*r.height}));})()")

async def tap(pg, text):
    b = [x for x in await lettering(pg) if x['k'] == 'btn' and x['s'].startswith(text)]
    if not b: return None
    await pg.mouse.click(b[-1]['x'], b[-1]['y']); await pg.wait_for_timeout(700); return b[-1]['s']


async def run(browser, game, score, quick=False):
    ok = score.ok; stamp = re.search(r'engine/game\.js\?v=([\w.-]+)', (Path(game) / 'index.html').read_text()).group(1)
    with serve(game) as url:
        await asyncio.gather(climb(browser, url, stamp, ok), guard(browser, url, ok), lab(browser, url, ok))   # mostly waiting, so side by side
        await sound(browser, url, ok); await clocks(browser, url, ok)                                            # these need the machine to themselves


async def climb(browser, url, stamp, ok):
    errs = []; pg = await page(browser, errors=errs); await pg.goto(url); await pg.wait_for_timeout(1500)
    words = [x['s'] for x in await lettering(pg)]; want = await pg.evaluate('MK.version')
    ok('version number on the title', f'V{want}' in words and (want == stamp or await pg.evaluate('GAME.version != null')), stamp); ok('no RESUME on a first visit', not any(w.startswith('RESUME') for w in words))
    F, key = await pg.evaluate("[ROSTER.FIGHTERS.map(f=>f.id), (GAME.muteKey||'kombat')+'_climb']"); A, B = min(2, len(F) - 1), min(5, len(F) - 2)
    await tap(pg, 'ARCADE LADDER'); await pg.evaluate(f'MK.sel.i={A}'); await tap(pg, 'FIGHT'); ok('the menus reach the ladder', await pg.evaluate('MK.screen') == 'ladder')
    total = await pg.evaluate('MK.ladder.opps.length'); wins = min(3, total - 1); ok('nothing saved before the first win', await pg.evaluate('MK.climb') is None)
    if wins < 1: ok('the ladder has at least two fights', False, total); return
    for _ in range(wins): await pg.evaluate(WIN); await pg.wait_for_timeout(350)
    before = await pg.evaluate(CLIMB); ok('each win climbs one step', before['r'] == wins and before['scr'] == 'ladder')
    await pg.reload(); await pg.wait_for_timeout(1500); label = f'RESUME {wins + 1} OF {total}'
    ok('RESUME after a reload', await tap(pg, 'RESUME') == label, label); ok('same fighter, foes, arenas and step', await pg.evaluate(CLIMB) == before)
    await pg.wait_for_timeout(1500); await pg.mouse.click(300, 120); await pg.wait_for_timeout(1200)
    ok('tapping starts the right fight', await pg.evaluate('[MK.screen, MK.p2 && MK.p2.def.id, MK.p1 && MK.p1.def.id]') == ['play', before['o'][wins], F[A]])
    await pg.evaluate("MK.screen='ladder'"); await pg.wait_for_timeout(300); await tap(pg, 'BACK'); await pg.evaluate(f'MK.sel.i={B}'); await tap(pg, 'FIGHT')
    c = await pg.evaluate('({c:MK.climb, r:MK.ladder.rung, p:MK.ladder.pick})'); ok('a new fighter partway is saved at the same step', c['c'] and c['c']['me'] == F[B] and c['c']['rung'] == wins == c['r'] and c['p'] == B)
    await pg.evaluate(LOSE); await pg.wait_for_timeout(300); s = await pg.evaluate('MK.screen'); await pg.evaluate('MK.game.pt=9.8'); await pg.wait_for_timeout(700)
    ok('CONTINUE running out ends the climb', s == 'continue' and await pg.evaluate('[MK.screen, MK.climb]') == ['title', None])
    await pg.evaluate(f"MK.ladder.pick=0; MK.newLadder(); MK.ladder.rung={wins - 1}"); await pg.evaluate(WIN); await pg.wait_for_timeout(400); await pg.evaluate("MK.screen='title'"); await pg.wait_for_timeout(100)
    await tap(pg, 'ARCADE LADDER'); await tap(pg, 'FIGHT'); await pg.evaluate(LOSE); await pg.wait_for_timeout(300); await pg.evaluate('MK.game.pt=9.8'); await pg.wait_for_timeout(700)
    ok('losing a new first fight keeps the older climb', await pg.evaluate('MK.climb && MK.climb.rung') == wins)
    await tap(pg, 'SINGLE MATCH'); await pg.evaluate(WIN); await pg.wait_for_timeout(400); ok('a single match leaves it alone', await pg.evaluate('[MK.screen, MK.climb.rung]') == ['result', wins])
    await pg.evaluate("MK.screen='title'"); await pg.wait_for_timeout(100); await tap(pg, 'RESUME'); await pg.evaluate('MK.ladder.rung=MK.ladder.opps.length-1'); await pg.evaluate(WIN); await pg.wait_for_timeout(500)
    ok('winning the ladder ends it', await pg.evaluate('[MK.screen, MK.climb]') == ['ending', None])
    good = {'me': F[0], 'rung': wins, 'opps': before['o'], 'stages': before['s'], 'meta': [{} for _ in before['o']]}
    for name, val, fine in [('garbage', '{"me":5', False), ('an unknown fighter', json.dumps({**good, 'me': 'nobody'}), False), ('a foe that was removed', json.dumps({**good, 'opps': ['gone'] + good['opps'][1:]}), True), ('a pair partner that was removed', json.dumps({**good, 'meta': [{'pair': 'gone'}] + good['meta'][1:]}), True)]:
        await pg.evaluate('([k,v])=>localStorage.setItem(k,v)', [key, val]); await pg.reload(); await pg.wait_for_timeout(1300); r = await tap(pg, 'RESUME')
        ok('a saved climb with ' + name, (await pg.evaluate('[MK.screen, MK.ladder.rung, MK.ladder.opps.every(Boolean)]') == ['ladder', wins, True]) if fine else r is None, r)
    await pg.goto(url + '?txt=0'); await pg.wait_for_timeout(900); off = await pg.evaluate('TXT.cached'); await pg.goto(url); await pg.wait_for_timeout(900)
    ok('?txt=0 counts on its link only', off is False and await pg.evaluate('TXT.cached') is True); ok('no errors in the menus', not errs, errs[:2]); await pg.context.close()


async def guard(browser, url, ok):
    fight = url + '?auto&p=0'
    errs = []; pg = await page(browser, COUNT + 'window.MK_P1AI=1;', errs); await pg.goto(fight); await pg.wait_for_timeout(3500)
    await pg.evaluate("(()=>{const d=MK.p2.def, h=d.head; let once=true; d.head=function(...x){ if(once){once=false; x[0].save(); x[0].beginPath(); x[0].rect(0,0,1,1); x[0].clip(); throw new Error('one bad frame');} return h.apply(this,x); };})()")
    await pg.wait_for_timeout(300); a = await pg.evaluate('[window.__n, MK.game.time]'); await pg.wait_for_timeout(1500); b = await pg.evaluate('[window.__n, MK.game.time]')
    ok('one bad frame: the game goes on', b[0] - a[0] > 30 and b[1] - a[1] > 0.7, f'{b[0] - a[0]} frames in 1.5 s'); ok('and it is reported once', errs == ['one bad frame'], errs[:3])
    n = await pg.evaluate("(()=>{ const c=document.createElement('canvas'); c.width=480; c.height=300; const g=c.getContext('2d'); RIG.digi(g,240,250,gg=>{gg.fillStyle='#fff'; gg.fillRect(200,150,80,100);}); const d=g.getImageData(0,0,480,300).data; let n=0; for(let i=3;i<d.length;i+=4) if(d[i]) n++; return n; })()")
    ok('no leftover clipping on the fighters', n > 7000, n); await pg.context.close()
    pg = await page(browser, 'window.MK_P1AI=1; window.MK_SPEED=6;'); await pg.goto(fight); await pg.wait_for_timeout(1500); await pg.evaluate("void(MK.p2.def.head=()=>{throw new Error('always bad head')})")
    s = 'play'
    for _ in range(60):
        await pg.wait_for_timeout(500); s = await pg.evaluate('MK.screen')
        if s != 'play': break
    ok('a head that never draws: the fight still finishes', s != 'play'); await pg.context.close()
    pg = await page(browser, 'window.MK_P1AI=1;'); await pg.goto(fight); await pg.wait_for_timeout(2700); await pg.evaluate("Object.defineProperty(MK.p2,'cpu',{get(){throw new Error('logic is broken')}}); 0")
    await pg.wait_for_timeout(4000); a = await pg.evaluate('MK.screen'); await pg.wait_for_timeout(3500); b = await pg.evaluate('MK.screen'); words = [x['s'] for x in await lettering(pg)]
    ok('a fight that is stuck for good: back to a working title', (a, b) == ('play', 'title') and 'ARCADE LADDER' in words, (a, b)); await pg.context.close()
    pg = await page(browser); await pg.goto(url); await pg.wait_for_timeout(1200); await pg.evaluate('MK.ladder.pick=0; MK.newLadder(); MK.startMatch()'); await pg.wait_for_timeout(500)
    await pg.evaluate("(()=>{MK.game.winner=MK.p1; MK.game.loser=MK.p2; MK.startFatality(MK.p1,MK.p2); const s=MK.game.script; s.done=false; s.ev.length=0; s.tick=()=>{throw new Error('bad fatality')};})()"); await pg.wait_for_timeout(7500)
    ok('a broken fatality: the win still counts', await pg.evaluate('[MK.screen, MK.ladder.rung]') == ['ladder', 1]); await pg.context.close()
    pg = await page(browser); await pg.goto(url); await pg.wait_for_timeout(1000); await pg.evaluate("(()=>{ for (const f of ROSTER.FIGHTERS) f.head=()=>{throw new Error('bad face')}; MK.screen='select'; })()"); await pg.wait_for_timeout(7000); a = await pg.evaluate('MK.screen'); await pg.wait_for_timeout(7000)
    words = [x['s'] for x in await lettering(pg)]; ok('broken menus: back to a title with buttons', a == 'title' and 'ARCADE LADDER' in words, a); await pg.context.close()
    pg = await page(browser); await pg.goto(url); await pg.wait_for_timeout(1200)
    r = await pg.evaluate("(()=>{ const safe=STAGES.get('no such arena').id, id=STAGES.ids().filter(x=>x!==safe).pop(); const P=CanvasRenderingContext2D.prototype, keep=P.fillRect; let n=0, st, err=null; P.fillRect=function(...a){ if(++n===3) throw new Error('bad arena'); return keep.apply(this,a); }; try { st=id?STAGES.get(id):true; } catch(e){ err=String(e); } P.fillRect=keep; return [!!st, err]; })()")
    ok('an arena that fails to paint falls back to another', r == [True, None], r); await pg.context.close()


async def clocks(browser, url, ok):
    for hz in (60, 120):
        pg = await page(browser, SCREEN % hz); await pg.goto(url); await pg.wait_for_timeout(2500); await pg.evaluate('window.__d0=RIG.digi.frame; window.__w0=performance.now()'); await pg.wait_for_timeout(3000)
        fps = await pg.evaluate('(RIG.digi.frame-window.__d0)/((performance.now()-window.__w0)/1000)'); await pg.evaluate("MK.screen='continue'; MK.game.pt=0; window.__c0=performance.now()"); await pg.wait_for_timeout(3000)
        rate = await pg.evaluate('MK.game.pt/((performance.now()-window.__c0)/1000)'); ok(f'{hz} Hz: at most 60 pictures a second', 40 < fps < 62.5, f'{fps:.0f}'); ok(f'{hz} Hz: CONTINUE runs in real time', 0.9 < rate < 1.07, f'{rate:.2f}x'); await pg.context.close()
    pg = await page(browser, 'window.MK_SPEED=8;'); await pg.goto(url); await pg.wait_for_timeout(4600); a = await pg.evaluate('[MK.screen, MK.game.demo]'); await pg.mouse.click(400, 200); await pg.wait_for_timeout(300)
    ok('the demo fight starts by itself and a tap ends it', a == ['play', True] and await pg.evaluate('MK.screen') == 'title', a); await pg.context.close()


async def sound(browser, url, ok):
    pg = await page(browser, "window.MK_P1AI=1; (()=>{ window.__o=0; const O=BaseAudioContext.prototype; for (const k of ['createOscillator','createBufferSource']) { const f=O[k]; O[k]=function(){window.__o++; window.__ac=this; return f.call(this);}; } })();")
    await pg.goto(url + '?auto&p=0'); await pg.wait_for_timeout(2000); await pg.evaluate('SFX.unlock(); SFX.music("fight",0,0)'); await pg.wait_for_timeout(1500)
    hide = "v=>{Object.defineProperty(document,'hidden',{get:()=>v,configurable:true}); document.dispatchEvent(new Event('visibilitychange'));}"
    s0 = await pg.evaluate('SFX.state'); await pg.evaluate(hide, True); await pg.wait_for_timeout(500); await pg.evaluate('window.__o=0'); await pg.wait_for_timeout(2000); r = await pg.evaluate('[SFX.state, window.__o]')
    ok('hidden page: the sound sleeps', s0 == 'running' and r == ['suspended', 0], (s0, r)); await pg.evaluate(hide, False); await pg.wait_for_timeout(1200); r = await pg.evaluate('[SFX.state, window.__o]'); ok('back again: the sound wakes', r[0] == 'running' and r[1] > 0, r)
    await pg.evaluate("window.__ac.suspend()"); await pg.wait_for_timeout(300); await pg.evaluate("(()=>{const ac=window.__ac; let st='interrupted'; const r=ac.resume.bind(ac); Object.defineProperty(ac,'state',{get:()=>st,configurable:true}); ac.resume=()=>{ st='running'; return r(); };})()")
    await pg.mouse.click(700, 300); await pg.wait_for_timeout(300); ok("a tap wakes sound left 'interrupted'", await pg.evaluate('SFX.state') == 'running')
    ok('the animal calls (croak, bleat, coyote, bear, tin pot) all play', await pg.evaluate("(()=>{try{for (const n of ['croak','bleat','coyote','bear','tinpot']) SFX[n](); return true}catch(e){return String(e)}})()") is True); await pg.context.close()


async def lab(browser, url, ok):
    pg = await page(browser); await pg.goto(url); await pg.wait_for_timeout(1000); ok('no Playtest Lab on a normal visit', await pg.evaluate('!window.LAB && !document.getElementById("lab")')); await pg.context.close()
    errs = []; pg = await page(browser, errors=errs, has_touch=True, is_mobile=True); await pg.goto(url); ids = await pg.evaluate("[ROSTER.FIGHTERS[1].id, ROSTER.FIGHTERS[0].id, STAGES.SINGLE[STAGES.SINGLE.length-1]]")
    await pg.goto(url + '?lab=1&p=%s&o=%s&s=%s' % tuple(ids)); await pg.wait_for_function('window.LAB && MK.screen === "play"'); await pg.wait_for_timeout(500)
    ok('a Lab link opens on its pick', await pg.evaluate('[LAB.pick.me, LAB.pick.foe, LAB.pick.arena, MK.p1.def.id, MK.p2.def.id, LAB.open]') == [*ids, ids[0], ids[1], True])
    name = await pg.evaluate("LAB.items().find(i => i.group === 'SPECIALS').name"); await pg.evaluate('window.MK_SPEED=4'); await pg.tap(f'#lab-panel button:has-text({json.dumps(name)})'); await pg.wait_for_timeout(120)
    a = await pg.evaluate('[LAB.busy, LAB.open]'); await pg.wait_for_function('!LAB.busy', timeout=15000); await pg.wait_for_timeout(100); ok('a tap plays a special and the panel comes back', a == [True, False] and await pg.evaluate('LAB.open'), a)
    await pg.tap('#lab-panel button:has-text("FIGHT IT YOURSELF")'); await pg.wait_for_timeout(200); shown = await pg.evaluate("getComputedStyle(document.getElementById('controls')).display"); await pg.tap('#lab-bar button:has-text("LAB")'); await pg.wait_for_timeout(200)
    ok('fighting it yourself shows the controls, and LAB brings the panel back', shown == 'block' and await pg.evaluate('LAB.open'), shown)
    ok('the Lab saves no climb and unlocks no secrets', await pg.evaluate("(()=>{const k=(GAME.muteKey||'kombat')+'_'; return !localStorage.getItem(k+'climb') && !localStorage.getItem(k+'secrets')})()")); ok('no errors in the Lab', not errs, errs[:2]); await pg.context.close()
