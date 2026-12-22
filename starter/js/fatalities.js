// Starter Kombat: fatalities. Each one is a little script: A is the winner, V the loser, s the clock.
//   s.at(seconds, fn) runs once; s.tick(t, dt) runs every step; s.done = true ends it.
//   A.scriptPose / V.scriptPose set how they stand (api.PS has the engine's poses, P({...}) makes your own).
'use strict';
FATAL.add(K => {
  const { R, P, PI, ease, lerp, rnd, walkTo, J, headGib } = K, S = {};

  // CLOCKED OUT: he winds up a lunch box and knocks the foe's head off
  S.joe = (s, A, V, api) => {
    const PS = api.PS, box = g => { const h = J(A, 'handF'); g.save(); g.translate(h[0], h[1]); g.fillStyle = '#b02a20'; g.fillRect(-4, -5, 15, 10); g.fillStyle = '#e8e4da'; g.fillRect(-4, -1, 15, 1.6); g.restore(); };
    K.prop({ layer: 'front', draw: g => { if (s.t > 0.6 && !s.done) box(g); } });
    s.at(1.75, () => { const n = J(V, 'neck'); api.sfx('clang'); api.sfx('big'); api.flash(); api.shake(12); V.ro.noHead = true; headGib(V, n[0], n[1], { vx: A.face * 260, vy: -460 }); FX.blood(n[0], n[1], 60, A.face, 1.8); });
    s.at(2.6, () => { api.sfx('thud'); });
    s.at(3.6, () => { s.done = true; });
    s.tick = (t, dt) => {
      if (t < 0.9) { V.scriptPose = PS.dizzy(V.t); walkTo(A, V.x - A.face * 46 * A.d.k, dt, api, 130); return; }
      const up = P({ hy: 4, lean: -0.3, head: -0.1, aF: [2.9, 0.6], aB: [0.6, 1.2], fF: [16, 0], fB: [-14, 0] }), hit = P({ hy: 5, lean: 0.4, head: 0.1, aF: [1.5, 0.1], aB: [-0.4, 0.6], fF: [20, 0], fB: [-14, 0] });
      A.scriptPose = t < 1.65 ? up : t < 2.4 ? hit : PS.stance(A.t);
      if (t < 1.75) { V.scriptPose = PS.dizzy(V.t); return; }
      if (t > 1.9 && t < 2.6) { const n = J(V, 'neck'); FX.spurt(n[0], n[1], 0, 1); }
      V.scriptPose = t < 2.5 ? PS.dizzy(V.t * 0.4) : PS.down(V);
    };
  };

  // PAPER WORK: she files the foe under pieces
  S.jane = (s, A, V, api) => {
    const PS = api.PS;
    for (let i = 0; i < 5; i++) s.at(1.0 + i * 0.22, () => { const c = J(V, ['chest', 'belly', 'head', 'hip', 'chest'][i]); api.sfx('whoosh'); api.shake(3); FX.blood(c[0], c[1], 18, A.face, 1.1); for (let k = 0; k < 4; k++) FX.gib('paper', c[0], c[1], rnd(-120, 160) * A.face, rnd(-260, -80), { grav: 160, trail: false, draw: g => { g.fillStyle = '#f0ece0'; g.fillRect(-4, -3, 8, 6); g.fillStyle = '#8a8a9a'; for (let y = -2; y < 2; y += 1.4) g.fillRect(-3, y, 6, 0.4); } }); });
    s.at(2.35, () => { const c = J(V, 'chest'); api.sfx('big'); api.flash(); api.shake(10); V.hidden = true; FX.burst(c[0], c[1], 14, ['chunk', 'bone', 'guts', 'heart', 'liver', 'skullfrag'], 1.3); FX.drops(4); });
    s.at(3.6, () => { s.done = true; });
    s.tick = (t, dt) => {
      if (t < 0.9) { V.scriptPose = PS.dizzy(V.t); walkTo(A, V.x - A.face * 40 * A.d.k, dt, api, 130); return; }
      const u = (t * 4.5) % 1;
      A.scriptPose = t < 2.3 ? P({ hy: 4, lean: 0.2, head: 0.05, aF: [lerp(2.6, 0.7, ease(u)), 0.5], aB: [lerp(0.7, 2.4, ease(u)), 0.6], fF: [15, 0], fB: [-13, 0] }) : PS.stance(A.t);
      if (t < 2.35) V.scriptPose = PS.heldUp(t * 0.4);
    };
  };
  return S;
});
