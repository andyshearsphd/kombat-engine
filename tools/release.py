#!/usr/bin/env python3
"""Ships a change in one go: version numbers, tests, commits and pushes. Nothing is committed unless every test passes.

A new engine release, to the engine repo and every game folder next to it (bump VERSION and write its CHANGELOG entry first):
  python3 tools/release.py "Kombat Engine 1.31.0: what changed"

One game's own change:
  python3 tools/release.py --game ../Legendary-Kombat "What changed"

  --dry       do everything except commit and push
  --quick     the shorter tests
  --footer    lines to put at the end of every commit message

For each game it raises the ?v= stamp on every script and css tag, which is also the version number on the title screen
(once: running it again after fixing a failed test keeps the number). An engine release also copies the engine in and
updates the engine README's table of games."""
import argparse, re, subprocess, sys, time
from pathlib import Path

ENGINE = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ENGINE / 'tests'))
STAMP = re.compile(r'engine/game\.js\?v=([\w.-]+)"')


def git(repo, *a, ok=False):
    r = subprocess.run(['git', '-C', str(repo), *a], capture_output=True, text=True)
    if r.returncode and not ok: sys.exit(f'{repo.name}: git {a[0]} failed\n{r.stderr.strip()}')
    return r.stdout.strip()

def current(repo):
    """Stops unless this checkout is on main with everything that is on GitHub."""
    git(repo, 'fetch', '-q', 'origin')
    if git(repo, 'rev-parse', '--abbrev-ref', 'HEAD') != 'main': sys.exit(f'{repo.name} is not on main')
    if git(repo, 'rev-list', '--count', 'HEAD..origin/main') != '0': sys.exit(f'{repo.name} is behind GitHub: pull first')

def bump(game, version):
    """Raises the last number in the stamp: 203.2 to 203.3, 41 to 42."""
    page = game / 'index.html'; html = page.read_text(); now = STAMP.search(html).group(1); shipped = STAMP.search(git(game, 'show', 'HEAD:index.html'))
    new = now
    if shipped and shipped.group(1) == now: new = re.sub(r'\d+$', lambda m: str(int(m.group()) + 1), now)
    page.write_text(re.sub(r'Kombat Engine \d+\.\d+\.\d+', f'Kombat Engine {version}', html.replace(f'?v={now}"', f'?v={new}"'))); return new

def table(rows):
    """Writes the version each game has into the engine README."""
    f = ENGINE / 'README.md'; out = []
    for line in f.read_text().split('\n'):
        for name, version in rows.items():
            if line.startswith('|') and f'andyshearsphd/{name}]'.lower() in line.lower(): line = re.sub(r'\| [\d.]+ \|$', f'| {version} |', line)
        out.append(line)
    f.write_text('\n'.join(out))

def ship(repo, message, footer):
    git(repo, 'add', '-A')
    if not git(repo, 'status', '--porcelain'): print(f'  {repo.name}: nothing to commit'); return
    git(repo, 'commit', '-q', '-m', message + (f'\n\n{footer}' if footer else '')); git(repo, 'push', '-q', 'origin', 'HEAD:main'); git(repo, 'fetch', '-q', 'origin')
    a, b = git(repo, 'rev-parse', 'HEAD'), git(repo, 'rev-parse', 'origin/main'); print(f'  {repo.name}: {a[:7]} ' + ('is on GitHub' if a == b else 'DID NOT REACH GitHub'))
    if a != b: sys.exit(1)

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('message'); ap.add_argument('--game', action='append'); ap.add_argument('--dry', action='store_true'); ap.add_argument('--quick', action='store_true'); ap.add_argument('--footer', default='')
    a = ap.parse_args(); version = (ENGINE / 'VERSION').read_text().strip()
    from run import next_door
    games = [Path(g).resolve() for g in a.game] if a.game else next_door()
    if not games: sys.exit('no game folders found next to the engine')
    if '\u2014' in a.message: sys.exit('no em-dashes in commit messages')
    for r in games + ([] if a.game else [ENGINE]): current(r)
    if not a.game:
        if f'## {version} ' not in (ENGINE / 'CHANGELOG.md').read_text(): sys.exit(f'CHANGELOG.md has no entry for {version}')
        for g in games: subprocess.run(['sh', str(ENGINE / 'tools' / 'sync.sh'), str(g)], check=True, stdout=subprocess.DEVNULL)
        table({re.sub(r'\.git$', '', git(g, 'remote', 'get-url', 'origin')).split('/')[-1]: version for g in games})
    numbers = {g: bump(g, (g / 'engine' / 'VERSION').read_text().strip()) for g in games}
    print('Versions: ' + ', '.join(f'{g.name} V{v}' for g, v in numbers.items()), flush=True); t = time.time()
    if subprocess.run([sys.executable, str(ENGINE / 'tests' / 'run.py'), *([str(g) for g in games] if a.game else []), *(['--quick'] if a.quick else [])]).returncode:
        sys.exit('\nTests failed, so nothing was committed. Fix it and run this again; the version numbers stay as they are.')
    print(f'\nAll tests passed in {(time.time() - t) / 60:.0f} minutes.')
    if a.dry: print('Dry run: nothing committed.'); return
    for r in ([] if a.game else [ENGINE]) + games: ship(r, a.message + (f' (V{numbers[r]})' if r in numbers else ''), a.footer)
    print('Live in a minute or two: ' + ', '.join(f'{g.name} V{v}' for g, v in numbers.items()))

if __name__ == '__main__': main()
