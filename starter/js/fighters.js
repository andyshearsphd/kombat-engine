// Starter Kombat: the roster. Two plain fighters to copy from; the engine README lists every field a fighter can have.
'use strict';
const ROSTER = (() => {
  const { R, PI, sh, dims, fillLit, strokes, humanHead, humanFront, vNeck, belt } = KIT;

  // ---------- AVERAGE JOE: a work shirt, jeans and a lunch box ----------
  const SKIN = '#d8a888', SHIRT = '#3a6a9a', JEANS = '#2a3a5a', HAIR = '#4a2e1a';
  const joe = {
    // him: HIM, HER or IT, for FINISH HIM. k: overall size (1 is about average)
    id: 'joe', name: 'AVERAGE JOE', short: 'JOE', him: 'HIM', k: 1.05,
    bio: 'Works nine to five. Fights five to nine.',                       // the line on the select screen
    d: dims({ shW: 16.5, chest: 16, belly: 13.5, shR: 6.4, elbowR: 4.6 }),   // body measurements; anything left out is average
    col: { torso: SHIRT, armU: SHIRT, armL: SKIN, hand: SKIN, legU: JEANS, legL: JEANS, foot: '#3a2414', neck: SKIN },
    mat: { torso: 'cloth', armU: 'cloth', legU: 'cloth', legL: 'cloth' },
    stats: { speed: 1, power: 1, weight: 1 },
    // drawn on the torso, side view: the origin is the hip, up is minus, L is the torso's length, d.shW its depth
    torsoDetail(g, d, st, L) {
      R.poly(g, [[d.shW * 0.45, -L * 1.02], [d.shW * 0.85, -L * 1.0], [d.shW * 0.6, -L * 0.78]], '#e8e4da');
      g.fillStyle = sh(SHIRT, -0.3); g.fillRect(d.shW * 0.25, -L * 0.72, 5, 5);
      g.fillStyle = '#3a2414'; g.fillRect(-d.hipW, -2.5, d.hipW * 2, 3);
    },
    // the head in profile, facing right: the origin is the top of the neck
    head(g, st) {
      humanHead(g, st, { skin: SKIN, chin: 1.4, browC: 'rgba(60,35,15,0.9)', front(g) {
        g.beginPath(); g.moveTo(-6.5, -8); g.bezierCurveTo(-10, -22, -4, -28, 4, -28); g.bezierCurveTo(10, -28, 12.6, -25, 11.4, -21); g.quadraticCurveTo(4, -23, -1, -17); g.lineTo(-2, -9); g.closePath();
        fillLit(g, HAIR, 2, -23, 10); g.save(); g.clip(); strokes(g, 2, -22, 10, 7, 60, 11, PI + 0.4, 4); g.restore();
      } });
    },
    // specials: slot 1 BACK, FORWARD + PUNCH; slot 2 DOWN, FORWARD + KICK; slot 3 DOWN, BACK + PUNCH
    sp1: { kind: 'proj', name: 'LUNCH BOX', proj: { kind: 'lunchbox' } },     // drawn in js/config.js, projectiles
    sp2: { kind: 'rush', name: 'MONDAY RUSH' },
    fatals: [{ id: 'joe', name: 'CLOCKED OUT' }],                             // scripted in js/fatalities.js
  };

  // ---------- PLAIN JANE: a gray sweater and a ponytail ----------
  const JSKIN = '#b88460', KNIT = '#8a8a92', SLACKS = '#3a3438', JHAIR = '#1c1412';
  const jane = {
    id: 'jane', name: 'PLAIN JANE', short: 'JANE', him: 'HER', k: 0.98,
    bio: 'Nobody ever remembers her name. Everybody remembers the elbow.',
    d: dims({ shW: 13, chest: 13.5, belly: 10, hipW: 11.5 }),
    col: { torso: KNIT, armU: KNIT, armL: KNIT, cuff: '#c8c8d0', hand: JSKIN, legU: SLACKS, legL: SLACKS, foot: '#1a1618', neck: JSKIN },
    mat: { torso: 'cloth', armU: 'cloth', armL: 'cloth', legU: 'cloth', legL: 'cloth' },
    stats: { speed: 1.08, power: 0.95, weight: 0.92 },
    torsoDetail(g, d, st, L) { g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 0.8; for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(-d.shW, -L * i / 7); g.lineTo(d.shW, -L * i / 7); g.stroke(); } },
    head(g, st) {
      const sway = Math.sin((st.t || 0) * 5) * 1.5;
      humanHead(g, st, { skin: JSKIN, chin: -0.6, nose: -0.4, cleanJaw: 1, eyeC: '#3a2a1a',
        back(g) { g.beginPath(); g.moveTo(-6, -20); g.quadraticCurveTo(-15, -18 + sway, -13 + sway, -3); g.quadraticCurveTo(-9, -8, -5, -13); g.closePath(); fillLit(g, JHAIR, -9, -12, 9); },
        front(g) { g.beginPath(); g.moveTo(-6, -8); g.bezierCurveTo(-10, -20, -5, -28, 3, -27.6); g.bezierCurveTo(9, -27.4, 12, -23, 11, -18.5); g.quadraticCurveTo(5, -22, -1, -15); g.lineTo(-2, -9); g.closePath(); fillLit(g, JHAIR, 1, -22, 10); } });
    },
    sp1: { kind: 'proj', name: 'STAPLER', proj: { kind: 'stapler' } },
    sp2: { kind: 'swing', name: 'HANDBAG', mod: { sfx: 'whoosh' } },          // the bag itself is drawn by frontHand below
    // drawn on top of the near hand: J has every joint (J.AF.wr is that wrist), st.move the move being done
    frontHand(g, d, J, st) { if (st.move !== 'swing') return; const [x, y] = J.AF.wr; R.line(g, x, y, x + 7, y + 6, '#3a1a10', 1.4); g.fillStyle = '#5a2a1a'; g.fillRect(x + 1, y + 5, 14, 10); g.fillStyle = '#d8b040'; g.fillRect(x + 6, y + 5, 4, 2); },
    fatals: [{ id: 'jane', name: 'PAPER WORK' }],
  };

  // the same two seen head on, for win poses and the ending
  const FRONT = {
    joe: {
      detail(g, d, G) { vNeck(g, G, '#e8e4da', 0.18); belt(g, G, '#3a2414', '#c8b060'); },
      head(g, st) { humanFront(g, st, { skin: SKIN, chin: 2, browC: 'rgba(60,35,15,0.9)', front(g) { g.beginPath(); g.moveTo(-8.6, -14); g.quadraticCurveTo(-10, -29, 0, -29); g.quadraticCurveTo(10, -29, 8.6, -14); g.quadraticCurveTo(7, -22, 0, -22); g.quadraticCurveTo(-7, -22, -8.6, -14); g.closePath(); fillLit(g, HAIR, 0, -24, 10); } }); },
    },
    jane: {
      detail() { },
      head(g, st) { humanFront(g, st, { skin: JSKIN, w: 7.8, chin: 0.6, front(g) { g.beginPath(); g.moveTo(-8.2, -10); g.quadraticCurveTo(-10, -28, 0, -28); g.quadraticCurveTo(10, -28, 8.2, -10); g.quadraticCurveTo(7, -21, 0, -23); g.quadraticCurveTo(-7, -21, -8.2, -10); g.closePath(); fillLit(g, JHAIR, 0, -23, 10); } }); },
    },
  };

  // playable fighters in select-screen order, then the bosses in ladder order (the last one is the final boss)
  return KIT.roster([joe, jane], [], { front: FRONT });
})();
