# Kombat Engine

The shared fighting game engine behind Muncie Kombat and the games that follow it: an early-90s arcade fighter for phones in landscape, written in plain JavaScript and the HTML canvas with no build step and no libraries.

The engine handles everything that isn't specific to one game: the skeletal fighter rig and digitized look, controls (touch joystick, buttons, keyboard), moves, combos, throws, Matrix moves, up to three specials and three fatalities per fighter, projectiles, the CPU opponent, blood and gore, the camera, rounds and FINISH HIM, the fatality player, the arcade ladder (with optional mirror match and endurance rounds), single match, menus, the HUD, the synthesized music, sound effects and announcer, and the add-to-home-screen card.

A game supplies the content: its fighters, arenas, fatalities, victory poses, titles and icons.

## Latest

**1.33.0** stops rope and tongue pulls from punching over the foe (a hauling pose instead), adds a projectile `ahead` option, and rebuilds the croak, bleat and coyote sounds, with new bear and tin pot sounds.

**1.32.0** makes the computer use a special only from where it can land, and aims shots fired in a burst, so they no longer pass over short fighters. Both apply to every game.

**1.31.0** adds tools: the Playtest Lab (`?lab=1`, tap to play any special, finisher or win pose), an automatic test run, a content checker, a starter kit for new games and a one-command release. See Testing, Starting a new game and Changing the engine below.

**1.30.0** is about speed, with no change to the look: banners are lettered once and made ahead of time, blood on the floor is one picture instead of hundreds of stains, and the select screens repaint less. Title-screen fighters should pass `cache` to `RIG.digi`, as all three games now do.

**1.29.0** is about never stopping: one bad frame no longer freezes a game, the ladder climb is saved with a RESUME button on the title screen, the title shows a version number, sound sleeps and wakes with the page, and 120 Hz phones do about half the work with countdowns that run at the right speed. All standard, nothing to turn on.

**1.28.1**: the speed meter shows only on a link with `?perf=1` and is no longer remembered, so it no longer turns up in every game on the site.

**1.28.0** adds `mod.tether` (a visible tongue or rope on grab specials), `mod.pullDaze`, and the sounds `croak`, `bleat`, `coyote`, `flame` and `sizzle`.

**1.27.0** adds homing leaps (`mod.home`, `mod.vy`) that land on the foe from anywhere.

**1.26.0** makes seven options standard, since every game had them on: the difficulty button, the title demo fight, firm spacing, aimed strikes, ladder BACK keeping your step, move words over the fighter and full-health flawless. The settings are gone; old ones are ignored.

**1.25.0** adds a special's `onHit` hook and `st.hitDone`, so a prop can break when the hit lands.

**1.24.0** fixes DOWN-first motions after a long crouch (all games), keeps an aimed strike's full reach, and adds sound-wave, sure-shot and tracking projectiles, `GAME.cloudScale` and new steam-whistle, rail and diesel sounds.

**1.23.0** adds `aiStyle: { dummy: true }` for a practice dummy that never fights back.

**1.22.0** adds `backWings`: wings on the back of a fighter that also has arms, folded while fighting and spread in the air, in flying moves and the win pose.

**1.21.0** adds `GAME.autoAim` (strikes and shots aim at a foe of a different height), `GAME.projScale`, a projectile's `from` joint, the `weapon` fighter field and `st.limb` / `st.mts` for hand hooks.

**1.20.0** reworks the character guide: no page title, the name in headline type, and SINGLE MATCH and ARCADE LADDER buttons under a playable fighter's text that start a game with them.

**1.19.0** keeps the character guide clear of a phone notch, drops its small portrait for a much bigger full body, adds `wingsBehind` (wings drawn behind the body so they never hide the action), and reports `move: 'proj'` and the special's name to hand hooks during projectile specials.

**1.18.0** adds a character guide: `GAME.bios: true` puts a CHARACTERS button on the ABOUT page that opens a scrolling, alphabetical list of every fighter and boss. Tapping a name shows its portrait, its full body and two sentences from `def.lore` or `GAME.lore[id]`: the real-world story, then the fighter in the game. `{ sort: 'last' }` files people by last name, `{ extras: true }` lists practice opponents too. Off by default; on in POTUS Kombat and Legendary Kombat.

