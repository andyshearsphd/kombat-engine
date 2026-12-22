// Kombat Engine: the Playtest Lab (1.31). Loaded only on a link ending in ?lab=1.
// Pick a fighter, a foe and an arena, then tap to play any special, finisher or win pose right away. The panel gets
// out of the way while something plays and comes back when it is over. A link can open on a pick:
//   ?lab=1&p=<fighter id>&o=<foe id>&s=<arena id>
'use strict';
window.LAB = (() => {
  const kit = MK.lab, ALL = ROSTER.ALL, extras = ROSTER.EXTRAS || [];
  // a game's roster can also hold cameo faces with no moves, for pop-ins; they aren't fighters. A practice dummy can only be the foe
  const FOE = Object.values(ALL).filter(f => f.specials.length || f.fatalList.length || extras.includes(f) || ROSTER.BOSSES.includes(f)), ME = FOE.filter(f => !extras.includes(f));
  const ARENAS = [...new Set(STAGES.SINGLE.concat(STAGES.ROTATION, ROSTER.BOSSES.map(b => b.arena).filter(Boolean)))];
  const PITS = STAGES.pits();
  const tag = f => f.name + (ROSTER.BOSSES.includes(f) ? ' (BOSS)' : extras.includes(f) ? ' (PRACTICE)' : ROSTER.FIGHTERS.includes(f) ? '' : ' (OTHER FORM)');
  const q = new URLSearchParams(location.search), kept = kit.store.get('lab', {}) || {};
  const first = (list, ...ids) => ids.find(id => list.includes(id)) || list[0];
  const meIds = ME.map(f => f.id), foeIds = FOE.map(f => f.id);
  const pick = { me: first(meIds, q.get('p'), kept.me) };
  pick.foe = first(foeIds, q.get('o'), kept.foe, meIds.find(id => id !== pick.me)); pick.arena = first(ARENAS, q.get('s'), kept.arena);
  let foeFights = false, speed = 1, last = null, queue = [], open = true;

  // ---------- what there is to play for this pick ----------
  // each item: { group, name, how (the input), play(), needs: a foe or arena it switches to first }
  function items() {
    const me = ALL[pick.me], foe = ALL[pick.foe], out = [], add = (group, name, how, play, o = {}) => out.push(Object.assign({ group, name, how, play }, o));
    const K = me.kickOnly;
    if (!K) { add('BASICS', 'PUNCH', 'PUNCH', () => kit.move('jab')); }
    add('BASICS', 'UPPERCUT', 'DOWN + PUNCH', () => kit.move('upper'));
    if (!K) { add('BASICS', 'THROW', 'TOWARD + PUNCH, close', () => kit.move('grab')); add('BASICS', 'WAD TOSS', 'BACK + PUNCH, close', () => kit.move('wad')); }
    add('BASICS', 'KICK', 'KICK', () => kit.move('kick')); add('BASICS', 'SWEEP', 'DOWN + KICK', () => kit.move('sweep')); add('BASICS', 'SPIN KICK', 'BACK + KICK', () => kit.move('round'));
    for (const sp of me.specials) add('SPECIALS', sp.name, sp.label, () => kit.special(sp));
    const scene = f => (f.deathBy && f.deathBy[me.id]) || (f.boss && !f.plainFinish);   // no FINISH HIM: this one has a scene of its own
    if (scene(foe)) add('FINISHERS', foe.short + ': DEATH SCENE', 'beat the boss', () => kit.finish());
    else {
      for (const fs of me.fatalList) add('FINISHERS', fs.name, fs.label, () => kit.fatality(fs.id));
      if (!me.fatalList.length) add('FINISHERS', 'GENERIC FINISH', '', () => kit.fatality('generic'));
    }
    for (const x of me.vsFatals || []) for (const id of [].concat(x.vs)) if (ALL[id]) add('MATCHUPS', x.name + ' vs ' + (ALL[id].short || ALL[id].name), x.label, () => kit.fatality(x.id), { needs: { foe: id } });
    for (const f of FOE) if (f.yieldTo && f.yieldTo[me.id]) add('MATCHUPS', 'YIELD: ' + (f.short || f.name), 'any fatality', () => kit.fatality(f.yieldTo[me.id]), { needs: { foe: f.id } });
    if (!scene(foe)) for (const id of PITS) { const pit = STAGES.pit(id); add('STAGE FINISHERS', STAGES.name(id), 'uppercut at FINISH', () => kit.fatality(pit === true ? id : pit), { needs: { arena: id } }); }
    add('WIN', 'WIN POSE', '', () => kit.win());
    if (!scene(foe)) add('WIN', 'TRY A FINISHER YOURSELF', 'starts at FINISH ' + (foe.him || 'HIM'), () => kit.finish(), { you: true });
    return out;
  }

  // ---------- playing ----------
  function match() { kit.match(pick.me, pick.foe, pick.arena); kit.store.set('lab', { me: pick.me, foe: pick.foe, arena: pick.arena }); }
  function play(it) {
    last = it; const n = it.needs || {}, was = pick.me + pick.foe + pick.arena;
    Object.assign(pick, n); if (was !== pick.me + pick.foe + pick.arena) match();
    window.MK_NOAI = !foeFights || !it.you ? 1 : 0;
    it.play(); show(false);
  }
  // plays a list one after another
  function playAll(list) { queue = list.slice(); play(queue.shift()); }
  function stop() { queue = []; if (kit.busy) kit.reset(); else { match(); show(true); } }
  kit.onIdle = () => { window.MK_NOAI = foeFights ? 0 : 1; if (queue.length) { play(queue.shift()); return; } if (!last || !last.free) show(true); };

  // ---------- the panel ----------
  const css = document.createElement('style');
  css.textContent = `
    #lab { position: fixed; inset: 0; z-index: 8; pointer-events: none; font: 400 13px/1.15 Anton, Impact, sans-serif; letter-spacing: 0.4px; color: #fff;
      padding: 0 max(8px, env(safe-area-inset-right)) max(4px, env(safe-area-inset-bottom)) max(8px, env(safe-area-inset-left)); box-sizing: border-box; }
    #lab button, #lab select { pointer-events: auto; font: inherit; letter-spacing: inherit; color: #ffe0a0; background: linear-gradient(#2a2020, #0c0808); border: 1.5px solid #8a6420; border-radius: 6px; margin: 0; padding: 0 9px; min-height: 32px; touch-action: manipulation; -webkit-appearance: none; appearance: none; }
    #lab button:active { background: #7a1210; } #lab button.on { background: linear-gradient(#a02018, #4a0806); color: #fff; }
    #lab-bar { position: absolute; top: 38px; left: max(8px, env(safe-area-inset-left)); display: flex; gap: 5px; opacity: 0.85; }
    #lab-panel { position: absolute; top: 74px; bottom: max(4px, env(safe-area-inset-bottom)); left: max(8px, env(safe-area-inset-left)); right: max(8px, env(safe-area-inset-right)); pointer-events: auto; overflow-y: auto; -webkit-overflow-scrolling: touch; touch-action: pan-y; overscroll-behavior: contain;
      background: rgba(8,3,4,0.86); border: 1.5px solid #8a6420; border-radius: 9px; padding: 8px; box-sizing: border-box; }
    #lab-panel[hidden] { display: none; }
    #lab .picks { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; margin-bottom: 6px; }
    #lab .picks > div { display: flex; gap: 3px; } #lab .picks select { flex: 1; min-width: 0; font-size: 16px; text-align: center; text-align-last: center; padding: 0 4px; color: #fff; } #lab .picks button { padding: 0; width: 32px; font-size: 16px; }
    #lab .picks small { display: block; } #lab h4 { font: inherit; font-size: 11px; color: #ff9a2a; margin: 7px 0 3px; letter-spacing: 1px; }
    #lab .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 5px; }
    #lab .grid button { min-height: 38px; padding: 3px 6px; color: #fff; } #lab .grid small { display: block; font: 10px/1.2 -apple-system, system-ui, sans-serif; letter-spacing: 0; color: #c8b48a; }
    body.labplay #controls, body.labplay #pauseBtn { display: none !important; }`;
  document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 'lab';
  el.innerHTML = '<div id="lab-bar"></div><div id="lab-panel"></div>';
  document.body.appendChild(el);
  const bar = el.querySelector('#lab-bar'), panel = el.querySelector('#lab-panel');
  // taps here belong to the lab, not to the fight underneath
  for (const ev of ['touchstart', 'touchmove', 'touchend', 'touchcancel', 'pointerdown', 'pointermove', 'pointerup', 'mousedown', 'click', 'keydown', 'wheel']) for (const b of [bar, panel]) b.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  const btn = (label, fn, on, how) => { const b = document.createElement('button'); b.textContent = label; if (how) { const s = document.createElement('small'); s.textContent = how; b.appendChild(s); } if (on) b.className = 'on'; b.addEventListener('click', () => { SFX.unlock(); fn(); }); return b; };
  function picker(list, key, label) {
    const box = document.createElement('div'), sel = document.createElement('select'), ids = list.map(x => x.id);
    sel.setAttribute('aria-label', label);
    for (const x of list) { const o = document.createElement('option'); o.value = x.id; o.textContent = x.name; sel.appendChild(o); }
    sel.value = pick[key];
    const set = id => { pick[key] = id; match(); draw(); };
    sel.addEventListener('change', () => set(sel.value));
    const nav = d => () => set(ids[(ids.indexOf(pick[key]) + d + ids.length) % ids.length]);
    box.append(btn('<', nav(-1)), sel, btn('>', nav(1))); return box;
  }
  function show(v) { open = v; draw(); }
  function draw() {
    const busy = !open && (kit.busy || queue.length);
    document.body.classList.toggle('labplay', open || (busy && !(last && last.you)));
    bar.replaceChildren(...[
      open ? btn('CLOSE', () => { last = { free: true }; show(false); }) : busy ? btn('STOP', stop) : btn('LAB', () => { last = null; stop(); show(true); }),
      !open && last && last.play ? btn('AGAIN', () => { queue = []; play(last); }) : null,
      btn(speed === 1 ? 'FULL SPEED' : speed === 0.5 ? 'HALF SPEED' : 'SLOWEST', () => { speed = speed === 1 ? 0.5 : speed === 0.5 ? 0.2 : 1; window.MK_SPEED = speed; draw(); }, speed !== 1),
      busy ? null : btn(foeFights ? 'FOE FIGHTS BACK' : 'FOE STANDS STILL', () => { foeFights = !foeFights; window.MK_NOAI = foeFights ? 0 : 1; draw(); }, foeFights),
    ].filter(Boolean));
    panel.hidden = !open; if (!open) return;
    const list = items(), picks = document.createElement('div'), top = panel.scrollTop; picks.className = 'picks';
    picks.append(picker(ME.map(f => ({ id: f.id, name: tag(f) })), 'me', 'Fighter'), picker(FOE.map(f => ({ id: f.id, name: 'vs ' + tag(f) })), 'foe', 'Foe'), picker(ARENAS.map(id => ({ id, name: STAGES.name(id) })), 'arena', 'Arena'));
    panel.replaceChildren(picks);
    const every = list.filter(i => !i.you && i.group !== 'BASICS' && !(i.needs && i.needs.arena)), runs = document.createElement('div'); runs.className = 'grid';
    runs.append(btn('PLAY EVERYTHING', () => playAll(every), true, 'specials, finishers and win pose in a row'), btn('FIGHT IT YOURSELF', () => { last = { free: true }; show(false); }, false, 'health fills back up, no clock')); panel.append(runs);
    for (const g of ['SPECIALS', 'FINISHERS', 'MATCHUPS', 'WIN', 'STAGE FINISHERS', 'BASICS']) {
      const L = list.filter(i => i.group === g); if (!L.length) continue;
      const h = document.createElement('h4'), d = document.createElement('div'); h.textContent = g; d.className = 'grid';
      for (const it of L) d.append(btn(it.name, () => { queue = []; play(it); }, false, it.how)); panel.append(h, d);
    }
    panel.scrollTop = top;
  }
  window.MK_NOAI = 1;
  const go = () => { match(); draw(); };
  TXT.ready.then(go);
  return { items, play, playAll, stop, pick, match, get open() { return open; }, get busy() { return kit.busy || queue.length > 0; }, ME, FOE, ARENAS };
})();
