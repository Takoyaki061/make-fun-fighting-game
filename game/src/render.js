// render.js — everything on screen, drawn on one canvas: the night bridge
// stage, the two fighters (fox vs heron silhouettes), HUD, hit sparks,
// projectiles, banners and the title screen. No images, no fonts fetched.

import { ARENA } from './fighters.js';

const W = 1280, H = 720;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawLantern(ctx, x, y, s, hue, glow) {
  ctx.save();
  ctx.translate(x, y);
  if (glow) {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, s * 2.2);
    g.addColorStop(0, hue + 'aa');
    g.addColorStop(1, hue + '00');
    ctx.fillStyle = g;
    ctx.fillRect(-s * 2.2, -s * 2.2, s * 4.4, s * 4.4);
  }
  ctx.fillStyle = '#2a1a12';
  ctx.fillRect(-s * 0.28, -s * 1.15, s * 0.56, s * 0.2);
  ctx.fillStyle = hue;
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.62, s * 0.85, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.3, s * 0.85, 0, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-s * 0.62, 0);
  ctx.lineTo(s * 0.62, 0);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.1, s * 0.2, s * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawStage(ctx, t, match) {
  // Night sky.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#0a0d24');
  sky.addColorStop(0.55, '#1a1440');
  sky.addColorStop(0.8, '#3a1c40');
  sky.addColorStop(1, '#0b0e1a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // Stars.
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 70; i++) {
    const sx = (i * 173) % W, sy = (i * 97) % 300;
    ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t * 0.02 + i));
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // Moon.
  const mg = ctx.createRadialGradient(1080, 110, 10, 1080, 110, 90);
  mg.addColorStop(0, 'rgba(255,244,200,0.9)');
  mg.addColorStop(0.4, 'rgba(255,244,200,0.25)');
  mg.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = mg;
  ctx.fillRect(980, 10, 200, 200);
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(1080, 110, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(220,200,150,0.5)';
  ctx.beginPath();
  ctx.arc(1066, 100, 8, 0, Math.PI * 2);
  ctx.arc(1092, 122, 6, 0, Math.PI * 2);
  ctx.fill();
  // Distant rooftops.
  ctx.fillStyle = '#14102e';
  for (let i = 0; i < 9; i++) {
    const bx = i * 150 - 20, bh = 90 + ((i * 53) % 70);
    ctx.fillRect(bx, 470 - bh, 130, bh);
    ctx.beginPath();
    ctx.moveTo(bx - 8, 470 - bh);
    ctx.lineTo(bx + 65, 470 - bh - 34);
    ctx.lineTo(bx + 138, 470 - bh);
    ctx.closePath();
    ctx.fill();
  }
  // Water below the bridge.
  const water = ctx.createLinearGradient(0, 600, 0, H);
  water.addColorStop(0, '#16264d');
  water.addColorStop(1, '#0a1226');
  ctx.fillStyle = water;
  ctx.fillRect(0, 600, W, H - 600);
  ctx.strokeStyle = 'rgba(120,180,255,0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const wy = 620 + i * 12;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) ctx.lineTo(x, wy + Math.sin(x * 0.02 + t * 0.05 + i * 2) * 2);
    ctx.stroke();
  }
  // The lantern bridge.
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(60, ARENA.floorY, 1160, 26);
  ctx.fillStyle = '#54341f';
  for (let x = 60; x < 1220; x += 58) ctx.fillRect(x, ARENA.floorY, 3, 26);
  ctx.fillStyle = '#6b4426';
  ctx.fillRect(60, ARENA.floorY + 26, 1160, 6);
  ctx.fillStyle = '#2a1a12';
  ctx.fillRect(60, ARENA.floorY - 8, 10, 34);
  ctx.fillRect(1210, ARENA.floorY - 8, 10, 34);
  // Hanging lanterns along the bridge.
  const hues = ['#ff9a3c', '#ff5a5a', '#ffd23c', '#7ac8ff'];
  for (let i = 0; i < 7; i++) {
    const lx = 140 + i * 165;
    const sway = Math.sin(t * 0.02 + i * 1.3) * 6;
    ctx.strokeStyle = '#2a1a12';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, 470);
    ctx.lineTo(lx + sway, 512);
    ctx.stroke();
    drawLantern(ctx, lx + sway, 536, 22, hues[i % hues.length], true);
  }
  // Drifting embers and petals.
  for (let i = 0; i < 24; i++) {
    const px = (i * 211 + t * (0.3 + (i % 3) * 0.2)) % W;
    const py = 120 + ((i * 131) % 380) + Math.sin(t * 0.03 + i) * 12;
    ctx.fillStyle = i % 2 ? 'rgba(255,150,60,0.8)' : 'rgba(140,200,255,0.8)';
    ctx.beginPath();
    ctx.arc(px, py, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---- fighters ------------------------------------------------------------

/** Fox (Ember): low, wide stance, big tail, pointed ears. */
function drawFox(ctx, f, t) {
  const c = f.def;
  const s = f.side;
  const bob = f.state === 'idle' ? Math.sin(t * 0.06 + f.walkPhase) * 2 : 0;
  const legSwing = f.state === 'walk' ? Math.sin(f.walkPhase * 2) * 10 : 0;
  ctx.save();
  ctx.translate(f.x, f.y - bob);
  ctx.scale(s, 1);
  if (f.hurtFlash > 0) ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 0.9);
  // Tail.
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.moveTo(-14, -78);
  ctx.quadraticCurveTo(-58, -96, -52, -52);
  ctx.quadraticCurveTo(-30, -58, -16, -48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(-52, -52);
  ctx.quadraticCurveTo(-58, -70, -48, -78);
  ctx.quadraticCurveTo(-38, -62, -40, -52);
  ctx.closePath();
  ctx.fill();
  // Legs.
  ctx.strokeStyle = c.dark;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -52);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(10, -52);
  ctx.lineTo(10 - legSwing, 0);
  ctx.stroke();
  // Body.
  ctx.fillStyle = c.color;
  ctx.beginPath();
  ctx.ellipse(2, -84, 30, 40, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9c9';
  ctx.beginPath();
  ctx.ellipse(12, -76, 16, 26, 0.1, 0, Math.PI * 2);
  ctx.fill();
  // Attack arm / limb by move.
  drawAttackLimb(ctx, f, c);
  // Head with ears.
  ctx.fillStyle = c.color;
  ctx.beginPath();
  ctx.moveTo(-16, -128);
  ctx.lineTo(-24, -164);
  ctx.lineTo(-4, -140);
  ctx.closePath();
  ctx.moveTo(10, -130);
  ctx.lineTo(16, -166);
  ctx.lineTo(26, -136);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(4, -122, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(14, -112, 10, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(14, -128, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(28, -124, 4, 0, Math.PI * 2);
  ctx.fill();
  // Headband.
  ctx.strokeStyle = c.light;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-18, -136);
  ctx.lineTo(26, -138);
  ctx.stroke();
  ctx.restore();
}

/** Heron (Tide): tall, long neck and beak, wing arms, thin legs. */
function drawHeron(ctx, f, t) {
  const c = f.def;
  const s = f.side;
  const bob = f.state === 'idle' ? Math.sin(t * 0.05 + f.walkPhase + 2) * 2 : 0;
  const legSwing = f.state === 'walk' ? Math.sin(f.walkPhase * 2) * 8 : 0;
  ctx.save();
  ctx.translate(f.x, f.y - bob);
  ctx.scale(s, 1);
  if (f.hurtFlash > 0) ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 0.9);
  // Legs (long, thin).
  ctx.strokeStyle = '#2a2a33';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -58);
  ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(8, -58);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  // Wing on the back.
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.moveTo(-8, -118);
  ctx.quadraticCurveTo(-44, -96, -30, -56);
  ctx.quadraticCurveTo(-12, -70, -6, -84);
  ctx.closePath();
  ctx.fill();
  // Body.
  ctx.fillStyle = c.color;
  ctx.beginPath();
  ctx.ellipse(0, -92, 24, 46, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(8, -84, 13, 30, -0.08, 0, Math.PI * 2);
  ctx.fill();
  // Attack limb.
  drawAttackLimb(ctx, f, c);
  // Long neck + head + beak.
  ctx.strokeStyle = c.color;
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(2, -128);
  ctx.quadraticCurveTo(10, -160, 22, -168);
  ctx.stroke();
  ctx.fillStyle = c.color;
  ctx.beginPath();
  ctx.arc(24, -168, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd23c';
  ctx.beginPath();
  ctx.moveTo(34, -172);
  ctx.lineTo(62, -164);
  ctx.lineTo(34, -160);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(28, -172, 3, 0, Math.PI * 2);
  ctx.fill();
  // Crest feathers.
  ctx.strokeStyle = c.light;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(14, -180);
  ctx.lineTo(2, -196);
  ctx.moveTo(20, -182);
  ctx.lineTo(14, -198);
  ctx.stroke();
  ctx.restore();
}

/** The attacking limb: jab = quick paw/wing flick, heavy = big swing, special = glowing palm. */
function drawAttackLimb(ctx, f, c) {
  const atk = f.attack;
  const idleArm = () => {
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(8, -104);
    ctx.lineTo(30, -82);
    ctx.stroke();
  };
  if (!atk || f.state !== 'attack') { idleArm(); return; }
  const { key, data } = atk;
  const prog = Math.min(1, f.stateT / (data.startup + data.active + data.recover));
  const windup = f.stateT < data.startup ? f.stateT / data.startup : 1;
  const ext = f.stateT < data.startup ? -14 * windup : data.reach * (0.9 - prog * 0.25);
  ctx.strokeStyle = c.dark;
  ctx.lineWidth = key === 'heavy' ? 14 : 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, -104);
  ctx.lineTo(8 + ext, -104 + (key === 'heavy' ? 10 : 0));
  ctx.stroke();
  // Fist / wingtip.
  ctx.fillStyle = key === 'special' ? c.accent : c.light;
  ctx.beginPath();
  ctx.arc(8 + ext, -104 + (key === 'heavy' ? 10 : 0), key === 'heavy' ? 12 : 9, 0, Math.PI * 2);
  ctx.fill();
  if (key === 'special' && f.stateT >= data.startup) {
    const g = ctx.createRadialGradient(8 + ext, -104, 2, 8 + ext, -104, 34);
    g.addColorStop(0, c.accent);
    g.addColorStop(1, c.color + '00');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(8 + ext, -104, 34, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBlockShield(ctx, f) {
  ctx.save();
  ctx.translate(f.x + f.side * 34, f.y - 100);
  ctx.globalAlpha = 0.75;
  ctx.strokeStyle = f.parryFlash > 0 ? '#ffffff' : f.def.light;
  ctx.lineWidth = f.parryFlash > 0 ? 6 : 4;
  ctx.beginPath();
  ctx.arc(0, 0, 44, -Math.PI / 2.4, Math.PI / 2.4);
  ctx.stroke();
  ctx.fillStyle = f.def.color + '33';
  ctx.beginPath();
  ctx.moveTo(0, -40);
  ctx.arc(0, 0, 44, -Math.PI / 2.4, Math.PI / 2.4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFighter(ctx, f, t) {
  ctx.save();
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(f.x, ARENA.floorY + 30, 46, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  if (f.ko) {
    // Fallen: the whole body tips over backwards onto the bridge.
    ctx.translate(f.x, ARENA.floorY);
    ctx.rotate(-f.side * 1.45);
    ctx.translate(-f.x, -ARENA.floorY);
  }
  if (f.def.id === 'ember') drawFox(ctx, f, t);
  else drawHeron(ctx, f, t);
  if (f.blocking || f.parryFlash > 0) drawBlockShield(ctx, f);
  ctx.restore();
}

// ---- HUD, effects, screens ------------------------------------------------

export function drawHUD(ctx, p1, p2, match, t) {
  const barW = 480, barH = 26;
  const bar = (x, f, flip) => {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    rr(ctx, x - 4, 26, barW + 8, barH + 8, 6);
    ctx.fill();
    ctx.fillStyle = '#3a0d0d';
    ctx.fillRect(x, 30, barW, barH);
    const w = (barW * f.hp) / 100;
    const grad = ctx.createLinearGradient(x, 0, x + barW, 0);
    grad.addColorStop(0, f.hp > 30 ? '#ffd23c' : '#ff5a3c');
    grad.addColorStop(1, f.hp > 30 ? '#ff7a2a' : '#c22020');
    ctx.fillStyle = grad;
    if (flip) ctx.fillRect(x + barW - w, 30, w, barH);
    else ctx.fillRect(x, 30, w, barH);
    // Meter.
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(x, 62, barW, 8);
    ctx.fillStyle = f.def.accent;
    ctx.fillRect(flip ? x + barW - (barW * f.meter) / 100 : x, 62, (barW * f.meter) / 100, 8);
  };
  bar(60, p1, false);
  bar(740, p2, true);
  // Names + round pips.
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = p1.def.color;
  ctx.fillText(p1.def.name, 60, 100);
  ctx.textAlign = 'right';
  ctx.fillStyle = p2.def.color;
  ctx.fillText(p2.def.name, 1220, 100);
  const pips = (x, f) => {
    for (let i = 0; i < 2; i++) {
      ctx.fillStyle = i < f.rounds ? '#ffd23c' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(x + i * 26, 118, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  pips(70, p1);
  ctx.save();
  ctx.translate(1220, 0);
  pips(-36, p2);
  ctx.restore();
  // Timer.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 44px "Trebuchet MS", sans-serif';
  const secs = Math.max(0, Math.ceil(match.timer / 60));
  ctx.fillText(String(secs), 640, 66);
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#b9b4a4';
  ctx.fillText('ROUND ' + match.round, 640, 92);
  // Banner (K.O. / TIME UP / ROUND 2 ...).
  if (match.bannerT > 0) {
    const a = Math.min(1, match.bannerT / 30);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = 'bold 92px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = match.banner === 'K.O.' ? '#ff3c2a' : '#ffd23c';
    ctx.shadowBlur = 30;
    ctx.fillStyle = match.banner === 'K.O.' ? '#ff5040' : '#ffe9a8';
    ctx.fillText(match.banner, 640, 330);
    ctx.restore();
  }
  // Parry flash text.
  if (p1.parryFlash > 8 || p2.parryFlash > 8) {
    ctx.save();
    ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#7ac8ff';
    ctx.shadowBlur = 18;
    const f = p1.parryFlash > 8 ? p1 : p2;
    ctx.fillText('PARRY!', f.x, f.y - 220);
    ctx.restore();
  }
  // Low-health pulse on the losing bar.
  for (const f of [p1, p2]) {
    if (f.hp > 0 && f.hp <= 25) {
      ctx.save();
      ctx.globalAlpha = 0.4 + 0.4 * Math.sin(t * 0.2);
      ctx.fillStyle = '#ff3c2a';
      ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
      ctx.textAlign = f === p1 ? 'left' : 'right';
      ctx.fillText('DANGER', f === p1 ? 60 : 1220, 132);
      ctx.restore();
    }
  }
}

export function drawProjectiles(ctx, match) {
  for (const pr of match.projectiles) {
    ctx.save();
    ctx.translate(pr.x, pr.y);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.35, pr.color);
    g.addColorStop(1, pr.color + '00');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawParticles(ctx, match) {
  for (const p of match.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (p.life / p.max), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawTitle(ctx, t) {
  ctx.fillStyle = 'rgba(5,6,18,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.save();
  ctx.shadowColor = '#ff7a2a';
  ctx.shadowBlur = 40;
  ctx.font = 'bold 96px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('LANTERN CLASH', 640, 250);
  ctx.restore();
  ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ff9a5a';
  ctx.fillText('EMBER', 480, 320);
  ctx.fillStyle = '#e8e4d8';
  ctx.fillText('vs', 640, 320);
  ctx.fillStyle = '#7ac8ff';
  ctx.fillText('TIDE', 800, 320);
  ctx.font = '22px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#d8d2c2';
  ctx.fillText('A two-player duel on the floating lantern bridge — best of 3 rounds.', 640, 380);
  ctx.fillText('Fox fire against heron water. Read your opponent. Parry the wave.', 640, 414);
  ctx.save();
  ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 0.08);
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Press ENTER to fight', 640, 500);
  ctx.restore();
  ctx.font = '16px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#9a9484';
  ctx.fillText('P1: A/D move · W jump · S block · F jab · G heavy · H ember wave', 640, 560);
  ctx.fillText('P2: ←/→ move · ↑ jump · ↓ block · , light · . heavy · / tide surge', 640, 586);
}

export function drawMatchEnd(ctx, match, t) {
  ctx.fillStyle = 'rgba(5,6,18,0.6)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  const w = match.winner;
  ctx.save();
  ctx.shadowColor = w ? w.def.color : '#fff';
  ctx.shadowBlur = 36;
  ctx.font = 'bold 72px "Trebuchet MS", sans-serif';
  ctx.fillStyle = w ? w.def.accent : '#fff';
  ctx.fillText(w ? w.def.name + ' WINS' : 'DRAW', 640, 300);
  ctx.restore();
  ctx.font = '24px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#d8d2c2';
  ctx.fillText(w ? w.def.taunt : 'The lanterns dim. Nobody takes the bridge.', 640, 360);
  ctx.fillText('Rounds: ' + match.round + ' · Press R for a rematch', 640, 420);
}
