#!/usr/bin/env python3
"""Lists what is broken and what is still missing in a game on the engine.

  python3 tools/check_game.py ../Legendary-Kombat [more games...]

BROKEN is something that would go wrong in play or on people's phones. TO DO is something a finished game has that this one
doesn't yet. Ends with an error if anything is broken. Needs Playwright (Chromium), and node for the syntax check."""
import asyncio, filecmp, hashlib, json, re, shutil, subprocess, sys
from pathlib import Path

ENGINE = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ENGINE / 'tests'))
from common import ARGS, page, serve   # noqa: E402

# asks the running game about its own content
ASK = r"""(shots) => {
  const G = window.GAME || {}, bad = [], todo = [], A = ROSTER.ALL, F = ROSTER.FIGHTERS, B = ROSTER.BOSSES, X = ROSTER.EXTRAS || [], all = [...F, ...B, ...X], has = id => FATAL.has(id), kinds = MK.lab.kinds, arenas = MK.lab.arenas;
  const calls = Object.assign({ fight: 'FIGHT!', round: 'ROUND', fatality: 'FATALITY', flawless: 'FLAWLESS VICTORY', wins: 'WINS' }, G.calls || {});
  const says = s => s.replace(/[!.]/g, '').toLowerCase(), nm = d => d.name.replace("'", 'g').toLowerCase(), lines = [says(calls.fight), says(calls.fatality), says(calls.flawless), ...['one', 'two', 'three'].map(n => says(calls.round) + ' ' + n)];
  if (F.length < 2) bad.push('fewer than two playable fighters');
  if (!G.title) bad.push('GAME.title is missing');
  const seen = new Set();
  for (const d of all) {
    const who = d.name || d.id; if (seen.has(d.id)) bad.push(`two fighters share the id ${d.id}`); seen.add(d.id);
    if (!d.name || !d.short) bad.push(`${d.id}: needs a name and a short name`);
    if (!['HIM', 'HER', 'IT'].includes(d.him)) bad.push(`${who}: him must be HIM, HER or IT (it is ${d.him})`);
    if (!d.head) bad.push(`${who}: no head`);
    if (!d.bio) todo.push(`${who}: no bio line for the select screen`);
    for (const s of d.specials) {
      if (!kinds.includes(s.kind)) bad.push(`${who}: ${s.name} has an unknown kind, ${s.kind}`);
      if (s.kind === 'proj' && !(s.proj && ((G.projectiles || {})[s.proj.kind] || shots.includes(s.proj.kind)))) bad.push(`${who}: ${s.name} throws ${s.proj && s.proj.kind}, which isn't defined in GAME.projectiles`);
    }
    for (const x of [...d.fatalList, ...(d.vsFatals || [])]) if (!has(x.id)) bad.push(`${who}: the fatality ${x.name} has no script, ${x.id}`);
    for (const x of d.vsFatals || []) for (const id of [].concat(x.vs)) if (!A[id]) bad.push(`${who}: the matchup fatality ${x.name} is against ${id}, who isn't in the roster`);
    for (const [k, v] of [...Object.entries(d.deathBy || {}), ...Object.entries(d.yieldTo || {})]) { if (!A[k]) bad.push(`${who}: has a special ending against ${k}, who isn't in the roster`); if (!has(v)) bad.push(`${who}: the ending ${v} has no script`); }
    if (d.boss) { if (d.arena && !arenas.includes(d.arena)) bad.push(`${who}: the boss arena ${d.arena} doesn't exist`); if (!d.arena) todo.push(`${who}: no home arena`); if (!d.plainFinish && !(d.death && has(d.death))) bad.push(`${who}: a boss needs a death script or plainFinish`); }
    if (X.includes(d)) continue;
    if (!d.specials.length) todo.push(`${who}: no specials`);
    if (!d.fatalList.length) todo.push(`${who}: no fatality`);
    if (!MK.lab.winners.includes(d.id)) todo.push(`${who}: no win pose`);
    if (!d.front) todo.push(`${who}: no front view for win poses`);
    const lore = d.lore || (G.lore || {})[d.id]; if (G.bios && !(Array.isArray(lore) && lore.length === 2)) todo.push(`${who}: no CHARACTERS guide entry (two sentences)`);
    lines.push(nm(d), nm(d) + ' ' + says(calls.wins));
  }
  for (const h of new Set(all.map(d => d.him))) lines.push(says(calls.finish ? calls.finish.replace('%s', h) : 'FINISH ' + h));
  if (calls.choose) lines.push(says(calls.choose)); else lines.push('choose your fighter');
  for (const id of [...STAGES.ROTATION, ...STAGES.SINGLE]) if (!arenas.includes(id)) bad.push(`the arena ${id} is listed but not defined`);
  for (const id of arenas) { const p = STAGES.pit(id); if (p && !has(p === true ? id : p)) bad.push(`the arena ${id} has a pit with no script, ${p}`); }
  for (const k of ['mascot', 'selectStart']) if (G[k] && !A[G[k]]) bad.push(`GAME.${k} is ${G[k]}, who isn't in the roster`);
  if (!G.voiceClips) todo.push('no announcer clips (GAME.voiceClips): the browser voice is used');
  return { bad, todo, clips: G.voiceClips || null, lines: [...new Set(lines.map(t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')))] };
}"""


