# Kombat Engine: notes for Claude

The shared fighting game engine behind Andy Shears's Muncie Kombat (`andyshearsphd/Muncie-Kombat`) and POTUS Kombat (`andyshearsphd/POTUS-Kombat`). Plain JavaScript and canvas, no build step. Each game keeps a pinned copy in its own `engine/` folder. The work happens in the claude.ai project "Kombat". The goal is an engine that makes it easy to port the game to new content.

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

1. Change `engine/`, sync it into a game locally with `tools/sync.sh <path to game repo>` and test there.
2. Bump `VERSION` (patch for a fix, minor for something new, major if games must change their content files) and add a `CHANGELOG.md` entry.
3. Update `README.md`: the Latest notes, the settings list, and the "Games on this engine" table. The table shows the version each game actually has in its `engine/VERSION`, so update a game's row only when that game is synced and pushed.
4. Commit here, then sync, test (bump that game's `?v=` cache stamps, which are also the version number on its title screen) and push each game that should get the release. Tell Andy the new version numbers.

## Testing

- In a game: `?auto&p=<fighter index>&o=<opponent id>&s=<arena id>`, with `window.MK_P1AI`, `window.MK_NOAI` and `window.MK_SPEED` set before load. Playwright Chromium at 844x390 (phone landscape), watching for page errors.
- When a change affects every game, test every game.
- Since 1.29 the main loop catches errors and plays on. A caught error still reaches the page's error event once per message, so tests watching page errors see it; `MK.errors` has the count and the latest message.
- On a real phone, a link ending in `?perf=1` shows the speed meter (only on that link, never remembered, since 1.28.1). Ask Andy for its numbers before and after speed work.
- The plan for engine work is the project doc `claude/engine-upgrade-proposal.md` (Release 1 is 1.29.0, Release 2 is 1.30.0); older measurements are in `claude/engine-performance-audit.md`.
