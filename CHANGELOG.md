# Changelog

## 1.33.0 (2026-12-30)

- **Grab pulls with a rope or tongue no longer punch over the foe.** While reeling a foe in on a tether (`mod.tether`), the fighter now hauls hand over hand, hands low and leaning back (a new `haul` pose). It used to throw both arms up over the foe's head. Only grabs that use `mod.tether` change: of the games here, Legendary Kombat's Lizard Man, Frogman and Pecos Bill.
- **New projectile option `ahead`:** `ahead: <px at the fighter's scale>` starts the projectile that far in front of the fighter, such as a boulder bursting out where a hammer lands, or a flame jet anchored at a mouth. Nothing changes unless a projectile sets it.
- **Animal and tool sounds rebuilt on a new voice helper** (a pitch curve through throat filters, with a pulsing rattle, a vibrato and breath): `croak` is a deeper, throatier groan with no chirp; `bleat` is a nasal goat voice around 400 Hz instead of a low buzz; `coyote` is sharp yips into a wavering howl. New `bear` (a rasping growl) and `tinpot` (a dull hollow tonk). These sounds were added in 1.28.0 for Legendary Kombat, so no other game changes.
- Tests: the new animal calls all play.

## 1.32.0 (2026-12-22)

- **The computer uses a special only from where it can land.** It used to try rushes and leaps from up to 320 away, dives and burrows from anywhere, and boomerangs from beyond where they turn back; most of those carry 110 to 250. Each special's reach is now worked out from its own speed, time and size, so new ones are covered too. In test fights the computer's charges connected 78% of the time, up from 72%, and its win rate stayed where it was (30%, was 31%, over about 720 matches). Applies to all games.
- **Fix: shots fired in a burst are aimed.** They skipped the standard aiming, so a burst from a tall fighter could pass over a short one (the Van Meter Visitor's Five Shots Back never touched Annie Oakley, the Jackalope or the Loveland Frogman). The whole burst now moves to the foe's height and keeps its scatter. Also helps Appleseed's Apple Barrage and Wilson's Fourteen Points.
- Tests: every special with a limited reach is tried from the farthest the computer would use it, and every thrown one against the shortest fighter.

## 1.31.0 (2026-12-22)

Tools for building and testing. Nothing changes on a normal visit.

- **The Playtest Lab:** a link ending in `?lab=1` opens a panel over the game. Pick any fighter, foe and arena, then tap to play any special, basic move, fatality, matchup or stage finisher, boss death scene or win pose right away. PLAY EVERYTHING runs a fighter's whole list. There is slow motion, a foe that stands still or fights back, TRY A FINISHER YOURSELF, and free practice with health that fills back up and no clock. `?lab=1&p=<fighter id>&o=<foe id>&s=<arena id>` opens on a pick. It saves no climb and unlocks no secrets. It is `engine/lab.js`, loaded only on that link.
- **Tests** (`tests/run.py`): every fighter, boss, arena, special, finisher and win pose in every game next to this repo, plus the engine's own features, in Chromium and (if installed) WebKit.
- **Content checker** (`tools/check_game.py`): lists what is broken in a game and what a finished one would still need.
- **Starter kit** (`starter/`, `tools/new_game.py`): a small complete game, two fighters and one arena, copied under a new name with one command.
- **One-command release** (`tools/release.py`): version numbers, engine copies, the README table, tests, commits and pushes.
- For tools: `MK.lab` (play one thing at a time), `STAGES.pit(id)` and `STAGES.ids()`.

## 1.30.0 (2026-12-22)

Speed, applied to all games. Everything looks the same at rest. Times are from test browsers, not a phone; "4x" means the processor was slowed four times.

- **Banners** are lettered once at full size (and once at their docked size) and that picture is stretched while they slam in and slide, instead of being lettered again at a new size every frame. The headlines every match uses (rounds, FIGHT!, FINISH, FATALITY, flawless and both fighters' win lines) are made ahead of time, one every few frames, from the title screen on. Lettering at a round end: 578 to 39 ms (POTUS Kombat, 4x) and, in WebKit, about 200 to 40 ms with no frame over 8 ms (was 8 to 10). New: `TXT.warm(list)`, `TXT.work()` and the `fixed` option of `TXT.draw`.
- **Small banners** (under size 13, like FLAWLESS VICTORY) keep one typeface while they slam in. They used to start in the headline font and switch.
- **Blood on the floor** is painted once into a picture as wide as the arena when it lands or spreads, and that picture is stamped, instead of up to 400 stains being redrawn every frame (about 5 ms down to 1 in both test browsers). Stains past the 400th now stay until the round ends instead of the oldest ones vanishing.
- **Fighter and opponent select:** the heads that aren't highlighted are repainted every eighth frame instead of every third.
- Games: give a title-screen fighter's `RIG.digi` call a `cache` (and `key: 'title'`) so it is redrawn every other frame, as in a fight. All three games now do.

## 1.29.0 (2026-12-22)

Fixes and safety, applied to all games. Nothing about how a fight looks or plays changes.

- **One bad frame no longer freezes the game.** The next frame is asked for before anything else runs, and an error in the game's logic, drawing or arena building costs that frame only. Half-finished drawing surfaces are put back to fresh. If the same trouble lasts six seconds straight, a match that was already decided is finished and counted, and anything else goes back to the title. An arena that can't be painted is replaced by the fallback arena, and a title picture that can't be painted by the plain title. Each different error is reported once to the console (tests still see it as a page error), `MK.errors` counts them, and the speed meter (`?perf=1`) shows the count and the latest one in red.
- **A version number on the title screen**, over ABOUT in the bottom left corner. It is the `?v=` stamp the page really loaded the engine with, so it can't be forgotten or go out of step. `GAME.version` replaces it (`''` hides it).
- **The ladder climb is saved** after every win, and when a new fighter takes over partway. The title screen shows RESUME 13 OF 24 over ARCADE LADDER while there is one. It keeps the fighter, step, opponents, order and arenas. Winning the ladder or letting the CONTINUE countdown run out ends it; a new ladder replaces it at its first win. If an update removed one of the saved opponents, RESUME deals a fresh ladder at the same step.
- **120 Hz screens** no longer draw every picture twice (about half the work a second). The CONTINUE countdown and the 20-second title demo now run on game time; on a 120 Hz screen both ran twice as fast. The speed meter's FPS counts pictures actually drawn.
- **Steadier steps.** Safari rounds its frame clock to whole milliseconds, which could settle into a rhythm of no step and then two. A refresh within 1.2 ms of a 60 or 120 Hz beat now counts as exactly on it.
- **Sound sleeps with the page.** Music and effects stop when the page is hidden (another app or tab, the lock screen) and start again when it comes back. Any tap wakes the sound whatever stopped it, including the 'interrupted' state iPhones use for a phone call.
- **`?txt=0` works on its link only** and is no longer remembered. Before, opening it once left every Kombat game on the site drawing its lettering the slow way. The old saved setting is cleared on load.

## 1.28.1 (2026-12-17)

- The speed meter shows only on a link that asks for it (`?perf=1` in the address) and is no longer remembered. Before, opening any game once with `?perf=1` saved it for the whole site, so it showed in every Kombat game on andyshearsphd.github.io and on every later visit. The old saved setting is cleared on load. Applies to all games.

## 1.28.0 (2026-12-16)

- Grab specials: `mod.tether: { from: 'head' | 'handF', style: 'tongue' | 'rope', color, width, reach }` draws what reaches the foe, a tongue or a rope with a loop, shooting out and hauling them in. `mod.pullDaze: <seconds>` makes a pull grab leave the foe on their feet right in front, dazed, instead of flinging them. Both off unless a fighter uses them.
- New sounds: `croak` (a deep bullfrog croak), `bleat` (a deep, ragged goat bleat), `coyote` (yips into a ragged howl), `flame` (a roaring jet of fire) and `sizzle`.

## 1.27.0 (2026-12-16)

- Leap specials: `mod.home: true` makes the leap come down right on the foe from any distance, steering in the air, with a guaranteed check for the hit when it lands; `mod.vy` sets the launch speed for a homing leap (a big one like -1300 goes off the top of the screen). Off unless a fighter uses it, so other leaps play as before. Used by Legendary Kombat's Frog Leap, Graveyard Perch and Rooftop Dive.

## 1.26.0 (2026-12-14)

- Seven options are now standard behavior with no setting, because Muncie Kombat, POTUS Kombat and Legendary Kombat all had them on with the same values (Andy's call): `difficulty` (the EASY / NORMAL / HARD button), `demo` (a computer-vs-computer demo fight after 20 seconds on the title screen), `spacing` 1.0 (firm spacing with point-blank hits; the old 0.78 spacing is gone), `autoAim`, `ladderKeep`, `wordsAtFighter` and `flawlessFull`. Old settings for them are ignored, so no game has to change. No change in play for the three games.
- `projScale` and `cloudScale` stay settings: they are sizes, and the games use different values.

## 1.25.0 (2026-12-13)

- Special move field `mod.onHit(f, o, x, y, blocked)`: runs when that special's hit lands, for things like a chair shattering on the foe. Off unless a fighter uses it.
- `st.hitDone` for hand and body hooks: true once the current move's hit has landed, so a hook can stop drawing a prop that broke. Used by Legendary Kombat's Calamity Jane.

## 1.24.0 (2026-12-13)

- Fix (all games): a held DOWN now counts until it is let go, so crouching for a while before rolling to forward or back still reads as DOWN, FORWARD or DOWN, BACK. Other directions keep their timing, so a long walk forward never becomes a double tap. Changes Muncie Kombat (when synced), POTUS Kombat and Legendary Kombat.
- Fix (games with `autoAim`): an aimed punch or kick also lands wherever the plain one would have, so aiming never costs reach (Bigfoot's uppercut on the Jackalope).
- Projectile options: `wave: true` (or `'r,g,b'`) draws the shared sound-wave look for shouts, howls and whistles; `hitscan: true` is a sure shot that jumping or ducking can't escape (blocking still works); `track: true` makes a falling sky shot follow the foe; `preDraw(g, p, u)` draws a sky shot on its way up before it falls.
- `GAME.cloudScale` (default 1): mist and smoke specials spread farther and reach farther.
- New sounds: `howlShort` (a shorter wolf howl), `steamWhistle`, `whippoorwill`, `whistleToots` (a three-chime steam whistle), `railRoll` (cars rolling over rail joints), `coupler` (knuckle couplers locking) and `diesel` (an old diesel engine).

## 1.23.0 (2026-12-12)

- `aiStyle: { dummy: true }` (fighter field): the computer never moves, attacks or blocks with that fighter; it just stands there and takes it. For practice opponents. Used by Legendary Kombat's practice opponent.

## 1.22.0 (2026-12-11)

- Fighter field `backWings(g, d, J, st)`: wings that grow from the back, drawn behind everything else, for a fighter that also has arms. `st.wingOpen` eases from 0 (folded) to 1 (spread) in the air, in the win pose and in flying moves (`leap`, `rise`, `wallrun`, `fly`, `hover`, `dive`, `burrow`, or the fighter's own `wingMoves` list); a fatality script can set `st2.wingOpen` itself. Off unless a fighter uses it. Used by Legendary Kombat's Jersey Devil.

## 1.21.0 (2026-12-11)

- `GAME.autoAim` (default false): fighters of different heights can hit each other. A punch or kick that would pass over or under the foe's standing body turns at the shoulder or hip toward the nearest part of it, both on screen and in the hit check. Strikes that already land somewhere on the body are left as they were, so a small fighter keeps full reach against a big one. Straight shots settle at the foe's body height, scaled from the thrower's own height and always high enough that ducking clears them. Lobs pick the throw that comes down through the foe's chest. Aim uses the foe's standing height, so ducking still slips high strikes.
- `GAME.projScale` (default 1): draws thrown things bigger and makes their hit size match.
- Projectile option `from: '<joint>'` ('head', 'handF' and so on): the shot leaves from that joint, such as glowing eyes.
- Fighter field `weapon: { reach }`: a weapon always in the front hand. Every punch comes from that hand, and the strike reaches `reach` farther.
- Hand hooks get `st.limb` (the striking limb of the move) and `st.mts` (its startup, active and recovery times) alongside `st.mt`, so a weapon can swing in time with a punch.
- Test hook: `MK.startMove`.
- Turned on in Legendary Kombat only. Legendary no longer uses `wingsBehind`; the option stays for any game that wants it.

## 1.20.0 (2026-12-11)

- Character guide (`GAME.bios`): the page title is gone (the `{ title }` option no longer does anything) and the list starts at the top. The picked character's name is shown in the big headline type. Under the two sentences, a playable fighter gets SINGLE MATCH and ARCADE LADDER buttons: each picks that fighter and starts that path, the same as picking them on the fighter screen (single match goes to the opponent screen, the ladder to the ladder). Bosses and extras get no buttons. Changes POTUS Kombat and Legendary Kombat.

## 1.19.0 (2026-12-11)

- Character guide (`GAME.bios`): the list and BACK button keep clear of a phone notch or camera cutout. The engine reads the safe-area insets and leaves the larger of the two (at least 22 canvas pixels) on both sides, since a phone can be turned either way. The small portrait is gone; the full body now stands much bigger on the right, every fighter shown at about the same height, with the two sentences between the list and the body. Changes POTUS Kombat and Legendary Kombat.
- `wingsBehind: true` (fighter field, off by default): with `wings`, both wings are drawn in their own pass behind both fighters, so a wing never covers its own body, the opponent, or a punch landing. Menus and portraits draw them as before. Rig options `wingsOnly` and `noWings` do the two passes.
- Fix: during a projectile special, the state passed to `frontHand` and `backHand` now has `move: 'proj'` and `mname` set to the special's name (before, both were null), so a hand hook can draw the gun that fires it. Changes POTUS Kombat: Booth's derringer now shows while he fires. Muncie Kombat has no hook that reads it.

## 1.18.0 (2026-12-10)

- `GAME.bios` (default false): a CHARACTERS button on the ABOUT page opens a character guide. Down the left, a scrolling list of every fighter and boss, alphabetical (drag to scroll, tap to pick; arrow keys and the mouse wheel work on desktop). On the right, the pick's name, portrait, full body, its `term` or BOSS label, and two sentences from `def.lore` or `GAME.lore[id]`: the real-world story in white, the fighter in the game in gold. The type shrinks to fit. Options: `{ sort: 'last' }` sorts people by last name (skipping III, JR. and the like), `def.sortName` overrides any one entry, `{ extras: true }` lists single-match extras, `{ title }` renames the page. Turned on in POTUS Kombat and Legendary Kombat; Muncie Kombat unchanged.

## 1.17.0 (2026-12-10)

New body types for Legendary Kombat, each a fighter field that is off by default. Muncie Kombat and POTUS Kombat are unchanged (both tested with CPU fights on this build, no errors).

- `poseMod(pose, f, state)`: called on every target pose (after the seated-fighter pose for chair fighters) and on the menu and portrait stances, so a game can reshape how a body moves. Legendary Kombat uses it to put four-legged fighters on all fours for idle, walk, crouch and block while every attack, hit and fatality pose rears up.
- `noLegs: true`: the rig and the front view leave both legs off.
- `hover: px`: the fighter is drawn floating that far above the floor (times its size), bobbing slowly; hitboxes and the shadow stay where they were.
- `noArms: true`: the rig and the front view leave both arms off; `frontHand` and `backHand` still run.
- `kickOnly: true`: the punch button kicks (a roundhouse with a direction), and the punch throw is skipped. Down plus punch is still the uppercut, so stage fatalities work.

## 1.16.0 (2026-12-10)

- `GAME.oneEye` (default false): every side-profile head drawn with `KIT.humanHead` leaves off the far eye and far brow, a true profile instead of the 3/4 view. A head can pass `oneEye: true` or `false` to `humanHead` to override the game setting. Asked for by Legendary Kombat; Muncie Kombat and POTUS Kombat are unchanged.

## 1.15.0 (2026-12-08)

- Lettering is drawn once and reused: each finished piece of text (string, size, font, fill, outline, slant, shadow, drawing scale) is painted into a small picture the first time and stamped after that, instead of being outlined and filled again every frame. The 300 most recently used are kept. It looks the same (unscaled text differs by at most 3 of 255 in one color channel; scaled text by slight edge resampling). Added because a real phone (Safari) dropped to 11 to 25 fps on the arena picker and under round-end banners while the game's own work stayed under 5 ms a frame, which points at drawing the browser does after the game's code, and headline lettering is the common factor there. Not yet confirmed on the phone.
- `?txt=0` turns the reuse off and `?txt=1` back on, remembered on that device, so the speed meter can compare both ways. The meter line ends with `TXT ON` or `TXT OFF`.

## 1.14.0 (2026-12-08)

Speed and memory, from the 2026-12-08 performance audit. Nothing changes how a game looks or plays.

- Speed meter: open a game once with `?perf=1` and a small line under the round timer shows frames per second, the slowest frame, main-thread time per frame, the digitizer's share of it, the last arena build and the announcer's sound memory, refreshed each second. It stays on for that phone (saved as `kombat_perf`); `?perf=0` turns it off.
- Arenas are built ahead: the ladder screen starts building the next arena a slice per frame (`STAGES.prepare(id)`, with `STAGES.work(ms)` run on menu frames), so fights no longer start with a freeze. The result is pixel for pixel the same as before. `STAGES.get(id)` still builds at once when it has to.
- At most six built arenas are kept (about 2.3 MB each); the least recently used is dropped and rebuilt if it comes back.
- Announcer clips are still downloaded at the start, but only the common calls are decoded then; a fighter's name and win call are decoded at the start of their match or the first time they're said, and at most 16 fighter clips stay decoded. The silence at the end of each clip is trimmed in memory; the pauses between lines still count the full clip, so the timing is unchanged. Sound memory went from about 21.5 MB to 4.4 MB (Muncie Kombat) and 25.1 MB to 3.7 MB (POTUS Kombat) after a full match.
- `SFX.setClips(base, { names })` (the engine passes the roster's spoken names), `SFX.warm(lines)` and `SFX.voiceMB()`.

## 1.13.0 (2026-12-04)

- Swing styles: a `swing` special's `mod.style` can be `'chop'` (raised high over the shoulder, brought down in a diagonal stroke) or `'whip'` (cocked back low, lashed out straight). The strike pose holds a beat past the hit so the contact reads. Poses `chop0`, `chop1`, `whip0`, `whip1`. Without a style the swing is unchanged.

## 1.12.6 (2026-12-03)

- `about.link = { label, url }`: an optional button at the bottom of the ABOUT page that opens a link.

## 1.12.5 (2026-12-03)

- `gongVol` (default 1): scales the gong heard on fighter select, the ladder and fight starts.

## 1.12.4 (2026-12-03)

- `ladderKeep` (default false): BACK on the ladder screen goes to fighter select without losing the climb. Pick a fighter and the ladder is rebuilt for them, picked up at the same step; BACK from select returns to the ladder as it was.

## 1.12.3 (2026-12-03)

- Ladder screen options: `ladderScale` (tower size), `ladderShift` (pixels leftward) and `ladderTitle` (the opening-scan title in place of YOUR DESTINY; `\n` breaks lines). Defaults keep the old layout.
- The DIFFICULTY label sits clear above its button.

## 1.12.2 (2026-12-03)

- `wordsAtFighter` (default false): move words (projectile words, stuns, drains, counters) show over the fighter's head instead of on their half of the screen; a projectile's word goes over the thrower.
- `flawlessFull` (default false): a win at full health counts as flawless even if health was lost and won back.
- The difficulty button keeps its spot and size in the bottom right, with a small DIFFICULTY label over it.

## 1.12.1 (2026-12-03)

- Fix: a leap special (Taft's slam) relaunched after landing, so the quake fired and then the fighter hopped again. One leap per move now; the same fix covers 'rise'.
- Quake landings hit harder and wider: bigger shake, dust either side, 10 damage and a trip to anyone on the ground within 140.
- Fix: a fighter stunned in midair (blinded by a raccoon) stayed hanging in the air until hit. Hit stun now falls to the floor.
- Overhand throws: a projectile with `overhand: true` is thrown cocked back and over the top (`MV.overhand`, poses `over0`, `over1`).
- `STAGES.fore(g, id, t, info)`: an optional stage layer drawn in screen space over the fighters (a crowd in the foreground). `info` has `cam`, `W`, `H`, `hype`, `phase`.

## 1.12.0 (2026-12-02)

- `yieldTo: { winnerId: 'script' }` on a fighter: any fatality that winner lands on them plays that script instead. FINISH HIM still waits for an input; only the result changes. Off unless a fighter uses it.

## 1.11.0 (2026-12-02)

Options for POTUS Kombat. Every one is off unless a game uses it, so other games play exactly as before.

- Body spacing: `GAME.spacing` (default 0.78, the old rule) is how close two standing fighters can get, as a share of their body widths. At 1.0 they keep a firm distance at all times, someone in the air only passes over if they're really above the other's head, a push against the edge of the screen goes to the other fighter, and when two fighters are jammed together a short strike connects whichever side they're on.
- Matchup fatalities: `vsFatals: [{ vs: id or [ids], id, name }]` on a fighter, all on DOWN, UP + PUNCH and only against that opponent. The CPU uses one when it has one (`GAME.vsFatalChance`, default 0.8). The move list shows them as SECRET FATALITY until the player has done one; found secrets are saved.
- Pop-ins: `GAME.popins = { event: { fighter, text, fill, size, roll, head, sfx, life } }` for six events: `cpuFatality`, `closeCpuWin` (the CPU wins the match with less than `GAME.closeWin` health, default 15), `missedFatality` (the player hits the loser or lets the FINISH moment pass), `cpuMissedFatality` (the CPU lets the moment pass), `comeback` (the player wins after losing round one) and `cpuNoFatality` (the CPU knocks the loser out with a normal hit). A head slides in like the toasty; `roll: true` rolls the whole fighter in along the bottom; with no fighter or head, the word alone slams across the screen. `GAME.toasty` takes `chance` (default 0.14) and `combo: n` (also after an n-hit combo). `GAME.cpuSkipFatal` (default 0): how often a CPU winner just knocks the loser down instead; `GAME.cpuFumble` (default 0): how often it dithers until the moment passes.
- Turncoats: `turn: { hp, into, word }` on a fighter changes them into another fighter mid-fight once their health drops to `hp`, and they stay changed. `KIT.roster(..., { hidden: [...] })` holds fighters that are never listed (the other side of a turncoat, cameo people).
- `GAME.difficulty: true` puts EASY / NORMAL / HARD on the title screen, saved between visits: the CPU's level and the damage the player takes scale with it.
- `GAME.demo: seconds`: left that long on the title screen, two random fighters fight CPU vs CPU in a random arena; any tap or key goes back.
- Fatalities: `api.zoom(z, x, y)` zooms the camera in during a fatality (`api.zoom(1)` goes back); `api.stage` is the arena's id; `api.popin(name)`; `FATAL.get(id)` returns a registered script so a game can wrap one. A boss death script's `s.call` now shows its banner, and the announcer says a script's call in place of FATALITY.
- Music: a tune's `follow: true` keeps its chords in step with the melody instead of the drum bars, so the harmony stays right after the drum-only sections. Write such a tune in whole bars starting on a downbeat, with any pickup at the end of the last bar.

## 1.10.0 (2026-11-30)

Options for POTUS Kombat. Every one is off unless a game uses it, so other games play exactly as before.

- Arenas: `tune: n` gives an arena its own fight music (an opponent's own `tune` still wins, for bosses). `pairs: [['a', 'b'], ...]` makes an arena only for those matchups: the ladder uses it whenever the player meets one of them, and single match only offers it for them.
- `KIT.roster(..., { extras: [...] })`: opponents for single match only (a practice dummy), never playable or on the ladder.
- A fighter's `deathBy: { winnerId: 'script' }` plays that script instead of FINISH HIM when that fighter wins.
- Projectiles: `point: true` is thrown by pointing at the sky (a new pose); `boom: n` is an explosion of size n where it lands or hits (fire, smoke, dirt, a deep blast, with `boomSfx`); `linger: sec` keeps it on screen after it hits or lands.
- Fatalities: a script can set `s.call` to show its own wording in place of FATALITY; `ro.noArmF` draws a fighter with the near arm torn off.
- `GAME.endingTune`: music for the ending screen, played with the fight-music drums.
- Sounds: `boom` (a deep explosion with a rumble) and `pew` (a laser zap).

## 1.9.5 (2026-11-27)

- ABOUT page: the block of text is centred on the page, across and up and down; its lines stay flush left inside the block.

## 1.9.4 (2026-11-27)

- ABOUT page: a line starting with `  • ` (two spaces first) is a sub-bullet, indented one step under the bullet before it.

## 1.9.3 (2026-11-27)

- `GAME.about = { title, lines }`, optional: an ABOUT button in the title screen's bottom-left corner opens a page of the game maker's own words. A line starting with `• ` is a bullet, `''` is a gap, and `*words in asterisks*` are set in gold; the type shrinks until the page fits. Without it the title screen is unchanged.

## 1.9.2 (2026-11-27)

Speed. Measured with the processor slowed to a quarter speed (a stand-in for a mid-range phone), frames that ran late dropped from about 37% to 10% in normal fights, 80% to 46% in Matrix moves, 99% to 75% on the fighter select screen and 52% to 36% on the ladder.

- Matrix afterimages are painted once, when each one first shows, and reused (they used to repaint the whole fighter for every ghost, every frame). They look the same.
- The digitizer's pixel pass is faster (integer rounding, see-through pixels skipped) with identical output.
- In a fatality only the fighter performing it is digitized every frame; the victim, like everyone in a normal fight, every other frame. Scripted moves in a fight still are every frame.
- Portraits on the select and ladder screens are kept as small pictures: the highlighted one repaints every frame, the rest every third frame, staggered, so the heads still blink and move.
- Fighters on menu screens (select spotlight, ladder VS, moves and ending screens) are digitized every other frame, like in a fight.
- The pause button hides while paused, so the pause menu has one RESUME instead of two.

## 1.9.1 (2026-11-27)

A clean-up. Nothing changes in a game's content files, and nothing plays differently except the first item.

- The win, fatality and flawless banners and calls run on the game clock instead of the real clock, so they wait while the game is paused and stretch with slow motion. They are cleared when a new match starts.
- Every `GAME` setting is listed with its default and a one-line note at the top of `engine/game.js`.
- An arena with `pit: true` uses its own id as the stage fatality (it used to fall back to Muncie Kombat's `'bridge'`).
- Removed dead code: an unused special-slot helper, an unused pause-menu variable, and the `gobble` sound no game used.
- Shared helpers in place of repeated code: `RIG.M` holds `clamp`, `rnd`, `pick`, `lerp` and `ease` (they were copied into three files), plus small helpers in game.js for the announced name, facing the opponent, cooldown timing and the CPU's double tap.
- Version stamps are gone from code comments (the history lives here), and the longest lines are wrapped. The README's settings section matches the code.

## 1.9.0 (2026-11-27)

Corner traps are gone. These are on by default for every game; a game can tune them or switch any one off.

- `GAME.comboDamage` now has a default, `{ from: 3, scale: 0.85, cap: 30, healCap: 6 }`: from the fourth hit of a combo each hit does less, and one combo takes at most 30 health. A game's own setting still wins (POTUS Kombat keeps its 25).
- `GAME.juggleCap` (default 3): after three launches in one trip through the air, the opponent can't be hit again until they land. The Matrix moves keep their full air chains. `0` switches it off.
- `GAME.wallPush` (default true): hitting an opponent pinned at the edge of the screen pushes the attacker back instead, so a string of uppercuts walks you out of range.
- `GAME.cpuWallEscape` (default true): a CPU fighter cornered just after getting up jumps out or blocks far more often, and tries a bit harder to get out of corners in general.

## 1.8.8 (2026-11-27)

- `GAME.selectStart`, optional: a fighter id; the fighter screen highlights that fighter every time it opens from the title. The opponent screen is not affected. Without it the cursor stays where it was left.

## 1.8.7 (2026-11-27)

- `GAME.endingScene(g, W, H, t, def, kit)`, optional: the game paints the whole ending screen (after the final boss) itself. `def` is the player's fighter; `kit` is `{ R, P, PS, TXT, FLOOR }`. Tapping returns to the title after 2.5 seconds as before. Without it the ending screen is unchanged.

## 1.8.6 (2026-11-27)

- `GAME.titleSize`, optional: the title's type size on a title screen with `GAME.titleScene` (default 40; stacked lines are spaced to match).

## 1.8.5 (2026-11-27)

- `GAME.titleStack`, optional: on a title screen with `GAME.titleScene`, the title's words are stacked one per line ("MUNCIE" over "KOMBAT"). Without it the title screen is unchanged.

## 1.8.4 (2026-11-27)

- `GAME.kicker`, optional: a small line stacked above the title on the title screen (Muncie Kombat: "PURPLE HIPPO ARCADE'S"). Without it the title screen is unchanged.

## 1.8.3 (2026-11-27)

- Fighter and opponent screens: FIGHT and NEXT are bigger (96 by 33), and MOVES and RANDOM sit further left, clear of them. The bio's width keeps clear of both.

## 1.8.2 (2026-11-27)

- The fighter and opponent screens always show the whole bio. It gets the full width between BACK and the action buttons and as many lines as fit; the type steps down from 8 to as small as 5.5 only when a bio needs it.
- `SFX.howl` is a real wolf howl now: it scoops up, holds with a wobble and sags away, about 2.3 seconds.

## 1.8.1 (2026-11-27)

- The announcer no longer cuts itself off. A line asked for while another is still playing waits for it to finish; one that has waited more than 2.5 seconds is dropped as stale. Lines from `SFX.sayAll` and lines with a callback are never dropped.
- In single match the announcer says the opponent's name when you confirm them, the same as your own pick.

## 1.8.0 (2026-11-27)

- The fighter screen and the opponent screen share one layout, and it is the only one. The portrait grid fills the left side: as many rows as needed at up to six portraits each, the counts as even as possible (16 fighters: 6, 5, 5; 24: four rows of 6), each row centered. The spotlight on the right shows the fighter facing left. BACK is bottom left; bottom right is MOVES plus FIGHT on the fighter screen (NEXT in single match, since choosing the opponent comes next) and RANDOM plus NEXT on the opponent screen. Bosses keep their BOSS tag.
- Removed `GAME.selectCols` and `GAME.selectLayout` (the classic screen). Games that set them can leave them in; they are ignored.
- `GAME.titleScene(g, W, H, t)`, optional: paints a scene behind the title screen. The title moves to the top and the mascot emblem is skipped. Without it the title screen is unchanged.

## 1.7.0 (2026-11-26)

- New select screen, now the default for every game: a big portrait grid fills the left of the screen, the spotlight with the chosen fighter (facing left) is on the right, BACK is bottom left and MOVES and FIGHT are bottom right. Portraits are capped at 84 pixels wide. `GAME.selectLayout = 'classic'` brings back the old screen. This replaces 1.6.0's `selectLayout: 'wide'`, which is no longer needed.

## 1.6.0 (2026-11-26)

- `GAME.selectLayout = 'wide'`: the select grid fills the whole right side of the screen with bigger portraits (about 48 pixels wide instead of 35 for 24 fighters on a phone), the name and bio sit under the grid, and BACK, MOVES and FIGHT move into a row under the fighter preview. Without the setting the select screen is unchanged.

## 1.5.0 (2026-11-26)

- Silence: a command grab (`cgrab`, `hold: 'stun'`) with `silence: n` in its mod leaves the opponent unable to use specials for n seconds, with a strip of tape over the mouth. The CPU respects it too. Nothing changes unless a fighter's move sets it.
- Testing: `window.MK.startSpecial(fighter, special)` starts a special directly.

## 1.4.0 (2026-11-26)

Three optional settings. A game that doesn't set them plays exactly as before.

- `GAME.comboDamage = { from, scale, cap, healCap }`: in a combo (hits landing while the opponent is still reeling, airborne or held), each hit after the `from`th does `scale` times the one before, the whole combo takes at most `cap` health, and the health a combo gives back is at most `healCap`. Without it, the Matrix moves' long chains (hang time punches, the Burly Brawl Flurry) skip the usual limiter and a combo heals 2 per hit, so one chain could swing about half a health bar.
- `GAME.selectCols`: the number of columns on the select screen (POTUS Kombat: 6, for four rows of six).
- `GAME.ladder.opponents`: the ladder draws this many regular opponents at random from the roster instead of every fighter, so a long roster keeps the same ladder length. Endurance pairs still come from the whole roster.

## 1.3.2 (2026-11-26)

- After a fatality the announcer calls the winner (`<name> wins`), then FATALITY, then FLAWLESS VICTORY (or the game's `GAME.calls.flawless`) if the winner took no damage that round. Each line waits for the one before it to finish, with recorded clips or text-to-speech. The banners appear in the same order, and the fatality screen holds a little longer so the last line isn't cut off.
- `SFX.sayAll([lines])` plays announcer lines one after another; `SFX.say` takes an optional callback for when a line finishes.

## 1.3.1 (2026-11-26)

- The CPU kips up at most twice per match, instead of on roughly half its knockdowns.

## 1.3.0 (2026-11-26)

Three new Matrix moves for every fighter (except those with `noMatrix`). The CPU uses them too. Nothing changes in a game's content files.

- Burly Brawl Flurry (FORWARD, FORWARD + PUNCH): rush in, a slow-motion blur of fists, then a palm strike that sends the opponent across the arena.
- Phase Dash (hold BLOCK, then tap FORWARD): blur straight through the opponent and come out behind them, untouchable while dashing. Holding forward and then blocking still just blocks. Once every 0.7 seconds.
- Kip-Up Spin Kick (KICK while knocked down): spin up off the floor with a leg sweep that knocks the opponent down. Seated fighters spin the chair (KIP-UP CHAIR SPIN).
- The moves screen lists all three.

## 1.2.1 (2026-11-25)

- Command grabs (`cgrab`) catch only once per use. A `stun` or `drain` hold left the foe stunned and rewound the move into its grab window, so it grabbed again and again until the foe ran out of health (LBJ's Johnson Treatment, Jackson's Spoils System).

## 1.2.0 (2026-11-25)

- Recorded announcer clips (`GAME.voiceClips`, a folder path such as `'voice/'`). The folder holds `manifest.json`, a list of phrase slugs, and one `.mp3` per slug. A slug is the spoken line in lowercase with every run of other characters turned into `-` (`'franklin d. roosevelt wins'` becomes `franklin-d-roosevelt-wins`). Clips play through the game's own audio, so the announcer is heard wherever the music is; phones that block the browser's text-to-speech (iPhone Safari in particular) now hear the announcer too. Lines without a clip still use text-to-speech. Clips load on the first tap. The radio crackle (`GAME.voice.radio`) plays under clips as well.

## 1.1.2 (2026-11-25)

Fixes for POTUS Kombat. Nothing changes for a game that doesn't use these features.

- Throws: a slow throw (the `spin` style) no longer gets cut off by the throw move's timer, and a fighter left held by someone who has stopped holding them drops to the floor instead of hanging in mid-air.
- Seated fighters lean at most part way forward, so standing throw poses no longer fold them over to the floor.
- Seated fighters (`chair`) can now do the BACK, BACK + KICK wall move: the chair rides up the wall on its wheels, throwing sparks, and launches into a flying chair ram. The moves screen lists it as WALL RIDE FLYING CHAIR RAM.
- Game tunes: the melody keeps its own place in the tune, so it starts from the first note after the drum intro instead of partway into the song, and comes back in where it left off after each drum break.

## 1.1.1 (2026-11-25)

Faster on phones (about 75% more frames per second with the CPU slowed 5x in testing). Looks and plays the same.

- The film grain is two pre-made noise layers drawn over the frame instead of reading back and rewriting every pixel, so the game canvas stays on the GPU.
- Each fighter's digitized sprite is cached and redrawn every other frame, the two fighters on alternating frames (every frame during fatalities). `RIG.digi` takes `cache`, `every` and `phase`.

## 1.1.0 (2026-11-25)

New features for POTUS Kombat. Everything is optional: a game written for 1.0.0 keeps working unchanged.

- Up to three specials per fighter (`sp1`, `sp2`, `sp3`). Slot 3 is DOWN, BACK + PUNCH. The 1.0 fields `proj` and `sp2` still work.
- New special kinds: `swing` (weapon strike), `rise` (rising uppercut), `parry` (blocks a hit or knocks a projectile back), `cgrab` (command grab that drains, shakes, stuns or pulls from range). Any kind can be tuned with `mod`.
- Game-defined projectiles (`GAME.projectiles`): speed, arc, bounce, spreads, bursts, strikes from the sky, boomerangs, fire trails, ghost doubles, and the game's own drawing.
- New hit effect `slow`: the victim moves at half speed for a few seconds.
- Up to three fatalities per fighter (`fatals`). Slot 3 is BACK, BACK + PUNCH. The CPU picks among them.
- Throw styles per fighter (`throw`): `suplex` (default), `hip`, `shoulder`, `spin`.
- Seated fighters (`chair`): an armored wheelchair, seated poses for every move, a chair ram for kicks, and a roll-over stomp.
- Arcade ladder options (`GAME.ladder`): a mirror match and endurance rounds (two opponents back to back, the second runs in when the first goes down).
- Announcer calls (`GAME.calls`), announcer voice (`GAME.voice`, with an optional radio crackle), and game tunes played over the industrial kit (`GAME.tunes`, `GAME.menuTune`).
- Each game can keep its own mute setting (`GAME.muteKey`).
- Arenas get crowd hype: `live(g, id, t, info)` receives `info.hype` (0 to 1, rises on big hits and fatalities).
- The moves screen lists the fighter's own specials, fatalities and throw, and the current game's pit arenas.
- The select screen grows past 16 fighters.

## 1.0.0 (2026-11-25)

First release, extracted from Muncie Kombat with no change to how it plays.

- Engine files: `text.js`, `rig.js`, `fighterkit.js`, `fx.js`, `stagekit.js`, `audio.js`, `fatal.js`, `game.js`, `install.js`, `kombat.css`, fonts.
- Games provide `ROSTER` (via `KIT.roster()`), arenas (via `STAGES.define()`), fatalities (via `FATAL.add()`) and `window.GAME` (titles, mascot, victory poses).
- Behavior that used to be tied to specific Muncie Kombat fighters is now driven by fighter fields: `arena`, `death`, `ladderOnly`, `cpuLvl`, `aiStyle`, `sp2Mod`, `fireTrail`, `feathers`, `glass`, `vanish`, `portrait`.
