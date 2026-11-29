// combat.js — the fight itself: attacks, blocking, parry, projectiles,
// hit-stop, knockback, meter, rounds and the KO. Pure logic, no drawing.

import { ARENA, moveData } from './fighters.js';

export const ROUND_TIME = 60; // seconds

export function createMatch() {
  return {
    phase: 'title', // title | intro | fight | roundEnd | matchEnd
    phaseT: 0,
    round: 1,
    timer: ROUND_TIME * 60,
    hitStop: 0,
    shake: 0,
    slowmo: 0,
    banner: '',
    bannerT: 0,
    projectiles: [],
    particles: [],
    sparks: [],
    winner: null,
  };
}

/** Start an attack if the fighter is free; returns true when it started. */
export function tryAttack(f, key) {
  if (f.ko || f.state === 'attack' || f.hitStun > 0 || f.blockStun > 0) return false;
  if (key === 'special' && f.meter < 30) return false;
  if (key === 'air' && !f.jumping) return false;
  if ((key === 'jab' || key === 'heavy') && f.jumping) key = 'air';
  const data = moveData(f, key);
  f.state = 'attack';
  f.stateT = 0;
  f.attack = { key, data, hit: false };
  f.vx += f.side * data.lunge * 0.4;
  if (key === 'special') f.meter -= 30;
  return true;
}

/** Block held: only on the ground, not while attacking or stunned. */
export function updateBlock(f, holding) {
  f.blocking = holding && !f.jumping && f.state !== 'attack' && f.hitStun <= 0 && f.blockStun <= 0;
  if (f.blocking) f.state = 'block';
  else if (f.state === 'block') f.state = 'idle';
}

/** Horizontal gap between fighters' bodies, signed by facing. */
function gap(a, b) {
  return Math.abs(a.x - b.x) - (a.def.width + b.def.width) / 2;
}

/** Resolve one attack's active frames against the defender. */
function resolveHit(match, atk, def, fx) {
  const { key, data } = atk.attack;
  if (atk.attack.hit) return;
  if (atk.stateT < data.startup || atk.stateT >= data.startup + data.active) return;
  if (gap(atk, def) > data.reach) return;
  // Must be in front: defender inside the attacker's facing cone.
  if (Math.sign(def.x - atk.x) !== atk.side && Math.abs(def.x - atk.x) > 30) return;
  atk.attack.hit = true;
  const blocked = def.blocking && !def.jumping;
  const parry = blocked && def.blockStun <= 0 && def.parryWindow > 0;
  if (parry) {
    def.parryFlash = 14;
    atk.hitStun = 26; // parry punishes: attacker reels, defender is free
    atk.state = 'idle'; atk.attack = null;
    def.meter = Math.min(100, def.meter + 20);
    match.hitStop = 5;
    fx('parry', def.x - def.side * 40, def.y - 110);
    return;
  }
  let dmg = data.damage;
  if (blocked) {
    def.hp = Math.max(0, def.hp - 1); // chip damage only
    def.blockStun = 10;
    def.meter = Math.min(100, def.meter + 6);
    match.hitStop = 3;
    fx('block', def.x - def.side * 40, def.y - 100);
  } else {
    def.hp = Math.max(0, def.hp - dmg);
    def.hitStun = key === 'heavy' ? 20 : 13;
    def.state = 'hurt';
    def.stateT = 0;
    def.hurtFlash = 8;
    def.vx = atk.side * data.knock;
    def.vy = key === 'heavy' ? -3 : 0;
    def.jumping = def.vy < 0 || def.y < ARENA.floorY;
    match.hitStop = key === 'heavy' ? 6 : 4;
    match.shake = key === 'heavy' ? 7 : 3;
    fx('hit', def.x - def.side * 30, def.y - 110, atk.def.color);
  }
  atk.meter = Math.min(100, atk.meter + data.meter);
}

