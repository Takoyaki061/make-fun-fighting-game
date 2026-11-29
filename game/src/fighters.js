// fighters.js — the two brawlers: identity, body, and frame data.
// Every move is data: reach, damage, startup, active and recovery frames,
// so the match-up (fast fox vs long-range heron) is tuned here, not in code.

export const ARENA = { floorY: 592, left: 90, right: 1190, gravity: 0.9 };

export const MOVES = {
  jab:    { name: 'Jab',    damage: 6,  reach: 78,  startup: 5,  active: 3, recover: 9,  knock: 3,  meter: 8,  lunge: 6 },
  heavy:  { name: 'Heavy',  damage: 13, reach: 108, startup: 12, active: 4, recover: 20, knock: 9,  meter: 14, lunge: 10 },
  special:{ name: 'Wave',   damage: 11, reach: 150, startup: 16, active: 6, recover: 24, knock: 7,  meter: -30, lunge: 4, projectile: true },
  air:    { name: 'Dive',   damage: 8,  reach: 66,  startup: 6,  active: 8, recover: 12, knock: 5,  meter: 8,  lunge: 0 },
};

export const FIGHTERS = {
  ember: {
    id: 'ember', name: 'EMBER', title: 'the Fox of the Last Lantern',
    color: '#ff7a2a', dark: '#c24e12', light: '#ffc46b', accent: '#ffe9a8',
    walk: 4.6, jump: -15.5, weight: 1.0,
    height: 168, width: 62,
    // Fox: short, quick, stubby reach — wins up close.
    reachMul: 0.92, speedMul: 1.12, damageMul: 1.0,
    taunt: 'The lanterns burn for me.',
  },
  tide: {
    id: 'tide', name: 'TIDE', title: 'the Heron of the Deep Bridge',
    color: '#3fa8ff', dark: '#1d5fb8', light: '#9fd8ff', accent: '#d8f2ff',
    walk: 4.0, jump: -14.5, weight: 1.1,
    height: 196, width: 56,
    // Heron: tall, long limbs, slower — wins at range.
    reachMul: 1.18, speedMul: 0.94, damageMul: 1.08,
    taunt: 'The river takes every flame.',
  },
};

/** A fresh fighter state at match start. `side` is 1 (faces right) or -1. */
export function makeFighter(def, x, side) {
  return {
    def, x, y: ARENA.floorY, vx: 0, vy: 0, side,
    hp: 100, meter: 0, rounds: 0,
    state: 'idle', stateT: 0, attack: null, attackHit: false,
    blocking: false, blockStun: 0, hitStun: 0, parryFlash: 0, parryWindow: 0,
    jumping: false, dashed: false, dashT: 0, dashCd: 0,
    ko: false, winPose: false, walkPhase: 0, hurtFlash: 0,
  };
}

/** Frame data for a move key, scaled by the fighter's reach. */
export function moveData(f, key) {
  const base = MOVES[key];
  return { ...base, reach: Math.round(base.reach * f.def.reachMul), damage: Math.round(base.damage * f.def.damageMul) };
}
