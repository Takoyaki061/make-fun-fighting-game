// shots.js — screenshot staging for the maker's own screenshots.
// ?shot=cover | clash | ko | title stages a real frame of the live game:
// fighters, health, meter and particles are set from the same state the
// game itself uses, then the normal renderer draws it. No compositing,
// no borrowed pixels — the shot is the game running.

import { makeFighter, FIGHTERS } from './fighters.js';
import { createMatch, resetRound } from './combat.js';

/** Stage a scene. Returns { p1, p2, match } ready for one render frame. */
export function stageShot(name) {
  const p1 = makeFighter(FIGHTERS.ember, 420, 1);
  const p2 = makeFighter(FIGHTERS.tide, 860, -1);
  const match = createMatch();
  match.phase = 'fight';
  match.phaseT = 40;
  match.timer = 60 * 60;
  resetRound(p1, p2, false);

  if (name === 'title') {
    match.phase = 'title';
    p1.x = 430; p2.x = 850;
    p1.state = 'idle'; p2.state = 'idle';
    return { p1, p2, match };
  }
  if (name === 'clash') {
    // Both mid-special: waves crossing, meters charged, health chipped.
    p1.x = 470; p2.x = 810;
    p1.hp = 72; p2.hp = 64;
    p1.meter = 55; p2.meter = 80;
    p1.state = 'attack'; p1.stateT = 18;
    p1.attack = { key: 'special', data: { startup: 16, active: 6, recover: 24, reach: 150, damage: 11 }, hit: false, launched: true };
    p2.state = 'attack'; p2.stateT = 18;
    p2.attack = { key: 'special', data: { startup: 16, active: 6, recover: 24, reach: 150, damage: 11 }, hit: false, launched: true };
    match.projectiles.push(
      { x: 590, y: p1.y - 105, vx: 9, owner: p1, data: { damage: 11 }, color: p1.def.color, life: 60 },
      { x: 690, y: p2.y - 105, vx: -9, owner: p2, data: { damage: 11 }, color: p2.def.color, life: 60 },
    );
    match.particles.push(
      { x: 640, y: 480, vx: 0, vy: 0, life: 20, max: 20, size: 10, color: '#ffe9a8' },
      { x: 600, y: 470, vx: 0, vy: 0, life: 18, max: 18, size: 7, color: '#ff7a2a' },
      { x: 680, y: 470, vx: 0, vy: 0, life: 18, max: 18, size: 7, color: '#3fa8ff' },
    );
    return { p1, p2, match };
  }
  if (name === 'ko') {
    // Round decided: Ember stands over the fallen heron, K.O. banner up.
    p1.x = 560; p2.x = 760;
    p1.hp = 38; p2.hp = 0;
    p1.meter = 100; p2.meter = 20;
    p1.rounds = 1; p2.rounds = 0;
    p1.state = 'win'; p1.winPose = true;
    p2.state = 'ko'; p2.ko = true;
    match.phase = 'roundEnd';
    match.banner = 'K.O.';
    match.bannerT = 140;
    match.timer = 37 * 60;
    match.winner = p1;
    match.round = 1;
    match.particles.push(
      { x: 760, y: 520, vx: 0, vy: 0, life: 20, max: 20, size: 12, color: '#ff7a2a' },
      { x: 720, y: 500, vx: 0, vy: 0, life: 16, max: 16, size: 8, color: '#ffd23c' },
      { x: 800, y: 540, vx: 0, vy: 0, life: 16, max: 16, size: 8, color: '#3fa8ff' },
    );
    return { p1, p2, match };
  }
  // cover (default): mid-fight — Tide blocks Ember's heavy, sparks flying.
  p1.x = 520; p2.x = 700;
  p1.hp = 81; p2.hp = 66;
  p1.meter = 45; p2.meter = 30;
  p1.rounds = 0; p2.rounds = 0;
  p1.state = 'attack'; p1.stateT = 13;
  p1.attack = { key: 'heavy', data: { startup: 12, active: 4, recover: 20, reach: 108, damage: 13 }, hit: false };
  p2.state = 'block'; p2.blocking = true; p2.parryWindow = 0;
  match.particles.push(
    { x: 668, y: 480, vx: 0, vy: 0, life: 20, max: 20, size: 11, color: '#ffe9a8' },
    { x: 650, y: 500, vx: 0, vy: 0, life: 18, max: 18, size: 8, color: '#ff7a2a' },
    { x: 686, y: 462, vx: 0, vy: 0, life: 18, max: 18, size: 8, color: '#ffd23c' },
    { x: 660, y: 520, vx: 0, vy: 0, life: 14, max: 14, size: 6, color: '#ffffff' },
  );
  return { p1, p2, match };
}
