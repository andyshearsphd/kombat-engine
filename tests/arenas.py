"""Builds every arena the way the ladder does, on a processor slowed four times, and points out the ones that would freeze the screen."""
from common import page, serve

SLOW = 600   # milliseconds in one block, at 4x


async def run(browser, game, score, quick=False):
    with serve(game) as url:
        errs = []; pg = await page(browser, errors=errs); cdp = await pg.context.new_cdp_session(pg); await pg.goto(url); await pg.wait_for_timeout(1500); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4}); worst = []
        for a in await pg.evaluate("[...new Set(STAGES.SINGLE.concat(STAGES.ROTATION, ROSTER.BOSSES.map(b=>b.arena).filter(Boolean)))]"):
            ms, blank, caught = await pg.evaluate("""id=>{ const e=MK.errors.n; let w=0, more=true; STAGES.prepare(id); while(more){ const t=performance.now(); more=STAGES.work(0.01); w=Math.max(w,performance.now()-t); }
              const s=STAGES.get(id), c=document.createElement('canvas'); c.width=c.height=32; const g=c.getContext('2d'); g.drawImage(s.back,0,0,s.back.width,186,0,0,32,32); const d=g.getImageData(0,0,32,32).data; let n=0; for(let i=3;i<d.length;i+=4) if(d[i]<200) n++; return [w, n>200, MK.errors.n-e]; }""", a)
            worst.append((ms, a)); score.ok(f'arena {a}', not blank and not caught, 'not painted' if blank else errs[-1:])
            if ms > SLOW: score.note(f'arena {a} holds the screen for {ms:.0f} ms in one go (4x slower than here); paint it ahead or in smaller pieces')
        ms, a = max(worst); print(f'   {len(worst)} arenas, the slowest to paint is {a}: {ms:.0f} ms in one go'); await pg.context.close()
