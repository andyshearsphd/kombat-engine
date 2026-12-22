// Starter Kombat: the arenas. One empty lot at dusk to copy from.
'use strict';
(() => {
  const { R, H, AWX, BW, FY, rr, setSeed, vg, stars, clouds, win, lamp, vignette, pfloor, glow } = STAGES.kit;

  // B is the far layer (BW wide, painted down to FY, where the ground starts); F is the ground (AWX wide)
  function lot(B, F) {
    setSeed(3);                                                    // the same "random" picture every time
    vg(B, 0, 0, BW, FY, ['#0c0a1e', '#2a1838', '#7a3040', '#c8703a']);
    stars(B, 90, 70);
    clouds(B, 40, 110, 7, 'rgba(30,14,30,0.7)', 'rgba(230,120,80,0.35)');
    for (let x = -20; x < BW; x += rr(50, 90)) {                   // a row of buildings, some windows lit
      const w = rr(44, 84), h = rr(46, 108);
      vg(B, x, FY - h, w, h, ['#1c1626', '#0e0a14']);
      for (let wx = x + 6; wx < x + w - 8; wx += 12) for (let wy = FY - h + 8; wy < FY - 14; wy += 15) win(B, wx, wy, 5, 8, rr(0, 1) < 0.35);
    }
    for (let x = 30; x < BW; x += 14) R.line(B, x, FY - 34, x, FY, '#3a3640', 0.8);   // a chain link fence, more or less
    R.line(B, 0, FY - 34, BW, FY - 34, '#5a5660', 1.4);
    for (const x of [330, 900]) lamp(B, x, FY, 92);
    vignette(B, BW);
    pfloor(F, 'stone', '#4a4448', '#241f24', { rows: 6, span: 60 });
  }

  STAGES.define({
    defs: { lot: { name: 'THE EMPTY LOT', draw: lot } },          // pit: 'scriptId' would add a stage fatality
    fallback: 'lot',
    rotation: ['lot'],                                             // arenas the ladder deals out
    single: ['lot'],                                               // arenas offered in single match
    live(g, id, t) { if (id === 'lot') for (const x of [330, 900]) glow(g, x, FY - 90, 26 + Math.sin(t * 9 + x) * 2, 'rgba(255,200,120,0.3)'); },   // moving bits, drawn every frame
  });
})();
