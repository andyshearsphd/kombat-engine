#!/usr/bin/env python3
"""Tests games on the Kombat Engine: every fighter, boss, arena, special, finisher and win pose, and the engine's own features.

  python3 tests/run.py                              every game folder next to this repo, and a fresh starter game
  python3 tests/run.py ../Legendary-Kombat          just that one
  python3 tests/run.py ../POTUS-Kombat --only moves,fights
  python3 tests/run.py --quick                      a shorter pass while working

The checks, in order:
  content    tools/check_game.py: broken links between content, missing pieces, stamps, em-dashes, an edited engine copy
  arenas     builds every arena and points out the ones that would freeze the screen
  features   version, saved climb, playing on after an error, 60 and 120 Hz, sound, switches, the Playtest Lab
  moves      plays every special, finisher, matchup, stage finisher, death scene and win pose
  fights     whole fights for every fighter and boss
  webkit     a short run in iPhone Safari's browser family, if WebKitGTK is installed (see tests/webkit.py)

Needs Playwright with Chromium. A real phone's speed, touch and sound can't be tested here."""
import argparse, asyncio, contextlib, json, shutil, subprocess, sys, tempfile, time
from pathlib import Path

ENGINE = Path(__file__).resolve().parent.parent
sys.path[:0] = [str(ENGINE / 'tests'), str(ENGINE / 'tools')]
import arenas, features, fights, moves   # noqa: E402
import check_game                        # noqa: E402
from common import ARGS, Score, serve    # noqa: E402


async def content(browser, game, score, quick=False):
    bad, todo = await check_game.check(browser, game)
    for b in bad: score.ok(b, False)
    for t in todo: score.note('to do: ' + t)
    score.ok('content', not bad)


def webkit_python():
    """A Python that can drive WebKitGTK, or None."""
    if not shutil.which('xvfb-run'): return None
    for p in ('/usr/bin/python3', '/usr/bin/python3.12', '/usr/bin/python3.13', sys.executable):
        with contextlib.suppress(OSError):
            if not subprocess.run([p, '-c', "import gi; gi.require_version('WebKit2', '4.1')"], capture_output=True).returncode: return p


async def webkit(browser, game, score, quick=False):
    py = webkit_python()
    if not py: print('   skipped: WebKitGTK is not installed (apt-get install gir1.2-webkit2-4.1 python3-gi xvfb)'); return
    with serve(game) as url:
        p = await asyncio.create_subprocess_exec('xvfb-run', '-a', py, str(ENGINE / 'tests' / 'webkit.py'), url, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL); out, _ = await p.communicate()
    try: r = json.loads(out.decode().strip().splitlines()[-1])
    except (IndexError, ValueError): r = {'failed': 'no answer'}
    if not score.ok('WebKit: runs', 'failed' not in r, r.get('failed')): return
    score.ok('WebKit: everything played ends', 'stuck' not in r, r.get('stuck')); score.ok('WebKit: the only error is the planted one', r['caught'] == 1 and r['last'] == 'one bad frame', f"{r['caught']}: {r['last']}"); score.ok('WebKit: one bad frame, and the game goes on', r['ranOn'] > 1, r['ranOn'])
    print(f"   played {r['played']} moves and finishers in WebKit")

SUITES = {'content': content, 'arenas': arenas.run, 'features': features.run, 'moves': moves.run, 'fights': fights.run, 'webkit': webkit}


def next_door():
    """The games checked out beside the engine."""
    return sorted(p.parent.parent for p in ENGINE.parent.glob('*/engine/VERSION') if (p.parent.parent / 'index.html').exists())


async def main(games, only, quick):
    from playwright.async_api import async_playwright
    scores = []
    async with async_playwright() as pw:
        for g in games:
            s = Score(Path(g).resolve().name); scores.append(s); print(f'\n== {s.game}', flush=True)
            for name in only:
                t = time.time(); print(f' {name}', flush=True); br = await pw.chromium.launch(args=ARGS)
                try: await SUITES[name](br, Path(g).resolve(), s, quick)
                except Exception as e: s.ok(f'{name} could not finish', False, f'{type(e).__name__}: {str(e).splitlines()[0][:200] if str(e) else ""}')
                await br.close(); print(f'   {time.time() - t:.0f} s', flush=True)
    print('\n' + '\n'.join(f'{s.game}: {s.passed} passed, {len(s.failed)} failed, {len(s.notes)} notes' for s in scores)); return sum(len(s.failed) for s in scores)

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('games', nargs='*'); ap.add_argument('--only', default=','.join(SUITES)); ap.add_argument('--quick', action='store_true'); ap.add_argument('--no-starter', action='store_true')
    a = ap.parse_args(); only = a.only.split(',')
    if set(only) - set(SUITES): ap.error('--only takes: ' + ', '.join(SUITES))
    with tempfile.TemporaryDirectory() as tmp:
        games = a.games or next_door()
        if not a.games and not a.no_starter:
            fresh = Path(tmp) / 'starter-game'; subprocess.run([sys.executable, str(ENGINE / 'tools' / 'new_game.py'), 'Test Kombat', str(fresh)], check=True, stdout=subprocess.DEVNULL); games = [fresh, *games]
        sys.exit(1 if asyncio.run(main(games, only, a.quick)) else 0)
