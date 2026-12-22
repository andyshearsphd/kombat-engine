// Starter Kombat: titles, projectiles, win poses and settings. The full list with defaults is at the top of engine/game.js.
'use strict';
window.GAME = {
  title: 'STARTER KOMBAT',
  subtitle: 'TWO FIGHTERS. ONE LOT.',
  mascot: 'joe',                                     // whose head is on the title emblem
  muteKey: 'starter_muted',                          // every game needs its own: saves are kept under this name
  ladderGoal: 'FRIDAY',                              // "2 FIGHTS TO FRIDAY"
  ladder: { mirror: true },                          // a mirror match, so even two fighters make a ladder
  endingLine: 'See you Monday.',
  about: { title: 'ABOUT', lines: ['*Starter Kombat* is a template for a new game on the Kombat Engine.', '', 'Change this page in js/config.js.'] },
  voiceClips: 'voice/',                              // the announcer, made by tools/make_voice.py
  voice: { pitch: 0.2, rate: 0.82, radio: true },

  // thrown things: draw(g, p, s, t) paints one at the origin; s is the direction it flies, t its age
  projectiles: {
    lunchbox: { speed: 320, dmg: 8, w: 12, h: 9, sfx: 'whoosh', hitSfx: 'clang', draw(g, p, s, t) { g.rotate(t * 10 * s); g.fillStyle = '#b02a20'; g.fillRect(-8, -5, 16, 10); g.fillStyle = '#e8e4da'; g.fillRect(-8, -1, 16, 1.6); g.fillStyle = '#3a3a40'; g.fillRect(-3, -7, 6, 2); } },
    stapler: { speed: 360, dmg: 6, w: 12, h: 6, spread: [-30, 30], sfx: 'whoosh', hitSfx: 'punch', draw(g, p, s) { g.scale(s, 1); g.fillStyle = '#1a1a1e'; g.fillRect(-8, -3, 16, 3); g.fillStyle = '#8a8a92'; g.fillRect(-8, 1, 15, 1.6); } },
  },

  // win poses, seen head on: fp(t) is the pose, fx(f, t) sound and sparks, draw(g, f, t) anything held
  winPoses(K) {
    const { R, SFX, once, fj } = K;
    return {
      joe: { fp: t => ({ aR: [0.5, -2.6 + Math.sin(t * 3) * 0.05], aL: [0.3, 0.1], head: 0.05 }),
        fx(f, t) { if (once(f, 'sip', t, 0.8)) SFX.gulp(); },
        draw(g, f) { const h = fj(f, 'handR'); g.fillStyle = '#e8e4da'; g.fillRect(h[0] - 3, h[1] - 8, 7, 8); R.line(g, h[0] + 4, h[1] - 6, h[0] + 6, h[1] - 3, '#e8e4da', 1.4); } },
      jane: { fp: t => ({ aR: [1.1, -2.5], aL: [1.1, -2.5], head: Math.sin(t * 2) * 0.05 }), fx(f, t) { if (once(f, 'sigh', t, 0.5)) SFX.whoosh(); } },
    };
  },
};