**1.17.0** adds new body types as fighter fields, all off unless a fighter sets them: `poseMod` (rewrite any pose, for four-legged fighters), `noLegs` and `hover` (a floating body), `noArms` and `kickOnly` (a legs-only body). Muncie Kombat and POTUS Kombat are unchanged.

**1.16.0** adds `GAME.oneEye`: side-profile human heads drawn with `KIT.humanHead` show one eye instead of the 3/4 view's two. A head can also set `oneEye` itself. Off by default, so Muncie Kombat and POTUS Kombat look the same.

**1.15.0** draws each piece of lettering once and reuses it instead of redrawing headlines every frame, a suspect for the slowdowns a real phone showed on the arena picker and under round-end banners. It looks the same. A link ending in `?txt=0` turns it off so the speed meter can compare (since 1.29.0 on that link only, never remembered).

**1.14.0** is about speed and memory, with no change to how anything looks or plays: a speed meter for checking on a real phone (`?perf=1`), arenas built ahead on the ladder screen so fights start without a freeze, at most six built arenas kept, and announcer clips decoded only when needed with their trailing silence trimmed (sound memory down from about 22 to 25 MB to under 5 MB). See CHANGELOG.md.

**1.11.0** adds options for POTUS Kombat, all off unless a game uses them: firmer body spacing with point-blank hits (`spacing`), secret matchup-only fatalities (`vsFatals`), pop-in cameos for game events (`popins`), fighters who change sides mid-fight (`turn`), a difficulty setting (`difficulty`), a title-screen demo fight (`demo`), a fatality camera zoom (`api.zoom`), and tunes whose chords follow the melody (`follow`). See CHANGELOG.md.

**1.12** adds `yieldTo` (any fatality from a named rival plays a set scene), overhand throws, a foreground stage layer (`STAGES.fore`), fighter-anchored move words (`wordsAtFighter`) and full-health flawless wins (`flawlessFull`), plus fixes for leap specials and midair stuns. See CHANGELOG.md.

**1.9.5** centres the ABOUT page's block of text on the page.

**1.9.4** lets the ABOUT page indent a bullet under another: start the line with two spaces, `  • `.

**1.9.3** adds an optional ABOUT page off the title screen: `GAME.about = { title, lines }`, where a line starting with `• ` is a bullet, `''` is a gap and `*words in asterisks*` are set in gold.

**1.9.2** is about speed: Matrix afterimages, portraits, fatalities, menus and the digitizer's pixel pass all got cheaper, with no change to the look. The pause menu also lost its duplicate RESUME button.

**1.9.1** is a clean-up with no change to how anything plays, except that the win, fatality and flawless banners and calls now wait while the game is paused. Dead code and leftovers are gone, repeated code became small shared helpers, and every `GAME` setting is listed with its default at the top of `engine/game.js`.

**1.9.0** got rid of corner traps, on by default: a combo damage cap, at most three launches per trip through the air, the attacker pushed back when hitting someone pinned at the edge, and a CPU that fights its way out of corners.

Everything earlier, release by release, is in `CHANGELOG.md`.

## Games on this engine

