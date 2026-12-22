#!/usr/bin/env python3
"""Starts a new game from the starter kit: two fighters and one arena, ready to play and ready to change.

  python3 tools/new_game.py "Zoo Kombat" ../zoo-kombat --key zoo --accent "#3aa860"

--key is the short word its saves and home screen card are kept under (default: the first word of the name). Every game
on the same site needs its own. The new folder is not a git repo yet; make one, push it, and turn on GitHub Pages."""
import argparse, re, shutil, subprocess, sys
from pathlib import Path

ENGINE = Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('name'); ap.add_argument('folder'); ap.add_argument('--key'); ap.add_argument('--accent', default='#d8261c'); ap.add_argument('--no-voice', action='store_true', help='skip making the announcer clips')
a = ap.parse_args(); to = Path(a.folder).resolve(); key = a.key or re.sub(r'[^a-z0-9]', '', a.name.lower().split(' ')[0])
if to.exists() and any(p.name != '.git' for p in to.iterdir()): sys.exit(f'{to} already has something in it')
shutil.copytree(ENGINE / 'starter', to, dirs_exist_ok=True)
for f in to.rglob('*'):
    if f.suffix not in ('.html', '.js', '.md', '.webmanifest', '.py'): continue
    s = f.read_text().replace('STARTER KOMBAT', a.name.upper()).replace('Starter Kombat', a.name).replace('data-key="starter"', f'data-key="{key}"').replace('starter_muted', f'{key}_muted').replace('data-accent="#d8261c"', f'data-accent="{a.accent}"').replace('color:#d8261c', f'color:{a.accent}').replace('Kombat Engine 0.0.0', 'Kombat Engine ' + (ENGINE / 'VERSION').read_text().strip()).replace('../<this folder>', f'../{to.name}')
    f.write_text(s)
subprocess.run(['sh', str(ENGINE / 'tools' / 'sync.sh'), str(to)], check=True, stdout=subprocess.DEVNULL)
if a.no_voice: pass
elif shutil.which('espeak-ng') and shutil.which('ffmpeg'): subprocess.run([sys.executable, 'tools/make_voice.py'], cwd=to, check=True)
else: print('No announcer clips yet: espeak-ng or ffmpeg is missing. Install them and run tools/make_voice.py in the new game.')
print(f'{a.name} is in {to}\nNext: python3 tools/check_game.py {a.folder}, then open its index.html from a web server (python3 -m http.server)')
