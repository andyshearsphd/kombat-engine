# Starter Kombat: notes for Claude

A landscape phone fighting game in plain JavaScript and canvas, on the shared Kombat Engine. It holds only its own content. Andy designs, Claude codes.

## Working with Andy

- Wait for Andy's go before coding. Design first: pitch options (tap choices with a "none of these" reroll work well on his phone), agree, then build. A direct request to change or fix something counts as the go for that change.
- No em-dashes anywhere: code comments, commit messages, README, in-game text and replies.
- Never guess. If something can't be confirmed (a fact, how something sounds, how it plays on a real phone), say so.
- Commit and push straight to `main`, and keep `README.md` up to date.
- Finish with a short plain-language summary of what changed in play, what was tested and what wasn't, and the new version number.

## Layout

- `js/fighters.js` roster, `js/stages.js` arenas, `js/fatalities.js` fatalities, `js/config.js` titles, projectiles, win poses and settings.
- `engine/` is a pinned copy of Kombat Engine. Never edit it here: change `andyshearsphd/kombat-engine` and release it from there.
- `voice/` is built by `tools/make_voice.py`. Rerun it after adding a fighter.

## Every change

From a checkout of the engine repo next to this one:

- `python3 tools/check_game.py ../<this folder>` lists what is broken or still missing.
- `python3 tools/release.py --game ../<this folder> "what changed"` raises the version number, runs the tests, commits and pushes.

## Standing design decisions

(none yet)
