"""Every special, throw, finisher, matchup and stage finisher, boss death scene and win pose, played one at a time through
the Playtest Lab. Fails on any error, and on anything that never ends."""
import asyncio, os
from common import page, serve

# plays a list of [me, foe, name-or-null] jobs and reports what happened to each item
RUN = """async ([jobs, once]) => {
  const out = [], kit = MK.lab, wait = ms => new Promise(r => setTimeout(r, ms)), reset = kit.reset;
  if (!window.__mute) { window.__mute = new Set(); Object.setPrototypeOf(SFX, new Proxy({}, { get(t, k) { if (typeof k === 'string') window.__mute.add(k); return undefined; } })); }   // sounds asked for that don't exist
  let seen = null; kit.reset = function () { if (this.busy && MK.p2) seen = { hurt: MK.p2.dmgTaken > 0 || MK.p1.hp < 70 || !!(MK.p2.silenceT > 0 || MK.p2.slowT > 0), t: this.t, cap: this.cap }; return reset.call(this); };
  for (const [me, foe, arena] of jobs) {
    LAB.pick.me = me; LAB.pick.foe = foe; LAB.pick.arena = arena; LAB.match();
    const home = { foe, arena };
    for (const it of LAB.items()) {
      if (it.you || (it.group === 'STAGE FINISHERS' && !once.stage) || (it.group === 'BASICS' && !once.basics)) continue;
      const e0 = MK.errors.n; seen = null; window.__mute.clear(); Object.assign(LAB.pick, home); LAB.match(); LAB.play(it);
      const t0 = performance.now(); while (kit.busy && performance.now() - t0 < 30000) await wait(25);
      const stuck = kit.busy; if (stuck) LAB.stop();
      out.push({ me, foe: LAB.pick.foe, group: it.group, name: it.name, errors: MK.errors.n - e0, last: MK.errors.n > e0 ? MK.errors.last : '', stuck, capped: !!seen && seen.t > seen.cap, hurt: !!seen && seen.hurt, silent: [...window.__mute], secs: (performance.now() - t0) / 1000 });
      // a special with a limited reach, from the farthest the computer would use it; and a thrown one at the shortest foe
      const sp = it.group === 'SPECIALS' && ROSTER.ALL[me].specials.find(s => s.name === it.name); if (!sp || sp.kind === 'parry') continue;
      const small = ROSTER.FIGHTERS.filter(f => f.id !== me).sort((a, b) => a.k - b.k)[0].id, range = kit.range; out[out.length - 1].misses = [];
      for (const [what, who, far] of [['from as far as the computer uses it', foe, kit.far(sp)], ['against the shortest fighter', small, 0]]) {
        if (far ? far >= 900 : sp.kind !== 'proj') continue;
        Object.assign(LAB.pick, home, { foe: who }); LAB.match(); seen = null; if (far) kit.range = () => far; kit.special(sp); kit.range = range;
        const t1 = performance.now(); while (kit.busy && performance.now() - t1 < 15000) await wait(20); if (kit.busy) LAB.stop(); if (seen && !seen.hurt) out[out.length - 1].misses.push(what + ' (' + who + ')');
      }
    }
  }
  return out;
}"""


async def run(browser, game, score, quick=False):
    with serve(game) as url:
        pg = await page(browser); await pg.goto(url + '?lab=1'); await pg.wait_for_function('window.LAB && MK.screen === "play"')
        me, foes, bosses, arenas, pits = await pg.evaluate("[LAB.ME.map(f => f.id), ROSTER.FIGHTERS.map(f => f.id), ROSTER.BOSSES.filter(b => b.boss && !b.plainFinish).map(b => b.id), LAB.ARENAS, STAGES.pits().length]")
        by = await pg.evaluate("Object.fromEntries(LAB.FOE.map(f => [f.id, Object.keys(f.deathBy || {})]))"); await pg.context.close()
        n = len(foes); jobs = []
        for i, m in enumerate(me):
            foe = foes[(i * 5 + 3) % n]; foe = foes[(i * 5 + 4) % n] if foe == m else foe
            jobs.append(([m, foe, arenas[i % len(arenas)]], {'stage': False, 'basics': i < 3 or not quick}))
        jobs += [([foes[0], foes[1 % n], arenas[0]], {'stage': True, 'basics': False})] if pits else []
        jobs += [([foes[i % n], b, arenas[0]], {'stage': False, 'basics': False}) for i, b in enumerate(bosses)]            # each boss's own death scene
        jobs += [([w, f, arenas[0]], {'stage': False, 'basics': False}) for f, ws in by.items() for w in ws if w in me]     # and the ones only one rival gets
        rows, lock, pages = [], asyncio.Lock(), max(2, min(4, os.cpu_count() or 2))

        async def worker(k):
            pg = await page(browser, 'window.MK_SPEED = 8;'); await pg.goto(url + '?lab=1'); await pg.wait_for_function('window.LAB && MK.screen === "play"'); await pg.evaluate('window.MK_SPEED = 8')
            while True:
                async with lock:
                    if not jobs: break
                    job, once = jobs.pop(0)
                rows.extend(await pg.evaluate(RUN, [[job], once]))
            await pg.context.close()
        await asyncio.gather(*[worker(k) for k in range(pages)])
    for r in rows:
        score.ok(f"{r['me']} vs {r['foe']}: {r['name']}", not r['errors'] and not r['stuck'], r['last'] or 'never ended')
        if r['group'] == 'SPECIALS' and not r['errors'] and (not r['hurt'] or r['capped']): score.note(f"{r['me']}: {r['name']} " + ('ran past its time limit' if r['capped'] else f"didn't hurt {r['foe']}, standing still"))
    for r in rows:
        for m in r.get('misses') or []: score.note(f"{r['me']}: {r['name']} misses {m}")
    for name, who in sorted({(x, f"{r['me']}: {r['name']}") for r in rows for x in r['silent']}): score.note(f'{who} asks for a sound the engine doesn\'t have: {name}')
    kinds = {}
    for r in rows: kinds[r['group']] = kinds.get(r['group'], 0) + 1
    print('   played ' + ', '.join(f'{v} {k.lower()}' for k, v in kinds.items()))