/** Step one fighter's physics and timers. */
export function stepFighter(f, match, dt) {
  f.stateT++;
  if (f.hitStun > 0) f.hitStun--;
  if (f.blockStun > 0) f.blockStun--;
  if (f.parryFlash > 0) f.parryFlash--;
  if (f.hurtFlash > 0) f.hurtFlash--;
  if (f.dashCd > 0) f.dashCd--;
  if (f.parryWindow > 0) f.parryWindow--;
  if (f.state === 'attack') {
    const { data } = f.attack;
    if (f.stateT >= data.startup + data.active + data.recover) {
      f.state = 'idle'; f.attack = null;
    }
  } else if (f.state === 'hurt' && f.hitStun <= 0) {
    f.state = 'idle';
  }
  // Gravity and floor.
  f.vy += ARENA.gravity;
  f.x += f.vx;
  f.y += f.vy;
  f.vx *= 0.82;
  if (f.y >= ARENA.floorY) { f.y = ARENA.floorY; f.vy = 0; f.jumping = false; }
  f.x = Math.max(ARENA.left, Math.min(ARENA.right, f.x));
  if (f.state === 'idle' || f.state === 'walk') f.walkPhase += Math.abs(f.vx) * 0.12 + 0.06;
}

/** Step the whole match one frame. `fx` spawns particles/sound at (kind, x, y, color). */
export function stepMatch(match, p1, p2, fx) {
  if (match.hitStop > 0) { match.hitStop--; return; }
  if (match.phase === 'fight') {
    match.timer--;
    if (match.timer <= 0) {
      // Timeout: the healthier fighter takes the round.
      endRound(match, p1, p2, p1.hp === p2.hp ? null : (p1.hp > p2.hp ? p1 : p2), 'TIME UP');
      return;
    }
  }
  for (const [atk, def] of [[p1, p2], [p2, p1]]) {
    if (atk.state === 'attack' && atk.attack) {
      const { key, data } = atk.attack;
      // Special launches a travelling wave at the end of startup.
      if (key === 'special' && atk.stateT === data.startup && !atk.attack.launched) {
        atk.attack.launched = true;
        match.projectiles.push({
          x: atk.x + atk.side * 60, y: atk.y - 105, vx: atk.side * 9,
          owner: atk, data, color: atk.def.color, life: 70,
        });
        fx('wave', atk.x + atk.side * 60, atk.y - 105, atk.def.color);
      }
      resolveHit(match, atk, def, fx);
    }
  }
  // Projectiles travel and hit.
  for (const pr of match.projectiles) {
    pr.x += pr.vx;
    pr.life--;
    const def = pr.owner === p1 ? p2 : p1;
    if (Math.abs(pr.x - def.x) < 46 && pr.y > def.y - def.def.height - 20 && pr.y < def.y + 10) {
      if (!def.blocking) {
        def.hp = Math.max(0, def.hp - pr.data.damage);
        def.hitStun = 14; def.state = 'hurt'; def.stateT = 0; def.hurtFlash = 8;
        def.vx = Math.sign(pr.vx) * 6;
        match.hitStop = 4; match.shake = 4;
        fx('hit', def.x, def.y - 110, pr.color);
      } else {
        def.hp = Math.max(0, def.hp - 1);
        def.blockStun = 10;
        fx('block', def.x, def.y - 100);
      }
      pr.life = 0;
    }
    if (pr.x < 40 || pr.x > 1240) pr.life = 0;
  }
  match.projectiles = match.projectiles.filter((p) => p.life > 0);
  // KO check.
  for (const [loser, winner] of [[p1, p2], [p2, p1]]) {
    if (loser.hp <= 0 && match.phase === 'fight') {
      endRound(match, p1, p2, winner, 'K.O.');
      return;
    }
  }
  if (match.shake > 0) match.shake *= 0.85;
  if (match.slowmo > 0) match.slowmo--;
}

/** Close a round: award it, show the banner, set the next phase. */
export function endRound(match, p1, p2, winner, banner) {
  match.phase = 'roundEnd';
  match.phaseT = 0;
  match.banner = banner;
  match.bannerT = 150;
  match.slowmo = 40;
  match.shake = 10;
  match.winner = null;
  if (winner) {
    winner.rounds++;
    winner.winPose = true;
    winner.state = 'win';
    const loser = winner === p1 ? p2 : p1;
    loser.ko = true;
    loser.state = 'ko';
    match.winner = winner;
  }
}

/** Reset fighters for the next round (or a fresh match). */
export function resetRound(p1, p2, keepScore) {
  for (const [f, x, side] of [[p1, 420, 1], [p2, 860, -1]]) {
    f.x = x; f.y = ARENA.floorY; f.vx = 0; f.vy = 0; f.side = side;
    f.hp = 100; f.meter = keepScore ? f.meter : 0;
    f.state = 'idle'; f.stateT = 0; f.attack = null; f.blocking = false;
    f.hitStun = 0; f.blockStun = 0; f.ko = false; f.winPose = false;
    f.jumping = false; f.parryWindow = 0;
  }
}
