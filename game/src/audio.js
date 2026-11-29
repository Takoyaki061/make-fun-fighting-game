// audio.js — all sound is synthesized with WebAudio: no audio files,
// no network, just oscillators and noise. M toggles mute.

export function createAudio() {
  let ctx = null;
  let muted = false;
  const ensure = () => {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  function blip(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, lowpass) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = lowpass;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f).connect(g).connect(c.destination);
    src.start(t);
  }
  return {
    toggleMute() { muted = !muted; return muted; },
    swing() { blip(320, 0.08, 'square', 0.05, 180); },
    hit(heavy) { noise(0.12, heavy ? 0.5 : 0.3, heavy ? 900 : 1600); blip(heavy ? 140 : 200, 0.1, 'sawtooth', 0.12, 60); },
    block() { blip(520, 0.06, 'triangle', 0.12, 700); noise(0.05, 0.15, 3000); },
    parry() { blip(880, 0.18, 'sine', 0.2, 1320); blip(1320, 0.12, 'sine', 0.1, 1760); },
    jump() { blip(240, 0.1, 'sine', 0.06, 420); },
    ko() { noise(0.5, 0.5, 500); blip(90, 0.5, 'sawtooth', 0.2, 40); },
    round() { blip(660, 0.12, 'square', 0.1); setTimeout(() => blip(880, 0.2, 'square', 0.1), 120); },
    wave() { blip(180, 0.25, 'sawtooth', 0.1, 520); },
  };
}
