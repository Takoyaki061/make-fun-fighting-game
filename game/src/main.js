// main.js — Lantern Clash: the game loop, phase machine and effects.
// Boots the canvas, reads ?shot= for staged screenshots, and otherwise
// runs the live two-player match: title -> intro -> fight -> round end.

import { ARENA, FIGHTERS, makeFighter } from './fighters.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createMatch, resetRound, stepFighter, stepMatch, tryAttack, updateBlock } from './combat.js';
import { drawStage, drawFighter, drawHUD, drawProjectiles, drawParticles, drawTitle, drawMatchEnd } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput();
const audio = createAudio();
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

let p1, p2, match;
let t = 0;
let shotMode = false;

function newMatch() {
  p1 = makeFighter(FIGHTERS.ember, 420, 1);
  p2 = makeFighter(FIGHTERS.tide, 860, -1);
  match = createMatch();
}

/** Spawn sparks / block rings / parry bursts at (x, y). */
function fx(kind, x, y, color) {
  const burst = (n, colors, speed, size) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.6;
      const v = speed * (0.4 + Math.random() * 0.8);
      match.particles.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1,
        life: 16 + Math.floor(Math.random() * 10), max: 26,
        size: size * (0.6 + Math.random() * 0.8),
        color: colors[i % colors.length],
      });
    }
  };
  if (kind === 'hit') { burst(10, ['#ffe9a8', color || '#ff7a2a', '#ffffff'], 5, 5); audio.hit(false); }
  if (kind === 'block') { burst(6, ['#9fd8ff', '#ffffff'], 3, 4); audio.block(); }
  if (kind === 'parry') { burst(16, ['#ffffff', '#7ac8ff', '#ffe9a8'], 7, 5); audio.parry(); }
  if (kind === 'wave') { burst(8, [color || '#ff7a2a', '#ffffff'], 4, 5); audio.wave(); }
}

function stepParticles() {
  for (const p of match.particles) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.15; p.life--;
  }
  match.particles = match.particles.filter((p) => p.life > 0);
}

function startFight() {
  match.phase = 'intro';
  match.phaseT = 0;
  match.banner = 'ROUND 1';
  match.bannerT = 90;
  audio.round();
}

function startRound(n) {
  match.round = n;
  resetRound(p1, p2, true);
  match.phase = 'intro';
  match.phaseT = 0;
  match.timer = 60 * 60;
  match.projectiles = [];
  match.banner = 'ROUND ' + n;
  match.bannerT = 90;
  audio.round();
}

function endMatch() {
  match.phase = 'matchEnd';
  match.phaseT = 0;
  audio.ko();
}

function driveFighter(f, map, foe) {
  // Facing always tracks the opponent.
  f.side = foe.x >= f.x ? 1 : -1;
  if (f.ko || match.phase !== 'fight') return;
  if (f.hitStun > 0 || f.blockStun > 0) return;
  const left = input.held(map, 'left');
  const right = input.held(map, 'right');
  const wasBlocking = f.blocking;
  updateBlock(f, input.held(map, 'down'));
  if (f.blocking && !wasBlocking) f.parryWindow = 12; // fresh block = parry window
  if (f.blocking) { f.vx = 0; return; }
  if (f.state === 'attack') return;
  // Movement.
  let mv = 0;
  if (left) mv -= 1;
  if (right) mv += 1;
  if (mv !== 0) {
    f.vx = mv * f.def.walk * f.def.speedMul;
    if (f.state === 'idle') f.state = 'walk';
  } else {
    f.vx *= 0.6;
    if (f.state === 'walk') f.state = 'idle';
  }
  // Jump.
  if (input.wasPressed(map, 'up') && !f.jumping && f.y >= ARENA.floorY) {
    f.vy = f.def.jump;
    f.jumping = true;
    audio.jump();
  }
  // Dash (short burst, brief cooldown).
  if (input.wasPressed(map, 'dash') && f.dashCd <= 0) {
    f.vx = (mv !== 0 ? mv : f.side) * 13;
    f.dashCd = 50;
    f.dashT = 8;
    fx('block', f.x, f.y - 60, f.def.light);
  }
  // Attacks.
  if (input.wasPressed(map, 'jab')) { if (tryAttack(f, 'jab')) audio.swing(); }
  else if (input.wasPressed(map, 'heavy')) { if (tryAttack(f, 'heavy')) audio.swing(); }
  else if (input.wasPressed(map, 'special')) { if (tryAttack(f, 'special')) audio.swing(); }
}

function step() {
  t++;
  input.tick();
  if (match.bannerT > 0) match.bannerT--;
  if (match.phase === 'title') {
    if (input.anyKey()) {
      input.consumeAny();
      startFight();
    }
  } else if (match.phase === 'intro') {
    match.phaseT++;
    if (match.phaseT > 100) { match.phase = 'fight'; match.phaseT = 0; }
  } else if (match.phase === 'fight') {
    driveFighter(p1, input.p1, p2);
    driveFighter(p2, input.p2, p1);
    stepFighter(p1, match);
    stepFighter(p2, match);
    stepMatch(match, p1, p2, fx);
  } else if (match.phase === 'roundEnd') {
    match.phaseT++;
    stepFighter(p1, match);
    stepFighter(p2, match);
    if (match.phaseT > 170) {
      const winner = match.winner;
      if (winner && winner.rounds >= 2) endMatch();
      else startRound(match.round + 1);
    }
  } else if (match.phase === 'matchEnd') {
    match.phaseT++;
    if (input.wasPressed(input.p1, 'heavy') || (match.phaseT > 30 && input.anyKey())) {
      input.consumeAny();
      newMatch();
      startFight();
    }
  }
  // Global keys.
  stepParticles();
}

function render() {
  ctx.save();
  if (match.shake > 0.5) ctx.translate((Math.random() - 0.5) * match.shake, (Math.random() - 0.5) * match.shake);
  drawStage(ctx, t, match);
  drawProjectiles(ctx, match);
  // KO'd fighter lies low: draw loser first so the winner overlaps.
  const order = p2.ko ? [p2, p1] : p1.ko ? [p1, p2] : [p1, p2];
  for (const f of order) drawFighter(ctx, f, t);
  drawParticles(ctx, match);
  ctx.restore();
  if (match.phase === 'title') drawTitle(ctx, t);
  else if (match.phase === 'matchEnd') drawMatchEnd(ctx, match, t);
  else drawHUD(ctx, p1, p2, match, t);
}

function loop() {
  if (!shotMode) step(); // staged shots are frozen frames: render only
  render();
  requestAnimationFrame(loop);
}

// ---- boot ----
if (shotName) {
  shotMode = true;
  const staged = stageShot(shotName);
  p1 = staged.p1; p2 = staged.p2; match = staged.match;
  // One deterministic frame: draw immediately, no loop needed for the shot,
  // but keep looping so headless capture sees a settled canvas.
  render();
  requestAnimationFrame(loop);
  document.title = 'Lantern Clash — shot ' + shotName;
} else {
  newMatch();
  loop();
}

// Expose a tiny debug handle for playtesting (not a network call).
window.__lantern = { get p1() { return p1; }, get p2() { return p2; }, get match() { return match; } };
