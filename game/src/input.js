// input.js — keyboard for two players on one keyboard, with input buffering.
// P1: A/D move, W jump, S block, F jab, G heavy, H special, Left Shift dash.
// P2: arrows move/jump/block, comma light, period heavy, slash special, Right Shift dash.
// A buffered press (up to 8 frames) still comes out after block/hit stun ends,
// so inputs land when the player means them, not only on the exact frame.

const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS',
  jab: 'KeyF', heavy: 'KeyG', special: 'KeyH', dash: 'ShiftLeft',
};
const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown',
  jab: 'Comma', heavy: 'Period', special: 'Slash', dash: 'ShiftRight',
};

export function createInput() {
  const down = new Set();
  const pressed = []; // { code, frame } — consumed by the game, expires after 8 frames
  let frame = 0;
  const onDown = (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Slash'].includes(e.code)) e.preventDefault();
    if (!e.repeat) { down.add(e.code); pressed.push({ code: e.code, frame }); }
  };
  const onUp = (e) => down.delete(e.code);
  window.addEventListener('keydown', onDown);
  window.addEventListener('keyup', onUp);
  return {
    tick() { frame++; while (pressed.length && frame - pressed[0].frame > 8) pressed.shift(); },
    held(map, action) { return down.has(map[action]); },
    wasPressed(map, action) {
      const i = pressed.findIndex((p) => p.code === map[action]);
      if (i < 0) return false;
      pressed.splice(i, 1);
      return true;
    },
    anyKey() { return pressed.length > 0; },
    consumeAny() { pressed.length = 0; },
    p1: P1_KEYS, p2: P2_KEYS,
  };
}