| Game | Repo | Engine version |
| --- | --- | --- |
| Muncie Kombat | [andyshearsphd/Muncie-Kombat](https://github.com/andyshearsphd/Muncie-Kombat) ([play](https://andyshearsphd.github.io/Muncie-Kombat/)) | 1.32.0 |
| POTUS Kombat | [andyshearsphd/POTUS-Kombat](https://github.com/andyshearsphd/POTUS-Kombat) | 1.32.0 |
| Legendary Kombat | [andyshearsphd/Legendary-Kombat](https://github.com/andyshearsphd/Legendary-Kombat) | 1.33.0 |

## Controls

Every game on the engine plays the same way. On a phone: a joystick on the left, PUNCH, KICK and BLOCK buttons on the right. On a keyboard: arrows or WASD to move, J or Z to punch, K or X to kick, L, C or Shift to block, P or Escape to pause, Enter or Space on menus.

| Input | Move |
| --- | --- |
| PUNCH | Jab (tap again for a combo) |
| DOWN + PUNCH | Uppercut |
| TOWARD + PUNCH (close) | Throw (suplex, or the fighter's own throw) |
| BACK + PUNCH (close) | Wad toss across the arena |
| KICK | Kick |
| DOWN + KICK | Sweep |
| BACK + KICK | Spinning back kick |
| UP | Jump (punch or kick in the air) |
| BLOCK (hold) | Block (hold DOWN too to block low) |
| BLOCK + UP | Bullet dodge (counters if it dodges) |
| BACK, BACK + KICK | Wall run flying kick |
| In the air: DOWN + PUNCH | Hang time |
| FORWARD, FORWARD + PUNCH | Burly Brawl Flurry: rush in, a slow-motion blur of fists, then a palm strike across the arena |
| Hold BLOCK, then tap FORWARD | Phase Dash: blur through the opponent and come out behind them, untouchable while dashing |
| KICK while knocked down | Kip-Up Spin Kick: spin up off the floor with a leg sweep (seated fighters spin the chair) |
| BACK, FORWARD + PUNCH | Special 1 |
| DOWN, FORWARD + KICK | Special 2 |
| DOWN, BACK + PUNCH | Special 3 (fighters who have one) |
| At FINISH: DOWN, DOWN + PUNCH | Fatality 1 |
| At FINISH: FORWARD, FORWARD + KICK | Fatality 2 (fighters who have one) |
| At FINISH: BACK, BACK + PUNCH | Fatality 3 (fighters who have one) |
| At FINISH in an arena with a pit: DOWN + PUNCH | Stage fatality |

Jumping on a downed opponent stomps them. Matches are best of three rounds. The CPU always performs a fatality when it wins, picking among the fighter's fatalities.


## Versions

The current version is in `VERSION`, and `CHANGELOG.md` lists what changed in each release.

Each game keeps its own copy of the engine in an `engine/` folder, pinned to one release. A game only moves to a newer engine when someone copies that release in and tests it, so a change made for one game can never break another one by surprise.

To update a game to the engine in this checkout:

```
tools/sync.sh ../Muncie-Kombat
```

That copies `engine/` into the game's `engine/` folder and writes the version number there. Then test the game and commit it.

## Files

Everything in `engine/` is loaded by a game's `index.html` with plain script tags, in this order:

| Order | File | From | What it is |
| --- | --- | --- | --- |
| | `engine/kombat.css` | engine | Page, canvas, touch controls, rotate-your-phone card, fonts |
| 1 | `engine/text.js` | engine | Arcade lettering (`TXT`) |
| 2 | `engine/rig.js` | engine | Skeletal rig, shaded body drawing, skeletons and skulls (`RIG`) |
| 3 | `engine/fighterkit.js` | engine | Body proportions, head and face helpers, `KIT.roster()` (`KIT`) |
| 4 | `js/fighters.js` | game | The roster: defines `ROSTER` |
| 5 | `engine/fx.js` | engine | Blood, gore, gibs and screen effects (`FX`) |
| 6 | `engine/stagekit.js` | engine | Arena painting helpers and registry (`STAGES`) |
| 7 | `js/stages.js` | game | The arenas: calls `STAGES.define()` |
| 8 | `engine/audio.js` | engine | Synthesized sound, music and announcer (`SFX`) |
| 9 | `engine/fatal.js` | engine | The fatality player (`FATAL`) |
| 10 | `js/fatalities.js` | game | Fatalities and boss deaths: calls `FATAL.add()` |
| 11 | `js/config.js` | game | Titles and victory poses: sets `window.GAME` |
| 12 | `engine/game.js` | engine | The game itself |
| | `engine/lab.js` | engine | The Playtest Lab. No tag needed: `game.js` loads it on a `?lab=1` link |
| 13 | `engine/install.js` | engine | Add-to-home-screen card (`data-name`, `data-key`, `data-accent`, `data-icon`) |

The page also needs the elements `engine/game.js` drives: `#game` (canvas), `#controls` with `#stickBase`/`#stickKnob`, `#bBlock`, `#bKick`, `#bPunch`, plus `#pauseBtn` and `#rotate`. Copy them from Muncie Kombat's `index.html`.

## Starting a new game

```
python3 tools/new_game.py "Zoo Kombat" ../zoo-kombat --key zoo --accent "#3aa860"
```

That copies the starter kit (`starter/`: two fighters, one arena, two fatalities, two win poses, a README and a CLAUDE.md) under the new name, with this engine and its own announcer clips. It plays right away. Then:

1. Make it a git repo, push it to GitHub and turn on Pages.
2. Change the content files in `js/`, described below. The starter's are short and commented; Muncie Kombat's are the full examples.
3. Look at each move as you go with `?lab=1`, and run `python3 tools/check_game.py ../zoo-kombat` to see what is broken or still missing.
4. Ship each change with `python3 tools/release.py --game ../zoo-kombat "what changed"`. It raises the `?v=` stamp on every script and css tag, so phones fetch the new files and the title screen shows the new version number.

## What a game provides

### Fighters: `js/fighters.js`

```js
const ROSTER = (() => {
  const { R, PI, sh, dims, lit, fillLit, eye, brow, humanHead, humanFront, eyesF, vNeck, belt, bellyPatch, frontTail } = KIT;
  const lincoln = { id: 'lincoln', name: 'ABE LINCOLN', short: 'LINCOLN', k: 1.1, d: dims({ ... }), proj: { kind: 'card', name: '...' }, sp2: { kind: 'rush', name: '...' }, fatal: { id: 'lincoln', name: '...' }, ... };
  const FRONT = { lincoln: { detail(g, d, G) { ... }, head(g, st) { ... } } };   // front view for victory poses
  return KIT.roster([lincoln /* playable */], [/* bosses, last = final boss */], { front: FRONT, portrait: { lincoln: [0.4, 0.9, 1] } });
})();
```

Muncie Kombat's `js/fighters.js` is the full example of a fighter definition.

Optional fields the engine reads from a fighter:

| Field | Effect |
| --- | --- |
| `boss: true` | Shown with a BOSS tag; bosses come after the regular fighters on the ladder |
| `arena: 'id'` | The arena a boss is fought in on the ladder |
| `death: 'id'` | Boss death script (from `FATAL.add`) |
| `ladderOnly: true` | Left out of single match (the final boss) |
| `plainFinish: true` | A boss who gets a normal FINISH HIM instead of a death script |
| `cpuLvl: n` | Fixed CPU skill, 0 to 1 |
| `aiStyle: { noBlock, quips: [...], taunt: chance, dummy }` | CPU quirks; `dummy: true` (1.23) never moves, attacks or blocks |
| `sp2Mod: { ... }` | Extra fields merged into the second special (`dmg`, `quake`, `fire`) |
| `fireTrail: true` | Flames while leaping |
| `feathers: '#color'` | Feathers fly off when hit |
| `glass: true` | Bleeds glass and green brine instead of blood, no wounds |
| `vanish: true` | Disappears once a script marks it gone |
| `skull: 'type'`, `skullK` | Skull shape in skeleton fatalities: human (default), `devil`, `hippo`, `cat`, `raccoon`, `muskrat`, `goose`, `cardinal`, `turkey` |
| `portrait: [x, y, scale]` | Head placement in select-screen portraits |
| `stats: { speed, power, weight, armor, frail }` | Walk and jump speed, damage dealt, how far hits knock them, and damage taken (`armor` and `frail` multiply it). Any `armor` value also lets them shrug off stun hits without flinching |
| `tune: n` | With `GAME.tunes`, which tune plays when this fighter is the opponent (by index) |
| `deathBy: { id: 'script' }` | When the fighter with that id wins, this script plays automatically instead of FINISH HIM |
| `yieldTo: { id: 'script' }` | FINISH HIM as usual, but any fatality the fighter with that id lands plays this script instead (Lee surrendering to Grant) |

Opponents for single match only (a practice dummy) go in `KIT.roster(FIGHTERS, BOSSES, { extras: [...] })`; they are never playable or on the ladder.

Specials and fatalities:

| Field | Effect |
| --- | --- |
| `sp1`, `sp2`, `sp3` | Specials: `{ kind, name, mod }`. Slot 1 is BACK, FORWARD + PUNCH, slot 2 DOWN, FORWARD + KICK, slot 3 DOWN, BACK + PUNCH. `kind: 'proj'` throws `proj: { kind }`; any other kind is a move. `mod` overrides the move's numbers (`dmg`, `t`, `box`, `fx`, `vx`, `vy`, `range`, `hold`, `word`, `fire`, `sfx`). `ai: [min, max]` sets the distance the CPU uses it at |
| `proj`, `sp2Mod` | The 1.0 way to write slot 1 and slot 2 tuning; still works |
| `fatals: [{ id, name }]` | Up to three fatalities (slots DOWN, DOWN + PUNCH; FORWARD, FORWARD + KICK; BACK, BACK + PUNCH). The 1.0 fields `fatal` and `alt` still work |
| `throw` | `suplex` (default), `hip`, `shoulder` or `spin` |
| `chair: true` or `{ metal, tire, plate, spikes }` | Fights seated in an armored wheelchair: seated poses, chair ram for kicks, roll-over stomp, no wall run |
| `backWings(g, d, J, st)` | 1.22: wings drawn behind everything; `st.wingOpen` runs 0 (folded) to 1 (spread). `wingMoves: [kinds]` picks which moves open them |
| `weapon: { reach }` | 1.21: a weapon always in the front hand; every punch comes from that hand and reaches `reach` farther |
| `wingsBehind: true` | 1.19: with `wings`, both wings are drawn behind both fighters, so they never cover either body or the hits landing |
| `poseMod(pose, f, state)` | 1.17: rewrites any pose before it is used, for a body that moves differently (Legendary Kombat's four-legged fighters drop to all fours for idle, walk, crouch and block, and rear up for everything else) |
| `noLegs: true` | 1.17: both legs are left off (a body that floats under a skirt) |
| `hover: px` | 1.17: the drawn fighter floats this far above the floor (scaled by size) with a slow bob; the shadow stays on the floor |
| `noArms: true` | 1.17: both arms are left off (a legs-only body); hand hooks still run |
| `kickOnly: true` | 1.17: PUNCH kicks too (a roundhouse with a direction), and there is no punch throw |

Move kinds added in 1.1: `swing` (weapon strike; draw the weapon in `frontHand` when `st.move === 'swing'`), `rise` (rising uppercut, `mod.fire` for flames), `parry` (stops a hit or sends a projectile back; `mod.word` is the banner), `cgrab` (command grab; `mod.hold` is `drain`, `shake`, `stun` or `pull`, `mod.range` its reach). Hit effects: `stun`, `daze`, `blind`, `slow`, `knock`, `launch`, `trip`.

While a fighter is attacking, `st.move` is the move kind, `st.mname` its name and `st.mt` its time, so drawing hooks can show weapons and props. `st.wheel` is the chair wheel angle.

Projectile kinds (`proj.kind`): `poop`, `knife`, `hairball`, `card`, `bball`, `gust`, `can`, `wave`, `shards`, `feather`, `drumstick`, `spray`, `howl`, `book`, `notice`, `hellfire`, `oil`, `log`, `shimmer`, `teeth`.

Second special kinds (`sp2.kind`): `rush`, `roll`, `slide`, `leap`, `cloud`, `blow`, `flurry`, `sneak`, `burrow`, `playdead`, plus the 1.1 kinds above.

A game can define its own projectile kinds in `GAME.projectiles`:

```js
projectiles: {
  rail: { speed: 320, vy: -60, grav: 300, dmg: 10, fx: 'knock', launch: [220, -320], draw(g, p, s, t) { /* origin at the projectile, s = direction */ } },
  mortar: { sky: { count: 3, spread: 50, delay: 0.4, gap: 0.2, speed: 600 }, dmg: 8, fire: true, draw(g) { } },
  hat: { boomerang: true, turn: 0.45, dmg: 7, draw(g, p, s, t) { } },
}
```

Fields (1.10 adds `point`: thrown by pointing at the sky; `boom: n`: an explosion of size n where it lands or hits, with `boomSfx`; `linger: sec`: stays on screen that long after it hits or lands): `speed`, `vy`, `grav`, `bounce`, `dmg`, `w`, `h`, `y` (launch height), `low`, `trip`, `blind`, `slow`, `slowT`, `push`, `launch: [vx, vy]`, `fx`, `life`, `spread: [vy, ...]`, `burst: { n, gap, jitter }`, `sky: { count, spread, delay, gap, speed }`, `boomerang`, `turn`, `fire`, `ghost` (true or a color: a running double of the thrower), `cool`, `sfx`, `hitSfx`, `word`, `burstGibs`, `draw`.

### Arenas: `js/stages.js`

```js
(() => {
  const { R, PI, H, AWX, BW, CX, FY, rand, rr, shade, setSeed, vg, glow, bricks, pfloor, vignette /* ... */ } = STAGES.kit;
  function oval(B, F) { setSeed(5); /* paint the back layer B (BW wide) and the floor layer F (AWX wide) */ }
  STAGES.define({
    defs: { oval: { name: 'THE OVAL OFFICE', draw: oval }, /* pit: 'id' enables a stage fatality */ },
    fallback: 'oval',
    // an arena can have tune: n (its fight music) and pairs: [['a', 'b'], ...] (only for those matchups)
    rotation: ['oval'],          // arenas dealt to regular ladder opponents
    single: ['oval'],            // arenas offered in single match
    live(g, id, t, info) { },    // animated bits drawn every frame; info.hype is 0 to 1 (crowds)
    drawBelow(g, W, t, kind) { }, // view from below for stage fatalities
  });
})();
```

The engine builds arenas itself: `STAGES.get(id)` returns a built arena (building it at once if needed), and since 1.14 the ladder screen calls `STAGES.prepare(id)` so the next one is built a slice per frame before the fight. At most six built arenas are kept.

### Fatalities: `js/fatalities.js`

```js
FATAL.add(K => {
  const { R, P, PI, rnd, lerp, pick, ease, walkTo, J, prop, center, headGib, skullGib } = K;
  const S = {};
  S.lincoln = (s, A, V, api) => { s.at(1.0, () => { /* ... */ }); s.at(3.5, () => { s.done = true; }); };
  // 1.10: s.call = '"FATALITY"' changes the banner after this script; V.ro.noArmF = true draws the loser with the near arm torn off
  return S;
}, { noCenter: [/* scripts that should not recenter the fighters, like boss deaths and stage fatalities */] });
```

### Settings: `js/config.js`

Every setting is optional. The full list with defaults is at the top of `engine/game.js`.

Since 1.26 these are standard in every game and no longer settings (all three games had them on): the EASY / NORMAL / HARD button on the title screen, a computer-vs-computer demo fight after 20 seconds on the title screen, firm body spacing with point-blank hits, aimed strikes and shots at foes of other heights, ladder BACK keeping your step for a newly picked fighter, move words over the fighter's head, and full-health flawless wins. Old settings for them are ignored.

```js
window.GAME = {
  cloudScale: 1.7,                         // 1.24: mist and smoke specials reach this much farther
  projScale: 1.25,                         // 1.21: thrown things drawn (and hit) this much bigger
  // titles and screens
  title: 'MUNCIE KOMBAT',
  subtitle: 'A PURPLE HIPPO ARCADE GAME',  // line under the title
  version: '1.0',                          // 1.29: replaces the version number on the title; left out, it is the ?v= stamp on the script tags
  kicker: "PURPLE HIPPO ARCADE'S",         // small line stacked above the title
  titleScene(g, W, H, t) { },              // paints a picture behind the title; the title moves to the top and the emblem is skipped
  titleStack: true,                        // with titleScene: one title word per line
  titleSize: 60,                           // with titleScene: title type size (default 40)
  mascot: 'hippo',                         // fighter whose head is on the title emblem
  selectStart: 'hippo',                    // fighter the fighter screen highlights each time it opens from the title
  ladderGoal: 'CITY HALL',                 // "19 FIGHTS TO CITY HALL"
  endingLine: '...',                       // under the champion on the ending screen
  endingScene(g, W, H, t, def, kit) { },   // paints the whole ending screen; kit is { R, P, PS, TXT, FLOOR }
  toasty: { fighter: 'hippo', text: 'SQUARE SLICED!', chance: 0.14, combo: 0 },  // a head that pops in after some uppercuts (1.11: chance, combo)
  popins: { cpuFatality: { fighter, text }, closeCpuWin, missedFatality, cpuMissedFatality, comeback: { fighter, roll: true, text }, cpuNoFatality },  // 1.11
  winPoses(K) { return { hippo: { fp(t) { }, fx(f, t) { }, draw(g, f, t) { } } }; },

  // fighting
  projectiles: { },                        // game-defined projectile kinds, see Fighters
  ladder: { mirror: true, endurance: 2, opponents: 15 },  // a mirror match, two endurance rounds, 15 random opponents instead of the whole roster
  comboDamage: { from: 3, scale: 0.85, cap: 30, healCap: 6 },  // the default: hits after the 3rd shrink, one combo takes at most 30
  juggleCap: 3,                            // the default; 0 switches it off
  wallPush: true,                          // the default
  cpuWallEscape: true,                     // the default
  gongVol: 1,                              // 1.12.5: gong volume (fighter select, ladder, fight start)
  ladderScale: 1, ladderShift: 0, ladderTitle: '', // 1.12.3: ladder tower size, shift leftward, and the opening-scan title
  vsFatalChance: 0.8, closeWin: 15, cpuSkipFatal: 0, cpuFumble: 0,   // 1.11 defaults

  // sound
  calls: { fight: 'FIGHT!', round: 'ROUND', finish: 'FINISH %s!', fatality: 'FATALITY', flawless: 'FLAWLESS VICTORY', wins: 'WINS', next: 'NEXT FIGHTER', mirror: 'MIRROR MATCH', endurance: 'ENDURANCE' },
  voice: { pitch: 0.2, rate: 0.82, prefer: /Daniel|Fred/i, radio: false },  // radio adds old-broadcast crackle
  voiceClips: 'voice/',                    // recorded announcer clips: manifest.json plus one .mp3 per phrase
  muteKey: 'mk_muted',                     // where the mute setting is saved
  tunes: [{ name, bpm: 132, notes: 'C5/2 C5/2 D5/2 E5/2 ...', chords: 'C G C F', chordSteps: 16, follow: false }],  // fight music; an opponent's tune: n picks one, otherwise it rotates (1.11: follow)
  menuTune: { name, bpm: 92, notes, chords },
  endingTune: { name, bpm: 132, notes, chords },   // 1.10: played on the ending screen
};
```

Tune notes are note names with octave (`C5`, `F#4`, `Bb3`) or `r` for a rest, each with its length in sixteenth steps after a slash. Chords are one per `chordSteps` steps.

## Changing the engine

1. Make the change here in `engine/`. `tools/sync.sh ../Muncie-Kombat` copies it into a game to try it there (don't commit it there yet).
2. Bump `VERSION` (1.0.1 for a fix, 1.1.0 for something new, 2.0.0 if games must change their content files), add a `CHANGELOG.md` entry and update this README.
3. With every game checked out next to this repo, run `python3 tools/release.py "Kombat Engine 1.31.0: what changed"`. It copies the engine into each game, raises their version numbers, updates the table above, runs every test, and commits and pushes all of it. If a test fails nothing is committed. `--dry` stops before committing.

Game-specific content never goes in the engine. If a game needs new behavior, add it as a fighter field, a `GAME` setting or a registered script so other games can use it too.

Standing policy: when one game needs the engine to behave differently (a bigger select grid, softer combos), the change is a setting whose default keeps the old behavior. Every game keeps working as it did until it opts in. The exception is the fighter and opponent screens, which have one layout for every game by Andy's choice (1.8.0).

### Known items for the next release

None right now.

## Testing

```
python3 tests/run.py                               every game next to this repo, and a fresh starter game (about 25 minutes)
python3 tests/run.py ../POTUS-Kombat               one game (about 7 minutes)
python3 tests/run.py ../POTUS-Kombat --only moves  one kind of check: content, arenas, features, moves, fights, webkit
```

Needs Playwright with Chromium; the `webkit` check also needs WebKitGTK (`apt-get install gir1.2-webkit2-4.1 python3-gi xvfb`) and is skipped without it. Failures stop a release. Notes don't: they point out things like an arena that holds the screen while it is painted, a special that misses a foe who is standing still, or a sound that doesn't exist. How a game feels, sounds and performs on a real phone can't be tested this way.

By hand:

- `?lab=1` opens the Playtest Lab: any fighter, foe and arena, and a button for every special, finisher and win pose. Add `&p=<fighter id>&o=<foe id>&s=<arena id>` to open on a pick.
- `?auto&p=0&o=painter&s=bridge` jumps straight into a normal fight (fighter index, opponent id, arena id). `window.MK` exposes the game state for automated checks.
- `?perf=1` shows the speed meter under the round timer: frames per second, slowest frame, main-thread and digitizer time per frame, last arena build, announcer sound memory, and any errors the game has caught and played through (`MK.errors`). This is the way to measure on a real phone.

All three show only on their link and are never remembered.

## Credits

Fonts in `engine/fonts/`, all under the SIL Open Font License: Metal Mania by Open Window, Nosifer by Vernon Adams (Typomondo), Anton by The Anton Project Authors.

The games built on this engine are parodies and homages. They are not affiliated with or endorsed by the makers of Mortal Kombat.
