# Starter Kombat

An early-90s arcade fighting game for phones in landscape, built on the [Kombat Engine](https://github.com/andyshearsphd/kombat-engine) (pinned copy in `engine/`, version in `engine/VERSION`). This game's own content is in `js/`.

## Progress

Made from the engine's starter kit: two fighters, one arena.

## Files

- `js/fighters.js`: the roster
- `js/stages.js`: the arenas
- `js/fatalities.js`: the fatality scripts
- `js/config.js`: titles, projectiles, win poses and settings
- `voice/`: the announcer, built by `tools/make_voice.py` (needs espeak-ng and ffmpeg)
- `icons/`: the home screen icon

## Trying things

- `index.html?lab=1` opens the Playtest Lab: tap to play any special, finisher or win pose.
- `index.html?perf=1` shows the speed meter.
