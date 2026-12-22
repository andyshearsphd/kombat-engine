#!/usr/bin/env python3
"""Builds the announcer's voice clips (voice/*.mp3 + voice/manifest.json) with espeak-ng and ffmpeg.

Run from the repo root after adding a fighter or a spoken line:   python3 tools/make_voice.py
To rebuild only some lines (the others stay byte for byte the same):  python3 tools/make_voice.py "plain jane" "plain jane wins"
"""
import glob, json, os, re, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'voice')
slug = lambda t: re.sub(r'^-+|-+$', '', re.sub(r'[^a-z0-9]+', '-', t.lower()))

# every line the announcer speaks; fighter names are added below. Change these if js/config.js changes the calls.
FIXED = ['fight', 'fatality', 'flawless victory', 'choose your fighter', 'finish him', 'finish her', 'finish it', 'round one', 'round two', 'round three', 'round four', 'round five']
PRONOUNCE = {}   # words the voice gets wrong, spelled the way they sound: {'pecos': 'pay cuss'}
SHOUT = {'fight': (100, 12), 'fatality': (88, 8), 'finish him': (98, 10), 'finish her': (98, 10), 'finish it': (98, 10)}   # slower and deeper: (speed, pitch)

src = ''.join(open(f).read() for f in sorted(glob.glob(os.path.join(ROOT, 'js', '*.js'))))
names = list(dict.fromkeys(a or b for a, b in re.findall(r"""id: '\w+', name: (?:'([^']+)'|"([^"]+)"), short:""", src)))
names = [n.replace("'", 'g', 1).lower() for n in names]   # the engine says the first apostrophe as a g (BALLIN' is ballin g)
every = FIXED + names + [n + ' wins' for n in names]; lines = [l.lower() for l in sys.argv[1:]] or every
FILTER = 'asetrate=22050*0.88,aresample=44100,atempo=1.5,highpass=f=250,lowpass=f=3200,acompressor=threshold=-18dB:ratio=4,volume=2,aecho=0.8:0.6:40:0.25,apad=pad_dur=0.15'
os.makedirs(OUT, exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    for line in lines:
        words = ' '.join(PRONOUNCE.get(w, w) for w in line.split(' ')); speed, pitch = SHOUT.get(line, (118, 16)); wav = os.path.join(tmp, 'x.wav')
        subprocess.run(['espeak-ng', '-v', 'en-us+m3', '-s', str(speed), '-p', str(pitch), '-g', '4', '-w', wav, words], check=True)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', FILTER, '-b:a', '64k', os.path.join(OUT, slug(line) + '.mp3')], check=True)
for f in glob.glob(os.path.join(OUT, '*.mp3')):
    if os.path.basename(f)[:-4] not in {slug(l) for l in every + lines}: os.remove(f)   # clips for lines nobody says any more
json.dump(sorted(os.path.basename(f)[:-4] for f in glob.glob(os.path.join(OUT, '*.mp3'))), open(os.path.join(OUT, 'manifest.json'), 'w'), indent=0)
print(f'{len(lines)} lines made, {len(glob.glob(os.path.join(OUT, "*.mp3")))} clips in voice/')
