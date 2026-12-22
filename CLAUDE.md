# Kombat Engine: notes for Claude

The shared fighting game engine behind Andy Shears's Muncie Kombat (`andyshearsphd/Muncie-Kombat`), POTUS Kombat (`andyshearsphd/POTUS-Kombat`) and Legendary Kombat (`andyshearsphd/Legendary-Kombat`). Plain JavaScript and canvas, no build step. Each game keeps a pinned copy in its own `engine/` folder. The work happens in the claude.ai project "Kombat". The goal is an engine that makes it easy to port the game to new content: `tools/new_game.py` starts a new game from `starter/`.

## Working with Andy

- Wait for Andy's go before coding. A direct request to change or fix something counts as the go for that change.
- No em-dashes anywhere: code comments, commit messages, README, changelog and replies.
- Never guess. If something can't be confirmed, say so.
- Commit and push straight to `main`.

## Rules for the engine

- Game content never goes in the engine. New behavior becomes a fighter field, a `GAME` setting or a registered script that any game can use.
- Standing policy: when one game needs the engine to behave differently, add it as an option whose default keeps the old behavior, so every other game plays exactly as before. Bug fixes may apply to everyone; say which games they change.
- When every game has turned an option on with the same value, Andy may ask to make it standard and drop the setting (done in 1.26.0 for seven options). Check all games' `js/config.js` before doing that.
- Exception: the fighter and opponent select screens have one layout only, no old-style options: a big portrait grid filled from the middle, rows as even as possible, up to six per row.

## Releasing

1. Change `engine/`. Try it in a game with `tools/sync.sh <path to game repo>` and the Playtest Lab (`?lab=1`).
2. Bump `VERSION` (patch for a fix, minor for something new, major if games must change their content files), add a `CHANGELOG.md` entry, and update `README.md` (Latest, and the settings list if one changed).
3. Clone all three games next to this repo and run `python3 tools/release.py "Kombat Engine x.y.z: what changed" --footer "<attribution lines>"`. It syncs, raises each game's version number, updates the games table, runs every test, commits and pushes. It takes about 20 minutes, so run it in the background, or test the games one at a time first.
4. A change to one game only: `python3 tools/release.py --game ../<game> "what changed"`.
5. Tell Andy the new version numbers.

## Testing

- `python3 tests/run.py <game folder>` runs everything; `--only moves` and friends run one kind. See the README's Testing section. Look at notes as well as failures.
- `python3 tools/check_game.py <game folder>` is the quick look: broken links between content, and what is still missing.
- A new engine feature gets a check in `tests/features.py`. New content is covered by itself: the tests ask the game what it has.
- To look at one thing, open `?lab=1&p=<fighter id>` in Playwright Chromium at 844x390 and use `LAB.items()` and `LAB.play(item)`. `window.MK_SPEED` slows down or speeds up.
- Since 1.29 the main loop catches errors and plays on. A caught error still reaches the page's error event once per message, so tests watching page errors see it; `MK.errors` has the count and the latest message.
- On a real phone, a link ending in `?perf=1` shows the speed meter. Ask Andy for its numbers before and after speed work.
- The plan for engine work is the project doc `claude/engine-upgrade-proposal.md` (Releases 1 to 3 are 1.29.0 to 1.31.0); older measurements are in `claude/engine-performance-audit.md`.
