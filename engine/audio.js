// Kombat Engine: synthesized sound effects and a deep announcer voice (no audio files)
'use strict';
const SFX = (() => {
  let ac = null, master = null, muted = false, voice = null, KEY = 'mk_muted';
  try { muted = localStorage.getItem(KEY) === '1'; } catch (e) {}
  // each game can keep its own mute setting (GAME.muteKey)
  function setKey(k) { KEY = k; try { muted = localStorage.getItem(KEY) === '1'; } catch (e) {} if (master) master.gain.value = muted ? 0 : 0.55; }
  function unlock() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { ac = new AC(); master = ac.createGain(); master.gain.value = muted ? 0 : 0.55; master.connect(ac.destination); }
      try { if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) {}
    }
    wake();
    if (CLIPS && !CLIPS.loading) loadClips();
  }
  // 1.29: the sound sleeps while the page is out of sight (another app, another tab, the lock screen) and wakes when
  // it comes back. Any tap also wakes it, whatever stopped it: iPhones report a phone call as 'interrupted'.
  const quiet = p => { if (p && p.catch) p.catch(() => {}); };   // a browser may refuse until the next tap; that's fine
  function wake() { if (ac && !document.hidden && ac.state !== 'running' && ac.state !== 'closed') quiet(ac.resume()); }
  function sleep() {
    if (ac && ac.state === 'running') quiet(ac.suspend());
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) sleep(); else wake(); });
  window.addEventListener('pageshow', wake);
  function setMuted(m) { muted = m; try { localStorage.setItem(KEY, m ? '1' : '0'); } catch (e) {} if (master) master.gain.value = m ? 0 : 0.55; if (m && window.speechSynthesis) speechSynthesis.cancel(); }
  const now = () => ac.currentTime;
  function tone(freq, dur, type = 'square', vol = 0.3, slide = 0, delay = 0) {
    if (!ac || muted) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = now() + delay;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  // 1.33.0: a voice for animal calls. Each note is one breath: an oscillator following a pitch curve (pts: [fraction of the note, Hz]),
  // shaped by parallel formant filters (the throat and nose), a pulsing amplitude (am: [rate, depth], the rattle of a croak or the
  // stutter of a bleat), a vibrato (vib: [rate, Hz]) and a little breath noise.
  function critter(delay, notes) {
    if (!ac || muted) return;
    const t0 = now() + delay;
    for (const n of notes) {
      const t = t0 + n.at, D = n.dur, o = ac.createOscillator(), env = ac.createGain(), am = ac.createGain(), pts = n.pts;
      o.type = n.type || 'sawtooth'; o.frequency.setValueAtTime(pts[0][1], t + pts[0][0] * D);
      for (let i = 1; i < pts.length; i++) o.frequency.linearRampToValueAtTime(pts[i][1], t + pts[i][0] * D);
      if (n.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = n.vib[0]; lg.gain.value = n.vib[1]; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + D + 0.05); }
      am.gain.value = 1 - (n.am ? n.am[1] / 2 : 0);
      if (n.am) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = n.am[0]; lg.gain.value = n.am[1] / 2; l.connect(lg); lg.connect(am.gain); l.start(t); l.stop(t + D + 0.05); }
      if (n.formants) for (const [f, q, gn] of n.formants) { const bp = ac.createBiquadFilter(), gg = ac.createGain(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; gg.gain.value = gn; o.connect(bp); bp.connect(gg); gg.connect(am); }
      else o.connect(am);
      env.gain.setValueAtTime(0.0001, t); env.gain.exponentialRampToValueAtTime(n.vol, t + (n.atk || 0.04)); env.gain.setValueAtTime(n.vol, t + D * (n.hold || 0.6)); env.gain.exponentialRampToValueAtTime(0.0008, t + D);
      am.connect(env); env.connect(master); o.start(t); o.stop(t + D + 0.05);
      if (n.breath) noise(D, n.breath, n.breathF || 1500, 1.5, 'bandpass', delay + n.at, 0.05);
    }
  }
  // a real wolf howl. A breathy voice scoops up an octave, holds with a slow wobble, then sags away;
  // a quieter upper voice and a little breath noise ride along.
  function wolfHowl(delay = 0, len = 2.3) {
    if (!ac || muted) return;
    // 1.24: len shortens the howl (every step of the curve scales with it); 2.3 s is the full howl
    const t0 = now() + delay, D = len, q = len / 2.3, t = t0;
    const voice = (base, type, vol, det) => {
      const o = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter(), lfo = ac.createOscillator(), lg = ac.createGain();
      o.type = type; o.detune.value = det; lp.type = 'lowpass'; lp.frequency.value = 1800; lp.Q.value = 0.7;
      const fq = o.frequency;
      fq.setValueAtTime(base * 0.62, t); fq.exponentialRampToValueAtTime(base * 1.18, t + 0.45 * q);
      fq.linearRampToValueAtTime(base * 1.22, t + 1.3 * q); fq.exponentialRampToValueAtTime(base * 0.86, t + 2.0 * q); fq.exponentialRampToValueAtTime(base * 0.62, t + D);
      lfo.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(base * 0.025, t + 0.7 * q); lfo.connect(lg); lg.connect(fq);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.25 * q); g.gain.setValueAtTime(vol, t + 1.5 * q); g.gain.exponentialRampToValueAtTime(0.001, t + D);
      o.connect(lp); lp.connect(g); g.connect(master); o.start(t); lfo.start(t); o.stop(t + D + 0.05); lfo.stop(t + D + 0.05);
    };
    voice(420, 'triangle', 0.32, 0); voice(420, 'sawtooth', 0.05, 7); voice(840, 'sine', 0.07, -5);
    noise(D, 0.05, 1200, 2, 'bandpass', delay, 0.2, 700);
  }
  // 1.24: a steam locomotive whistle. Three chime pipes sounding a chord through breathy, band-limited reeds, with a burst of
  // steam noise; the pitch scoops up as the valve opens and sags as it closes. notes: [[start, length, pitch], ...] lets one
  // call play a pattern (Casey Jones's whippoorwill call), each note a valve pull.
  function steamWhistle(notes = [[0, 1.2, 1]], delay = 0) {
    if (!ac || muted) return;
    const chord = [277, 330, 415], t0 = now() + delay;
    for (const [st, len, pm] of notes) {
      const t = t0 + st;
      for (let i = 0; i < chord.length; i++) {
        const f0 = chord[i] * pm, o = ac.createOscillator(), bp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
        o.type = 'sawtooth'; o.detune.value = (i - 1) * 6;
        o.frequency.setValueAtTime(f0 * 0.9, t); o.frequency.exponentialRampToValueAtTime(f0, t + 0.12); o.frequency.setValueAtTime(f0, t + len - 0.15); o.frequency.exponentialRampToValueAtTime(f0 * 0.93, t + len);
        bp.type = 'bandpass'; bp.frequency.value = f0 * 2; bp.Q.value = 1.4; lp.type = 'lowpass'; lp.frequency.value = 2600;
        lfo.frequency.value = 6 + i; lg.gain.value = f0 * 0.006; lfo.connect(lg); lg.connect(o.frequency);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.11, t + 0.08); g.gain.setValueAtTime(0.1, t + len - 0.12); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
        o.connect(bp); bp.connect(lp); lp.connect(g); g.connect(master); o.start(t); lfo.start(t); o.stop(t + len + 0.05); lfo.stop(t + len + 0.05);
      }
      noise(len, 0.09, 1900, 1.2, 'bandpass', st + delay, 0.05); noise(0.25, 0.12, 900, 0.8, 'bandpass', st + delay, 0.01);
    }
  }
  // 1.24: rail cars rolling together: a low iron rumble with the clack-clack of wheels over rail joints, closing faster
  function railRoll(dur = 1.6, delay = 0) {
    if (!ac || muted) return;
    noise(dur, 0.22, 140, 0.8, 'lowpass', delay, 0.3); noise(dur, 0.06, 2400, 6, 'bandpass', delay, 0.4, 3200);
    let tt = 0, gap = 0.34; while (tt < dur - 0.05) { for (const d of [0, 0.07]) { noise(0.05, 0.28, 700, 2, 'bandpass', delay + tt + d); tone(110, 0.06, 'triangle', 0.12, -30, delay + tt + d); } tt += gap; gap = Math.max(0.16, gap * 0.88); }
  }
  // 1.24: two knuckle couplers locking: one deep, heavy iron clank with a ringing metal tail
  function coupler(delay = 0) {
    if (!ac || muted) return;
    tone(72, 0.5, 'triangle', 0.4, -20, delay); tone(144, 0.3, 'square', 0.08, -40, delay);
    for (const [f, v, d] of [[311, 0.12, 0.6], [467, 0.09, 0.5], [823, 0.06, 0.4], [1190, 0.04, 0.3]]) tone(f, d, 'triangle', v, -f * 0.04, delay);
    noise(0.12, 0.45, 600, 0.9, 'lowpass', delay); noise(0.05, 0.3, 3000, 1, 'bandpass', delay);
  }
  let noiseBuf = null;
  function noise(dur, vol = 0.3, f0 = 1000, q = 1, type = 'bandpass', delay = 0, attack = 0.004, f1 = 0) {
    if (!ac || muted) return;
    if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = now() + delay;
    s.buffer = noiseBuf; f.type = type; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur); f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  // the announcer: GAME.voice = { pitch, rate, prefer: /voice name regex/, radio: true } (radio adds old-broadcast crackle and hum)
  const VO = { pitch: 0.2, rate: 0.82, prefer: /Daniel|Fred|Alex|Male|Google UK English Male/i, radio: false };
  function voiceCfg(o) { Object.assign(VO, o); voice = null; }
  function crackle(dur) {
    if (!ac || muted) return;
    noise(dur, 0.035, 2600, 0.6, 'bandpass', 0, 0.05);
    tone(60, dur, 'sine', 0.025); tone(120, dur, 'sine', 0.012);
    for (let i = 0; i < dur * 16; i++) noise(0.012, 0.18 + Math.random() * 0.2, 3000 + Math.random() * 3000, 1, 'highpass', Math.random() * dur);
  }
  // ---------- recorded announcer clips ----------
  // GAME.voiceClips = 'voice/' : a folder holding manifest.json (a list of phrase slugs) and one .mp3 per slug.
  // Clips play through the game's own audio, so the announcer is heard wherever the music is.
  // Lines without a clip still go to the browser's text-to-speech.
  // 1.14: every clip is downloaded at the start (about a megabyte), but only turned into playable sound when it is
  // needed: the common calls right away, a fighter's lines at the start of their match or the first time they are said.
  // The silence at the end of each clip is trimmed off (the announcer's timing still counts the full clip), and at
  // most CLIP_KEEP of the fighter clips stay decoded, so the sound memory stays small however long the session runs.
  let CLIPS = null, curClip = null, vgain = null;
  const CB = {}, RAW = {}, DUR = {}, WAIT = {}, LRU = [], CLIP_KEEP = 16;
  const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  // opt.names: the slugs of the fighters' spoken names; clips that start with one are fighter clips, the rest are common
  function setClips(base, opt = {}) { CLIPS = { base, list: null, loading: false, names: opt.names || [] }; if (ac) loadClips(); }
  const isName = k => CLIPS.names.some(n => k === n || k.startsWith(n + '-'));
  function loadClips() {
    if (!ac || !CLIPS || CLIPS.loading) return;
    CLIPS.loading = true;
    fetch(CLIPS.base + 'manifest.json').then(r => r.json()).then(list => {
      CLIPS.list = new Set(list);
      for (const k of list) fetch(CLIPS.base + k + '.mp3').then(r => r.arrayBuffer()).then(b => { RAW[k] = b; if (!isName(k) || WAIT[k]) decode(k); }).catch(() => {});
    }).catch(() => { CLIPS.list = new Set(); });
  }
  function trim(b) {
    let end = 0;
    for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = d.length - 1; i > end; i--) if (Math.abs(d[i]) > 0.004) { end = i; break; } }
    const n = Math.min(b.length, end + Math.round(b.sampleRate * 0.12));
    if (n > b.length - b.sampleRate * 0.05) return b;
    const t = ac.createBuffer(b.numberOfChannels, n, b.sampleRate);
    for (let c = 0; c < b.numberOfChannels; c++) t.copyToChannel(b.getChannelData(c).subarray(0, n), c);
    return t;
  }
  function useClip(k) {
    if (!isName(k)) return;
    const i = LRU.indexOf(k); if (i >= 0) LRU.splice(i, 1); LRU.push(k);
    while (LRU.length > CLIP_KEEP) delete CB[LRU.shift()];
  }
  // turns a downloaded clip into sound; then() runs once it is ready (or straight away if it can't be)
  function decode(k, then) {
    if (CB[k]) { useClip(k); if (then) then(); return; }
    if (!RAW[k] || !ac) { if (then) (WAIT[k] = WAIT[k] || []).push(then); else WAIT[k] = WAIT[k] || []; return; }
    if (WAIT[k] && WAIT[k].busy) { if (then) WAIT[k].push(then); return; }
    const w = WAIT[k] = (WAIT[k] || []); w.busy = true; if (then) w.push(then);
    const done = () => { delete WAIT[k]; for (const f of w) f(); };
    try { ac.decodeAudioData(RAW[k].slice(0), buf => { DUR[k] = buf.duration; CB[k] = trim(buf); useClip(k); done(); }, done); } catch (e) { done(); }
  }
  // gets the clips for these lines ready ahead of time (a fighter's name and win call at the start of a match)
  function warm(lines) { if (CLIPS) for (const t of lines) { const k = slug(t); if (CLIPS.list ? CLIPS.list.has(k) : true) decode(k); } }
  function voiceMB() { let n = 0; for (const k in CB) n += CB[k].length * CB[k].numberOfChannels * 4; return n / 1e6; }
  function playClip(key) {
    const b = CB[key]; if (!b || muted || !ac) return;
    if (!vgain) { vgain = ac.createGain(); vgain.gain.value = 1.5; vgain.connect(master); }
    try { if (curClip) curClip.stop(); } catch (e) {}
    const src = ac.createBufferSource(); src.buffer = b; src.connect(vgain); src.start(); curClip = src;
    if (VO.radio) crackle(DUR[key] || b.duration);
  }
  // done: called once the line has finished, so lines can be chained with sayAll
  // lines wait their turn. A line asked for while another is still playing is queued instead of cutting it off;
  // a queued line that has waited more than 2.5 seconds is dropped as stale (unless something is waiting on it).
  const VQ = []; let vbusy = false;
  function vfree() {
    vbusy = false;
    while (VQ.length) {
      const it = VQ.shift();
      if (it.done || performance.now() - it.t < 2500) { say(it.text, it.pitch, it.rate, it.done); return; }
    }
  }
  function say(text, pitch = VO.pitch, rate = VO.rate, done) {
    if (vbusy) { VQ.push({ text, pitch, rate, done, t: performance.now() }); return; }
    vbusy = true;
    let freed = false;
    const free = () => { if (freed) return; freed = true; clearTimeout(guard); vfree(); if (done) done(); };
    const guard = setTimeout(free, 5000);
    sayNow(text, pitch, rate, free);
  }
  function sayNow(text, pitch, rate, done) {
    let called = false;
    const fin = ms => { if (done) setTimeout(() => { if (!called) { called = true; done(); } }, ms); };
    if (CLIPS) {
      const key = slug(text), go = () => { if (CB[key]) { useClip(key); playClip(key); fin((DUR[key] || CB[key].duration) * 1000 + 80); } else fin(0); };
      if (CB[key]) { go(); return; }
      if (RAW[key]) { decode(key, go); return; }
      if (!CLIPS.list || CLIPS.list.has(key)) { fin(0); return; }
    }
    if (muted || !window.speechSynthesis) { fin(0); return; }
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      // move on when the voice finishes, or after a generous estimate if the browser never says it finished
      if (done) { u.onend = () => fin(60); fin((0.6 + text.length * 0.09 / rate) * 1000 + 700); }
      if (!voice) { const vs = speechSynthesis.getVoices(); voice = vs.find(v => /en-(US|GB)/.test(v.lang) && VO.prefer.test(v.name)) || vs.find(v => /^en/.test(v.lang)) || null; }
      if (voice) u.voice = voice;
      u.pitch = pitch; u.rate = rate; u.volume = 1;
      speechSynthesis.speak(u);
      if (VO.radio) crackle(0.35 + text.length * 0.07 / rate);
    } catch (e) { fin(0); }
  }
  // several announcer lines in a row, each one waiting for the last to finish
  function sayAll(lines, gap = 150) {
    const next = i => { if (i < lines.length) say(lines[i], VO.pitch, VO.rate, () => setTimeout(() => next(i + 1), gap)); };
    next(0);
  }

  // ---------- music: early-90s industrial fight loop, synthesized live ----------
  const MU = { track: null, step: 0, next: 0, timer: null, tr: 0, g: null, dl: null };
  function mOut() {
    if (!MU.g) {
      MU.g = ac.createGain(); MU.g.gain.value = 0.5; MU.g.connect(master);
      MU.dl = ac.createDelay(1); MU.dl.delayTime.value = 0.34; const fb = ac.createGain(); fb.gain.value = 0.3; const wet = ac.createGain(); wet.gain.value = 0.35;
      MU.dl.connect(fb); fb.connect(MU.dl); MU.dl.connect(wet); wet.connect(MU.g);
    }
    return MU.g;
  }
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  function mt(t, freq, dur, type, vol, o = {}) {
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.slide), t + dur);
    if (o.det) osc.detune.value = o.det;
    let node = osc;
    if (o.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(o.lp, t); if (o.lp2) f.frequency.exponentialRampToValueAtTime(o.lp2, t + dur * 0.8); f.Q.value = o.q || 4; osc.connect(f); node = f; }
    node.connect(g);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + (o.att || 0.004)); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    g.connect(mOut()); if (o.echo) g.connect(MU.dl);
    osc.start(t); osc.stop(t + dur + 0.05);
  }
  function mn(t, dur, vol, f0, type = 'bandpass', q = 1) {
    if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.value = f0; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(f); f.connect(g); g.connect(mOut()); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  const DR = {
    kick: t => { mt(t, 150, 0.22, 'sine', 0.55, { slide: 42 }); mn(t, 0.02, 0.25, 3000, 'highpass'); },
    snare: t => { mn(t, 0.2, 0.32, 1700, 'bandpass', 0.7); mt(t, 200, 0.09, 'triangle', 0.18, { slide: 140 }); },
    hat: t => mn(t, 0.035, 0.07, 7500, 'highpass'),
    clank: t => { mt(t, 1240, 0.09, 'triangle', 0.07); mt(t, 1867, 0.07, 'square', 0.03); mn(t, 0.06, 0.1, 3800, 'bandpass', 6); },
    anvil: t => { mt(t, 620, 0.5, 'triangle', 0.08); mt(t, 931, 0.45, 'triangle', 0.05); mn(t, 0.1, 0.2, 2400, 'bandpass', 3); },
  };
  // progression in D minor: Dm, Bb, Gm, A
  const ROOT = [0, -4, -7, -5], CH = [[0, 3, 7], [0, 4, 7], [0, 3, 7], [0, 4, 7]];
  const BASS = [0, 0, 12, 0, 0, 0, 12, 0, 0, 12, 0, 0, 12, 0, 7, 0];
  const KICK = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0], SNARE = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1], CLANK = [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0];
  const LEAD = [[12, 4], null, null, null, [15, 2], null, [13, 2], null, [12, 2], null, [10, 4], null, null, null, [8, 2], null,
    [7, 4], null, null, null, [8, 2], null, [10, 2], null, [12, 6], null, null, null, null, null, [13, 2], null];
  const FORM = ['A', 'A', 'B', 'B', 'C', 'C', 'B', 'D', 'C', 'C'];
  function fightStep(i, t, sd) {
    const bar = (i >> 4), s = i & 15, sec = FORM[(bar >> 1) % FORM.length], ci = bar % 4, r = ROOT[ci] + MU.tr;
    if (sec !== 'D' && KICK[s]) DR.kick(t);
    if (sec !== 'A' && SNARE[s]) DR.snare(t);
    if (s % 2 === 1 || sec === 'C') DR.hat(t);
    if (sec !== 'A' && CLANK[s]) DR.clank(t);
    if (s === 0 && bar % 8 === 0) DR.anvil(t);
    const bn = 38 + r + BASS[s];
    mt(t, hz(bn), sd * 0.9, 'sawtooth', 0.16, { lp: 1400, lp2: 220, q: 6 }); mt(t, hz(bn - 12), sd * 0.9, 'square', 0.06, { lp: 500 });
    if ((sec === 'B' || sec === 'C') && (s === 0 || s === 6 || s === 10)) for (const n of CH[ci]) mt(t, hz(62 + r + n), sd * 2.4, 'sawtooth', 0.04, { lp: 2400, lp2: 700, det: (n % 2 ? 7 : -7) });
    if (sec === 'C' || sec === 'D') { const L = LEAD[i % 32]; if (L) { mt(t, hz(62 + MU.tr + L[0]), sd * L[1] * 0.95, 'square', 0.05, { lp: 3000, echo: 1, att: 0.01 }); mt(t, hz(62 + MU.tr + L[0]), sd * L[1] * 0.95, 'square', 0.03, { det: 12, lp: 2500, echo: 1, att: 0.01 }); } }
  }
  function menuStep(i, t, sd) {
    const s = i & 15, bar = i >> 4, r = ROOT[bar % 4];
    if (s === 0) { mt(t, hz(26 + r), sd * 16, 'sawtooth', 0.12, { lp: 300, q: 8, att: 0.3 }); mt(t, hz(38 + r), sd * 16, 'sawtooth', 0.05, { lp: 500, att: 0.3 }); }
    if (s === 0 || s === 10) DR.kick(t);
    if (s === 4 || s === 12) DR.clank(t);
    if (s === 8 && bar % 2) DR.anvil(t);
    if (s % 4 === 2) mt(t, hz(62 + r + CH[bar % 4][(s >> 2) % 3]), sd * 3, 'triangle', 0.04, { echo: 1 });
  }
  // ---------- game tunes played over the industrial kit ----------
  // tune: { name, bpm, notes: 'E4/2 D4/2 r/4 ...' (note or r, '/' length in 16th steps), chords: 'C G Am F' (one per chordSteps, default 16) }
  // 1.11: follow: true keeps the chords in step with the melody instead of the drum bars, so they still match
  // after the drum-only sections; write the melody in whole bars, starting on a downbeat (a pickup goes at the end)
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(n) { const m = /^([A-G])([#b]?)(-?\d)$/.exec(n); if (!m) return null; return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); }
  function compile(t) {
    if (t.steps) return t;
    const steps = [];
    for (const tok of t.notes.trim().split(/\s+/)) { const [n, l] = tok.split('/'), len = +(l || 2), m = n === 'r' ? null : midi(n); steps.push(m == null ? null : [m, len]); for (let i = 1; i < len; i++) steps.push(null); }
    const chords = t.chords.trim().split(/\s+/).map(c => { const m = /^([A-G])([#b]?)(m?)/.exec(c); return { pc: (NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12, min: !!m[3] }; });
    return Object.assign(t, { steps, ch: chords, cs: t.chordSteps || 16 });
  }
  let TUNES = null, MENU = null, ENDING = null;
  function setTunes(list, menu, ending) { TUNES = list ? list.map(compile) : null; MENU = menu ? compile(menu) : null; ENDING = ending ? compile(ending) : null; }
  function tuneStep(T, i, t, sd, menu) {
    const s = i & 15, bar = i >> 4, sec = menu ? 'M' : FORM[(bar >> 1) % FORM.length], c = T.ch[Math.floor((T.follow ? MU.mstep % T.steps.length : i) / T.cs) % T.ch.length], r = c.pc + MU.tr;
    if (!menu) {
      if (sec !== 'D' && KICK[s]) DR.kick(t);
      if (sec !== 'A' && SNARE[s]) DR.snare(t);
      if (s % 2 === 1 || sec === 'C') DR.hat(t);
      if (sec !== 'A' && CLANK[s]) DR.clank(t);
      if (s === 0 && bar % 8 === 0) DR.anvil(t);
      const bn = 36 + ((r % 12) + 12) % 12 + BASS[s];
      mt(t, hz(bn), sd * 0.9, 'sawtooth', 0.15, { lp: 1400, lp2: 220, q: 6 }); mt(t, hz(bn - 12), sd * 0.9, 'square', 0.05, { lp: 500 });
      if (s === 0 || s === 8) for (const n of c.min ? [0, 3, 7] : [0, 4, 7]) mt(t, hz(60 + ((r % 12) + 12) % 12 + n), sd * 6, 'sawtooth', 0.03, { lp: 2200, lp2: 600, det: (n % 2 ? 7 : -7) });
    } else {
      if (s === 0) { mt(t, hz(36 + ((r % 12) + 12) % 12), sd * 16, 'sawtooth', 0.1, { lp: 300, q: 8, att: 0.3 }); }
      if (s === 0 || s === 10) DR.kick(t);
      if (s === 4 || s === 12) DR.clank(t);
    }
    if (menu || sec !== 'A') {
      // the melody keeps its own place, so it starts at the top after the drum intro and never skips a phrase
      const L = T.steps[(MU.mstep++) % T.steps.length];
      if (L) { const f = hz(L[0] + MU.tr), d = sd * L[1] * 0.92; mt(t, f, d, 'square', menu ? 0.035 : 0.05, { lp: 3200, echo: 1, att: 0.01 });
        mt(t, f, d, 'sawtooth', menu ? 0.02 : 0.035, { det: 9, lp: 1800, echo: 1, att: 0.02 }); if (!menu) mt(t, f / 2, d, 'sawtooth', 0.03, { lp: 1200, att: 0.02 }); }
    }
  }
  function music(name, tr = 0, tune = null) {
    if (!ac) return;
    const T = name === 'fight' && TUNES && tune != null ? TUNES[((tune % TUNES.length) + TUNES.length) % TUNES.length] : name === 'menu' ? MENU : name === 'ending' ? ENDING || MENU : null;
    if (MU.track === name && MU.tr === tr && MU.tune === T) return;
    MU.track = name; MU.tr = tr; MU.tune = T; MU.step = 0; MU.mstep = 0; MU.next = ac.currentTime + 0.08;
    if (!MU.timer) MU.timer = setInterval(() => {
      if (!MU.track || !ac || muted) { if (ac) MU.next = ac.currentTime + 0.05; return; }
      const T2 = MU.tune, sd = 60 / (T2 && T2.bpm ? T2.bpm : MU.track === 'fight' ? 132 : 92) / 4;
      while (MU.next < ac.currentTime + 0.14) {
        if (T2) tuneStep(T2, MU.step, MU.next, sd, MU.track === 'menu');
        else (MU.track === 'fight' ? fightStep : menuStep)(MU.step, MU.next, sd);
        MU.step++; MU.next += sd;
      }
    }, 30);
  }
  function stopMusic() { MU.track = null; }
  const S = {
    unlock, setMuted, isMuted: () => muted, get state() { return ac ? ac.state : 'off'; }, say, sayAll, setClips, warm, voiceMB, music, stopMusic, setKey, voice: voiceCfg, setTunes,
    whoosh: () => noise(0.12, 0.12, 900, 0.7, 'bandpass', 0, 0.02, 2400),
    punch: () => { noise(0.1, 0.45, 500, 0.8, 'lowpass'); tone(120, 0.1, 'sine', 0.4, -60); },
    kick: () => { noise(0.14, 0.5, 380, 0.8, 'lowpass'); tone(90, 0.14, 'sine', 0.45, -40); },
    // 1.10: a deep explosion with a long rumble, and a sci-fi laser zap
    boom: () => { noise(0.08, 0.9, 2400, 0.5, 'lowpass'); tone(48, 1.1, 'sine', 0.85, -26); tone(34, 1.4, 'triangle', 0.5, -12, 0.05); noise(1.3, 0.6, 180, 0.6, 'lowpass', 0.04); noise(0.5, 0.35, 900, 0.8, 'bandpass', 0.02); },
    pew: () => { for (let i = 0; i < 2; i++) { tone(1900, 0.16, 'square', 0.16, -1500, i * 0.19); tone(1300, 0.18, 'sawtooth', 0.1, -1050, i * 0.19); } },
    big: () => { noise(0.3, 0.6, 300, 0.6, 'lowpass'); tone(70, 0.3, 'sine', 0.6, -35); noise(0.25, 0.25, 1800, 1, 'bandpass', 0.02); },
    block: () => { tone(900, 0.05, 'square', 0.12); noise(0.06, 0.2, 2500, 2); },
    splat: () => { noise(0.22, 0.35, 700, 1.2, 'bandpass', 0, 0.01, 200); tone(60, 0.15, 'sine', 0.3, -20); },
    crunch: () => { for (let i = 0; i < 4; i++) noise(0.05, 0.35, 1500 + Math.random() * 1500, 3, 'bandpass', i * 0.03); tone(80, 0.2, 'square', 0.15, -30); },
    gulp: () => { tone(180, 0.25, 'sine', 0.4, -140); tone(120, 0.2, 'sine', 0.3, -60, 0.18); },
    fart: () => { tone(70, 0.6, 'sawtooth', 0.35, -25); tone(84, 0.6, 'square', 0.12, -30); noise(0.5, 0.3, 200, 2, 'bandpass'); },
    howl: () => wolfHowl(),
    howlShort: () => wolfHowl(0, 0.9),
    steamWhistle: () => steamWhistle(),
    whippoorwill: () => steamWhistle([[0, 0.28, 1], [0.32, 0.2, 0.84], [0.56, 0.6, 1.06]]),
    whistleToots: () => steamWhistle([[0, 0.35, 1], [0.5, 0.45, 1]]),
    railRoll: () => railRoll(),
    diesel: (d = 2) => { for (let t = 0; t < d; t += 0.085) { tone(55 + (t * 7 % 3), 0.07, 'square', 0.07, -10, t); noise(0.05, 0.08, 300, 1, 'lowpass', t); } },
    coupler: () => coupler(),
    hiss: () => { noise(0.55, 0.32, 4200, 0.7, 'highpass', 0, 0.03); noise(0.4, 0.2, 2600, 2, 'bandpass', 0.05); },
    creak: () => { tone(140, 0.7, 'sawtooth', 0.12, -60); tone(95, 0.9, 'sawtooth', 0.1, -40, 0.25); },
    sniff: () => { noise(0.12, 0.35, 3000, 1.5, 'bandpass'); noise(0.12, 0.35, 3200, 1.5, 'bandpass', 0.16); noise(0.35, 0.4, 2600, 1.2, 'bandpass', 0.32, 0.02, 4200); },
    ding: () => { tone(2100, 0.5, 'sine', 0.25); tone(4200, 0.25, 'sine', 0.08); },
    squish: () => { noise(0.3, 0.4, 400, 3, 'bandpass', 0, 0.01, 150); tone(90, 0.3, 'sine', 0.25, -40); },
    shot: () => { noise(0.18, 0.55, 1800, 0.6, 'bandpass'); noise(0.06, 0.5, 5000, 0.6, 'highpass'); tone(110, 0.12, 'square', 0.25, -60); },
    yelp: () => { for (let i = 0; i < 4; i++) { tone(980, 0.09, 'triangle', 0.22, -380, i * 0.16); tone(1960, 0.06, 'sine', 0.05, -700, i * 0.16); } },
    chirp: () => { tone(2600, 0.06, 'sine', 0.2, 1400); tone(3200, 0.08, 'sine', 0.16, -1200, 0.07); },
    slurp: () => { noise(0.5, 0.25, 600, 3, 'bandpass', 0, 0.02, 1800); tone(180, 0.5, 'sine', 0.12, 160); },
    honk: () => { tone(330, 0.22, 'sawtooth', 0.3, -40); tone(336, 0.22, 'square', 0.15, -40); },
    shatter: () => { for (let i = 0; i < 8; i++) tone(2000 + Math.random() * 3000, 0.15, 'triangle', 0.08, -500, i * 0.025); noise(0.5, 0.35, 5000, 0.6, 'highpass'); },
    clang: () => { tone(420, 0.6, 'triangle', 0.25, -40); tone(637, 0.5, 'triangle', 0.15, -30); noise(0.1, 0.3, 3000, 1); },
    thud: () => { tone(55, 0.35, 'sine', 0.6, -25); noise(0.2, 0.4, 250, 0.7, 'lowpass'); },
    horn: () => { tone(277, 1.1, 'sawtooth', 0.18); tone(349, 1.1, 'sawtooth', 0.14); tone(415, 1.1, 'sawtooth', 0.12); },
    train: () => { for (let i = 0; i < 10; i++) noise(0.12, 0.35, 300, 1, 'lowpass', i * 0.13); noise(1.4, 0.25, 800, 0.5, 'bandpass'); },
    fire: () => { noise(0.5, 0.3, 900, 0.5, 'bandpass', 0, 0.05, 300); tone(150, 0.4, 'sawtooth', 0.1, 100); },
    proj: () => { tone(300, 0.2, 'sawtooth', 0.15, 400); noise(0.15, 0.15, 1500, 1); },
    // 1.12.5: GAME.gongVol scales the gong (fighter select, ladder, round start); default 1
    gong: () => { const v = (typeof GAME !== 'undefined' && GAME.gongVol != null) ? GAME.gongVol : 1; tone(98, 2.2, 'sine', 0.5 * v); tone(147, 1.8, 'sine', 0.2 * v); tone(207, 1.4, 'triangle', 0.12 * v); },
    scream: () => { tone(700, 0.7, 'sawtooth', 0.12, -450); tone(720, 0.7, 'square', 0.06, -470); },
    squeak: () => { tone(1400, 0.08, 'square', 0.12, 300); tone(1800, 0.12, 'square', 0.1, -400, 0.08); },
    slash: () => noise(0.09, 0.3, 3500, 1, 'bandpass', 0, 0.005, 1200),
    chomp: () => { noise(0.08, 0.35, 900, 2); tone(140, 0.07, 'square', 0.15, -60); },
    gnaw: () => { for (let i = 0; i < 3; i++) noise(0.03, 0.3, 2500, 4, 'bandpass', i * 0.04); },
    select: () => { tone(330, 0.08, 'square', 0.15); tone(495, 0.12, 'square', 0.12, 0, 0.07); },
    blip: () => tone(660, 0.05, 'square', 0.1),
    land: () => { tone(70, 0.12, 'sine', 0.4, -20); noise(0.1, 0.2, 400, 0.8, 'lowpass'); },
    // 1.28.0: animal calls and fire
    // a deep bullfrog croak, "jug-o-rum": two low, throaty pulsing groans, a rattle in the throat and no chirp in it (1.33.0)
    croak: () => { critter(0, [
      { at: 0, dur: 0.27, pts: [[0, 128], [1, 92]], vol: 0.42, am: [46, 0.75], formants: [[260, 2, 1.7], [780, 3, 0.8], [1500, 4, 0.25]], atk: 0.03, hold: 0.55 },
      { at: 0.3, dur: 0.38, pts: [[0, 100], [1, 70]], vol: 0.46, am: [40, 0.75], formants: [[230, 2, 1.8], [700, 3, 0.8], [1400, 4, 0.25]], atk: 0.03, hold: 0.6 }]);
      noise(0.62, 0.05, 420, 1.5, 'lowpass', 0.02, 0.05); },
    // a goat bleat, "maaa-aa-aa": a nasal voice around 400 Hz with a fast stutter in it, sagging at the end (1.33.0)
    bleat: () => critter(0, [
      { at: 0, dur: 1.05, pts: [[0, 330], [0.12, 450], [0.5, 410], [1, 290]], vol: 0.34, vib: [27, 24], am: [27, 0.6], formants: [[420, 3, 1.1], [950, 5, 2.4], [2300, 5, 1.6]], breath: 0.05, breathF: 1800, atk: 0.06, hold: 0.7 },
      { at: 0.01, dur: 1.04, pts: [[0, 334], [0.12, 455], [0.5, 415], [1, 294]], vol: 0.16, vib: [31, 30], am: [31, 0.7], formants: [[950, 5, 2], [2300, 5, 1.4]], atk: 0.06, hold: 0.7 }]),
    // a coyote call: sharp yips, then a wavering howl that rises and breaks into yips (1.33.0)
    coyote: () => critter(0, [
      ...[0, 0.13, 0.26, 0.4].map((d, i) => ({ at: d, dur: 0.1, pts: [[0, 920 + i * 30], [0.4, 1450 + i * 40], [1, 1000]], vol: 0.3, formants: [[1100, 3, 2], [2400, 4, 1]], breath: 0.03, atk: 0.015, hold: 0.5 })),
      { at: 0.62, dur: 1.3, pts: [[0, 560], [0.25, 900], [0.55, 990], [0.8, 880], [1, 700]], vol: 0.3, vib: [6.5, 26], formants: [[900, 4, 2], [1800, 4, 1], [3000, 5, 0.4]], breath: 0.05, breathF: 2000, atk: 0.1, hold: 0.7 },
      ...[1.95, 2.08, 2.21].map((d, i) => ({ at: d, dur: 0.1, pts: [[0, 1100], [0.5, 1550 + i * 30], [1, 1000]], vol: 0.25, formants: [[1200, 3, 2], [2500, 4, 1]], atk: 0.015, hold: 0.5 }))]),
    // a black bear's growl: a low rasping roar with a pulsing rumble in the chest (1.33.0)
    bear: () => critter(0, [
      { at: 0, dur: 1.3, pts: [[0, 70], [0.2, 108], [0.6, 96], [1, 58]], vol: 0.55, am: [22, 0.75], formants: [[180, 2, 2], [620, 3, 1.4], [1100, 3, 0.6]], breath: 0.1, breathF: 700, atk: 0.08, hold: 0.65 },
      { at: 0.04, dur: 1.2, type: 'square', pts: [[0, 140], [0.2, 214], [0.6, 190], [1, 118]], vol: 0.12, am: [22, 0.75], formants: [[400, 2, 1.5]], atk: 0.08, hold: 0.65 }]),
    // a dull, hollow tin pot: a low "tonk", not a bright clang (1.33.0)
    tinpot: () => { tone(300, 0.2, 'triangle', 0.3, -70); tone(610, 0.12, 'sine', 0.1, -140); tone(85, 0.1, 'sine', 0.26, -30); noise(0.05, 0.25, 1300, 2, 'bandpass'); },
    // a roaring jet of flame
    flame: (d = 1.1) => { noise(d, 0.32, 420, 0.7, 'lowpass', 0, 0.06); noise(d, 0.12, 2400, 0.8, 'bandpass', 0, 0.06); tone(55, d, 'sawtooth', 0.08, -10); },
    // meat on a hot iron
    sizzle: (d = 0.7) => { noise(d, 0.22, 5200, 0.9, 'highpass', 0, 0.01); for (let i = 0; i < 10; i++) noise(0.03, 0.12, 3000, 3, 'bandpass', i * d / 10); },
  };
  return S;
})();
