"""Whole fights, computer against computer at six times speed: every fighter and every boss, spread over every arena."""
import asyncio
from common import page, serve


async def run(browser, game, score, quick=False):
    with serve(game) as url:
        pg = await page(browser); await pg.goto(url); await pg.wait_for_timeout(800)
        F, B, S = await pg.evaluate('[ROSTER.FIGHTERS.map(f=>f.id), ROSTER.BOSSES.map(f=>f.id), [...new Set(STAGES.SINGLE.concat(STAGES.ROTATION, ROSTER.BOSSES.map(b=>b.arena).filter(Boolean)))]]'); await pg.context.close()
        foes = F + B; jobs = [(i, foes[(i * 3 + 1) % len(foes)], S[i % len(S)]) for i in range(len(F))] + [(i % len(F), b, S[(len(F) + i) % len(S)]) for i, b in enumerate(B)]
        jobs += [(i % len(F), F[(i + 1) % len(F)], s) for i, s in enumerate(S[len(jobs):])]   # and any arena still left
        if quick: jobs = jobs[::4]

        async def fight(p, o, s):
            errs = []; pg = await page(browser, 'window.MK_P1AI=1; window.MK_SPEED=6;', errs); await pg.goto(f'{url}?auto&p={p}&o={o}&s={s}'); over = False
            for _ in range(48):
                await pg.wait_for_timeout(500); over = await pg.evaluate("MK.screen !== 'play' && MK.screen !== 'title'")
                if over: break
            await pg.wait_for_timeout(1500); score.ok(f'{F[p]} vs {o} at {s}', not errs, errs[:2]); await pg.context.close(); return over
        done = []
        for k in range(0, len(jobs), 6): done += await asyncio.gather(*[fight(*j) for j in jobs[k:k + 6]])
        print(f'   {len(jobs)} fights, {sum(done)} ran to the end inside 24 seconds')