def files(game):
    """What can be told from the files alone."""
    bad, todo = [], []; html = (game / 'index.html').read_text(); stamps = set(re.findall(r'\.(?:js|css)\?v=([\w.-]+)"', html)); tags = re.findall(r'<script src="([^"?]+)', html)
    if len(stamps) != 1: bad.append(f'index.html: every script and css tag needs the same ?v= stamp, found {sorted(stamps) or "none"}')
    for t in tags:
        if not (game / t).exists(): bad.append(f'index.html loads {t}, which does not exist')
    for f in sorted((game / 'js').glob('*.js')):
        if f'js/{f.name}' not in tags: todo.append(f'js/{f.name} is never loaded by index.html')
        if shutil.which('node'):
            r = subprocess.run(['node', '--check', str(f)], capture_output=True, text=True)
            if r.returncode: bad.append(f'js/{f.name}: ' + (r.stderr.strip().splitlines() or ['syntax error'])[-1])
    for f in [game / 'index.html', *game.glob('*.md'), *(game / 'js').glob('*.js')]:
        n = f.read_text().count('\u2014')
        if n: bad.append(f'{f.relative_to(game)}: {n} em-dash{"es" if n > 1 else ""}')
    have, latest = (game / 'engine' / 'VERSION').read_text().strip(), (ENGINE / 'VERSION').read_text().strip()
    if have != latest: todo.append(f'on engine {have}; the latest is {latest}')
    else:
        c = filecmp.dircmp(ENGINE / 'engine', game / 'engine', ignore=['VERSION']); off = c.left_only + c.right_only + c.diff_files + c.subdirs['fonts'].diff_files
        if off: bad.append(f'engine/ differs from engine {latest}: {", ".join(off)}. Never edit it in a game')
    if f'Kombat Engine {have} ' not in html: todo.append(f'the comment in index.html doesn\'t say Kombat Engine {have}')
    man = game / 'manifest.webmanifest'
    if not man.exists(): bad.append('manifest.webmanifest is missing')
    else:
        for i in json.loads(man.read_text()).get('icons', []):
            p = game / i['src'].split('?')[0]
            if not p.exists(): bad.append(f'the icon {i["src"]} is missing')
            elif hashlib.md5(p.read_bytes()).digest() in {hashlib.md5(q.read_bytes()).digest() for q in (ENGINE / 'starter' / 'icons').glob('*.png')}: todo.append(f'{i["src"].split("?")[0]} is still the starter kit\'s')
    for n in ('README.md', 'CLAUDE.md'):
        if not (game / n).exists(): todo.append(f'no {n}')
    return bad, todo


async def check(browser, game):
    """(broken, to do) for one game folder."""
    game = Path(game).resolve(); bad, todo = files(game); shots = sorted(set(re.findall(r"(?:kind === |case )'(\w+)'", (game / 'engine' / 'game.js').read_text())))   # the engine's own thrown things
    with serve(game) as url:
        errs = []; pg = await page(browser, errors=errs); await pg.goto(url); await pg.wait_for_timeout(1500)
        if not await pg.evaluate('!!(window.MK && MK.lab && MK.lab.kinds)'): bad.append('the game does not start: ' + (errs[0] if errs else 'needs engine 1.31 or newer')); return bad, todo
        bad += ['on the title screen: ' + e for e in errs]; r = await pg.evaluate(ASK, shots); await pg.context.close()
    bad += r['bad']; todo += r['todo']
    if r['clips']:
        m = game / r['clips'] / 'manifest.json'; have = set(json.loads(m.read_text())) if m.exists() else set(); need = [l for l in r['lines'] if l not in have]
        if not m.exists(): todo.append('no announcer clips yet: run tools/make_voice.py')
        elif need: todo.append(f'announcer clips missing for: {", ".join(need)}. Run tools/make_voice.py')
        bad += [f'the voice clip {k}.mp3 is listed but missing' for k in sorted(have) if not (game / r['clips'] / f'{k}.mp3').exists()]
    return bad, todo


async def main(games):
    from playwright.async_api import async_playwright
    broken = 0
    async with async_playwright() as pw:
        br = await pw.chromium.launch(args=ARGS)
        for g in games:
            bad, todo = await check(br, g); broken += len(bad); print(f'\n{Path(g).resolve().name}: {len(bad)} broken, {len(todo)} to do')
            for x in bad: print('   BROKEN  ' + x)
            for x in todo: print('   TO DO   ' + x)
        await br.close()
    return broken

if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit(__doc__)
    sys.exit(1 if asyncio.run(main(sys.argv[1:])) else 0)
